// ══════════════════════════════════════════════════════════════
//  TE2SR — Cloudflare Worker backend (Hono + D1)
//  Persistent orders, real JWT auth, per-order chat,
//  transactional email. All data in Cloudflare D1.
// ══════════════════════════════════════════════════════════════

import { Hono } from 'hono';
import type { Context, Next } from 'hono';
import { cors } from 'hono/cors';
import type { Currency, Env, JwtPayload, Order, OrderStatus, PackageTier, Platform, RateLimiter, ServiceType, Variables } from './types';
import { hashPassword, isAdminEmail, optionalAuth, requireAdmin, requireAuth, signJwt, verifyPassword } from './auth';
import * as db from './db';
import { M, langOf, type MsgKey } from './messages';
import { isMailEnabled, newOrderAdminMail, orderConfirmationMail, orderStatusMail, sendMailAsync } from './mail';
import { ADDONS, DEFAULT_TIER, PACKAGES, currencyForLang, isAddonCompatible, isCurrency, isPackageTier, needsClosedTesting, priceOf } from '../../src/lib/pricing';

const app = new Hono<{ Bindings: Env; Variables: Variables }>();

// ── Security headers & CORS ──────────────────────────────────
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (c.req.path.startsWith('/api/')) {
    c.header('Cache-Control', 'no-store');
  }
});

app.use('*', (c, next) => {
  const allowed = (c.env.ALLOWED_ORIGINS || '*').split(',').map((s) => s.trim()).filter(Boolean);
  const allowAll = allowed.includes('*');
  return cors({
    origin: allowAll ? '*' : allowed,
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Lang'],
    maxAge: 86400,
  })(c, next);
});

// ── Validation helpers ────────────────────────────────────────
const VALID_STATUSES: OrderStatus[] = ['Pending', 'In Progress', 'Completed', 'Rejected'];
const VALID_PLATFORMS: Platform[] = ['iOS', 'Android', 'Both'];
const VALID_SERVICES: ServiceType[] = ['Testing', 'Publishing', 'Marketing', 'Promotion_5Star', 'DesignAnalyzer', 'WebTesting', 'WebDesign', 'AppDevelopment', 'AppSEO', 'WebSEO', 'PageManagement'];

/** Dịch vụ báo giá theo yêu cầu — không có giá niêm yết. */
const QUOTE_ONLY_SERVICES: ServiceType[] = ['Promotion_5Star', 'DesignAnalyzer', 'WebTesting', 'WebDesign', 'AppDevelopment', 'AppSEO', 'WebSEO', 'PageManagement'];

function fallbackTierForRequest(serviceType: ServiceType, platform: Platform): PackageTier {
  if (serviceType === 'Marketing') return DEFAULT_TIER.Marketing;
  if (serviceType === 'Publishing') return platform === 'Both' ? 'combo' : DEFAULT_TIER.Publishing;
  if (serviceType === 'Testing') return DEFAULT_TIER.Testing;
  if (platform === 'Android') return 'gp_basic';
  if (platform === 'iOS') return 'ios_full';
  return 'combo';
}

function resolveOrderPricing(input: {
  packageTier: unknown;
  platform: Platform;
  serviceType: ServiceType;
  currency: Currency;
  addonIds: unknown;
}): {
  packageTier: PackageTier | null;
  platform: Platform;
  serviceType: ServiceType;
  currency: Currency;
  packagePrice: number | null;
  addonLabels: string[];
} {
  if (QUOTE_ONLY_SERVICES.includes(input.serviceType)) {
    return {
      packageTier: null,
      platform: input.platform,
      serviceType: input.serviceType,
      currency: input.currency,
      packagePrice: null,
      addonLabels: [],
    };
  }

  const tier = isPackageTier(input.packageTier)
    ? input.packageTier
    : fallbackTierForRequest(input.serviceType, input.platform);
  const pkg = PACKAGES[tier];

  const requestedIds = Array.isArray(input.addonIds)
    ? Array.from(new Set(input.addonIds.filter((id): id is string => typeof id === 'string')))
    : [];
  const selectedAddons = ADDONS.filter(
    (a) => requestedIds.includes(a.id) && isAddonCompatible(a.id, pkg.service, pkg.platform, tier),
  );
  const fixedAddonSum = selectedAddons
    .filter((a) => !a.from)
    .reduce((sum, a) => sum + a.price[input.currency], 0);

  return {
    packageTier: tier,
    platform: pkg.platform,
    serviceType: pkg.service,
    currency: input.currency,
    packagePrice: priceOf(tier, input.currency) + fixedAddonSum,
    addonLabels: selectedAddons.map((a) => (input.currency === 'VND' ? a.name.vi : a.name.en)),
  };
}

function parseHttpUrl(raw: unknown): { ok: true; url: string | null } | { ok: false } {
  if (raw === undefined || raw === null || raw === '') return { ok: true, url: null };
  if (typeof raw !== 'string') return { ok: false };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, url: null };
  if (trimmed.length > 500) return { ok: false };
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return { ok: false };
    return { ok: true, url: u.toString() };
  } catch {
    return { ok: false };
  }
}

/**
 * Chặn theo tần suất trên từng IP, đếm bằng D1 nên chính xác trên toàn cầu.
 *
 * Binding `ratelimit` của Workers chỉ đếm cục bộ trong từng máy: 14 lần thử
 * đăng nhập rải ra vẫn lọt hết vì không máy nào chạm ngưỡng. Vì vậy nó chỉ
 * dùng làm lớp chắn rẻ chặn lũ request dồn dập, còn quyết định chặn thật
 * dựa trên bộ đếm D1.
 */
function rateLimit(
  pick: (env: Env) => RateLimiter | undefined,
  scope: string,
  max: number,
  messageKey: MsgKey,
) {
  const PERIOD = 60;
  return async (c: Context<{ Bindings: Env; Variables: Variables }>, next: Next) => {
    const ip = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || 'anon';

    // Lớp 1 — chặn lũ dồn vào một máy trước khi chạm database.
    const burst = pick(c.env);
    if (burst && !(await burst.limit({ key: `${scope}:${ip}` })).success) {
      return c.json({ success: false, error: M(c, messageKey) }, 429);
    }

    // Lớp 2 — bộ đếm dùng chung, chính xác. Nếu D1 lỗi thì cho đi tiếp:
    // không để sự cố database làm sập cả chức năng đăng nhập.
    try {
      const used = await db.bumpRateLimit(c.env.DB, `${scope}:${ip}`, PERIOD);
      if (used > max) return c.json({ success: false, error: M(c, messageKey) }, 429);
      if (used === 1) c.executionCtx?.waitUntil(db.purgeRateLimits(c.env.DB).catch(() => {}));
    } catch (err) {
      console.error('rateLimit D1 failed:', err instanceof Error ? err.message : err);
    }

    await next();
  };
}

/**
 * Chặn theo một khoá tuỳ ý (thường là email). Chặn theo IP là chưa đủ: kẻ tấn
 * công dùng mạng đổi IP liên tục sẽ lọt hết, trong khi dò mật khẩu luôn nhắm
 * vào MỘT email cố định — nên khoá theo email mới là thứ chặn được thật.
 * Trả về true nếu đã vượt ngưỡng.
 */
async function exceeded(
  c: Context<{ Bindings: Env; Variables: Variables }>,
  key: string,
  max: number,
  periodSec = 60,
): Promise<boolean> {
  try {
    return (await db.bumpRateLimit(c.env.DB, key, periodSec)) > max;
  } catch (err) {
    console.error('exceeded() D1 failed:', err instanceof Error ? err.message : err);
    return false; // sự cố database không được làm sập đăng nhập
  }
}

const TOO_MANY_AUTH: MsgKey = 'too_many_auth';
const TOO_MANY_ORDER: MsgKey = 'too_many_orders';

function canAccessOrder(order: Order, user: JwtPayload): boolean {
  if (user.role === 'admin') return true;
  if (order.userId && order.userId === user.sub) return true;
  // Khớp theo email chỉ được chấp nhận khi email đã được Google xác thực.
  // Đăng ký bằng mật khẩu không xác minh hộp thư, nên nếu tin vào email tự
  // khai thì bất kỳ ai cũng đọc được đơn và toàn bộ chat của khách khác.
  if (user.emailVerified && order.clientEmail.toLowerCase() === user.email.toLowerCase()) return true;
  return false;
}

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

// ── Health ────────────────────────────────────────────────────
app.get('/', (c) => c.json({ service: 'TE2SR Backend', status: 'ok', docs: '/health' }));
app.get('/health', (c) => c.json({ status: 'ok', service: 'te2sr-backend', time: db.nowIso(), mail: isMailEnabled(c.env) }));

// ══════════════════════════════════════════════════════════════
//  AUTH
// ══════════════════════════════════════════════════════════════
app.post('/api/auth/register', rateLimit((e) => e.RL_AUTH, 'auth', 10, TOO_MANY_AUTH), async (c) => {
  try {
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!name || !email || !password) return c.json({ success: false, error: M(c, 'missing_name_email_password') }, 400);
    if (name.length > 120 || email.length > 254 || !isEmail(email)) return c.json({ success: false, error: M(c, 'invalid_email') }, 400);
    if (password.length < 6 || password.length > 200) return c.json({ success: false, error: M(c, 'password_too_short') }, 400);

    // Chặn TRƯỚC khi tra DB: ADMIN_EMAILS nằm trong wrangler.toml (công khai)
    // và không có bước xác minh email, nên nếu để đăng ký tự phục vụ cấp quyền
    // admin thì bất kỳ ai cũng chiếm được — nhất là sau khi khởi tạo lại DB.
    // Chủ tài khoản phải đăng nhập bằng Google, nơi Google xác thực email.
    if (isAdminEmail(email, c.env)) {
      return c.json({
        success: false,
        error: M(c, 'admin_must_use_google'),
      }, 403);
    }

    const existing = await db.getUserByEmail(c.env.DB, email);
    if (existing) return c.json({ success: false, error: M(c, 'email_taken') }, 409);

    const role = 'client';
    const passwordHash = await hashPassword(password);
    const user = await db.createUser(c.env.DB, {
      id: db.newUserId(), name, email, passwordHash, role, authProvider: 'password',
    });
    const token = await signJwt({ sub: user.id, email: user.email, role: user.role, name: user.name, emailVerified: false }, c.env.JWT_SECRET);
    return c.json({ success: true, token, user });
  } catch (err) {
    console.error('register failed:', err);
    return c.json({ success: false, error: M(c, 'register_failed') }, 500);
  }
});

app.post('/api/auth/login', rateLimit((e) => e.RL_AUTH, 'auth', 10, TOO_MANY_AUTH), async (c) => {
  try {
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!email || !password) return c.json({ success: false, error: M(c, 'missing_email_password') }, 400);

    // Quản trị viên bắt buộc dùng Google OAuth (đã xác thực hộp thư).
    if (isAdminEmail(email, c.env)) {
      return c.json({ success: false, error: M(c, 'admin_must_use_google') }, 403);
    }

    // 10 lần sai / phút cho MỖI email, bất kể đến từ bao nhiêu IP.
    if (await exceeded(c, `login-email:${email.toLowerCase()}`, 10)) {
      return c.json({ success: false, error: M(c, TOO_MANY_AUTH) }, 429);
    }

    const record = await db.getUserByEmail(c.env.DB, email);
    if (!record || !(await verifyPassword(password, record.passwordHash))) {
      return c.json({ success: false, error: M(c, 'bad_credentials') }, 401);
    }

    const user = { id: record.id, name: record.name, email: record.email, role: record.role, avatar: record.avatar, authProvider: record.authProvider, createdAt: record.createdAt };
    const token = await signJwt({ sub: user.id, email: user.email, role: user.role, name: user.name, emailVerified: record.authProvider === 'google' }, c.env.JWT_SECRET);
    return c.json({ success: true, token, user });
  } catch (err) {
    console.error('login failed:', err);
    return c.json({ success: false, error: M(c, 'login_failed') }, 500);
  }
});

app.post('/api/auth/google', rateLimit((e) => e.RL_AUTH, 'auth', 10, TOO_MANY_AUTH), async (c) => {
  try {
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const credential = typeof body?.credential === 'string' ? body.credential.trim() : '';
    if (!credential) return c.json({ success: false, error: M(c, 'missing_google_credential') }, 400);

    if (!c.env.GOOGLE_CLIENT_ID) {
      return c.json({ success: false, error: M(c, 'google_not_configured') }, 500);
    }

    const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!res.ok) return c.json({ success: false, error: M(c, 'google_auth_failed') }, 401);
    const info = (await res.json()) as { aud?: string; email?: string; email_verified?: string | boolean; name?: string; picture?: string };

    if (info.aud !== c.env.GOOGLE_CLIENT_ID) {
      return c.json({ success: false, error: M(c, 'google_client_mismatch') }, 401);
    }
    if (!info.email) return c.json({ success: false, error: M(c, 'google_no_email') }, 401);
    if (info.email_verified !== 'true' && info.email_verified !== true) {
      return c.json({ success: false, error: M(c, 'google_email_unverified') }, 401);
    }

    const email = info.email.toLowerCase();
    const role = isAdminEmail(email, c.env) ? 'admin' : 'client';
    let user = await db.getUserByEmail(c.env.DB, email);
    if (!user) {
      const created = await db.createUser(c.env.DB, {
        id: db.newUserId(),
        name: info.name || email.split('@')[0],
        email,
        passwordHash: null,
        role,
        avatar: info.picture,
        authProvider: 'google',
      });
      user = { ...created, passwordHash: null };
    } else if (role === 'admin' && user.role !== 'admin') {
      await db.setUserRole(c.env.DB, user.id, 'admin');
      user.role = 'admin';
    }

    const publicUser = { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, authProvider: user.authProvider, createdAt: user.createdAt };
    const token = await signJwt({ sub: user.id, email: user.email, role: user.role, name: user.name, emailVerified: true }, c.env.JWT_SECRET);
    return c.json({ success: true, token, user: publicUser });
  } catch (err) {
    console.error('google auth failed:', err);
    return c.json({ success: false, error: M(c, 'google_verify_failed') }, 500);
  }
});

app.get('/api/auth/me', requireAuth, async (c) => {
  const user = await db.getUserById(c.env.DB, c.get('user').sub);
  if (!user) return c.json({ success: false, error: M(c, 'user_not_found') }, 404);
  return c.json({ success: true, user });
});

app.post('/api/auth/change-password', rateLimit((e) => e.RL_AUTH, 'auth', 10, TOO_MANY_AUTH), requireAuth, async (c) => {
  try {
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    if (!newPassword || newPassword.length < 6 || newPassword.length > 200) {
      return c.json({ success: false, error: M(c, 'new_password_too_short') }, 400);
    }
    const record = await db.getUserByEmail(c.env.DB, c.get('user').email);
    if (!record) return c.json({ success: false, error: M(c, 'user_not_found') }, 404);
    if (!record.passwordHash || record.authProvider === 'google' || isAdminEmail(record.email, c.env)) {
      return c.json({ success: false, error: M(c, 'cannot_set_password_oauth') }, 403);
    }
    if (!currentPassword || !(await verifyPassword(currentPassword, record.passwordHash))) {
      return c.json({ success: false, error: M(c, 'wrong_current_password') }, 401);
    }
    await db.setUserPassword(c.env.DB, record.id, await hashPassword(newPassword));
    return c.json({ success: true });
  } catch (err) {
    console.error('change-password failed:', err);
    return c.json({ success: false, error: M(c, 'change_password_failed') }, 500);
  }
});

// ══════════════════════════════════════════════════════════════
//  ORDERS
// ══════════════════════════════════════════════════════════════
app.get('/api/orders', requireAuth, async (c) => {
  const user = c.get('user');
  const orders = user.role === 'admin'
    ? await db.listAllOrders(c.env.DB)
    // Chỉ gộp đơn theo email khi email đã được Google xác thực (xem canAccessOrder)
    : await db.listOrdersForUser(c.env.DB, user.sub, user.emailVerified ? user.email : '\u0000never-match');
  return c.json({ success: true, orders });
});

app.post('/api/orders', rateLimit((e) => e.RL_ORDER, 'order', 5, TOO_MANY_ORDER), optionalAuth, async (c) => {
  try {
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const appName = typeof body?.appName === 'string' ? body.appName.trim().slice(0, 150) : '';
    const clientEmail = typeof body?.clientEmail === 'string' ? body.clientEmail.trim() : '';
    if (!appName || !clientEmail) return c.json({ success: false, error: M(c, 'order_missing_fields') }, 400);
    if (clientEmail.length > 254 || !isEmail(clientEmail)) return c.json({ success: false, error: M(c, 'order_invalid_email') }, 400);

    const parsedUrl = parseHttpUrl(body?.testingUrl);
    if (!parsedUrl.ok) return c.json({ success: false, error: M(c, 'invalid_testing_url') }, 400);

    const rawPlatform = body?.platform;
    const rawService = body?.serviceType;
    const platform: Platform = VALID_PLATFORMS.includes(rawPlatform as Platform) ? (rawPlatform as Platform) : 'Both';
    const serviceType: ServiceType = VALID_SERVICES.includes(rawService as ServiceType) ? (rawService as ServiceType) : 'Testing';
    const targetCountries = Array.isArray(body?.targetCountries)
      ? body.targetCountries.slice(0, 20).map((s: unknown) => String(s).trim().slice(0, 60)).filter(Boolean)
      : ['Worldwide'];

    const currency: Currency = isCurrency(body?.currency)
      ? body.currency
      : currencyForLang(langOf(c.req.header('X-Lang')));

    const resolved = resolveOrderPricing({
      packageTier: body?.packageTier,
      platform,
      serviceType,
      currency,
      addonIds: body?.addonIds,
    });

    const userDetails = typeof body?.details === 'string' ? body.details.trim().slice(0, 4000) : '';
    const addonPrefix = resolved.addonLabels.length ? `[Dịch vụ thêm: ${resolved.addonLabels.join('; ')}]` : '';
    const details = [addonPrefix, userDetails].filter(Boolean).join('\n');

    const currentUser = c.get('user');
    // Chỉ gắn userId khi email đăng nhập trùng email đơn hàng để tránh chèn
    // đơn giả mạo vào danh sách của tài khoản khác.
    const ownerId = currentUser && currentUser.email.toLowerCase() === clientEmail.toLowerCase()
      ? currentUser.sub
      : null;

    const order = await db.createOrder(c.env.DB, {
      id: db.newOrderId(),
      userId: ownerId,
      appName,
      clientEmail,
      platform: resolved.platform,
      serviceType: resolved.serviceType,
      packageTier: resolved.packageTier,
      currency: resolved.currency,
      targetCountries,
      testingUrl: parsedUrl.url,
      details,
      packagePrice: resolved.packagePrice,
    });

    const conf = orderConfirmationMail(order);
    sendMailAsync(c.env, { to: order.clientEmail, subject: conf.subject, html: conf.html, text: conf.text }, c.executionCtx);
    const adminMail = newOrderAdminMail(order);
    sendMailAsync(c.env, { to: c.env.MAIL_ADMIN || 'admin@te2sr.com', subject: adminMail.subject, html: adminMail.html, text: adminMail.text }, c.executionCtx);

    return c.json({ success: true, order });
  } catch (err) {
    console.error('createOrder failed:', err);
    return c.json({ success: false, error: M(c, 'order_create_failed') }, 500);
  }
});

app.get('/api/orders/:id', requireAuth, async (c) => {
  const order = await db.getOrderById(c.env.DB, c.req.param('id')!);
  if (!order) return c.json({ success: false, error: M(c, 'order_not_found') }, 404);
  if (!canAccessOrder(order, c.get('user'))) return c.json({ success: false, error: M(c, 'order_forbidden') }, 403);
  return c.json({ success: true, order });
});

app.patch('/api/orders/:id/status', requireAdmin, async (c) => {
  try {
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const status = body?.status as OrderStatus;
    if (!VALID_STATUSES.includes(status)) return c.json({ success: false, error: M(c, 'invalid_status') }, 400);
    const order = await db.updateOrderStatus(c.env.DB, c.req.param('id')!, status);
    if (!order) return c.json({ success: false, error: M(c, 'order_not_found') }, 404);
    const st = orderStatusMail(order);
    sendMailAsync(c.env, { to: order.clientEmail, subject: st.subject, html: st.html, text: st.text }, c.executionCtx);
    return c.json({ success: true, order });
  } catch (err) {
    console.error('updateOrderStatus failed:', err);
    return c.json({ success: false, error: M(c, 'status_update_failed') }, 500);
  }
});

app.patch('/api/orders/:id/payment', requireAdmin, async (c) => {
  try {
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const field = body?.field;
    const value = body?.value;
    if (field !== 'paid_deposit' && field !== 'paid_final') return c.json({ success: false, error: M(c, 'invalid_payment_field') }, 400);
    const id = c.req.param('id')!;
    let order = await db.updateOrderPayment(c.env.DB, id, field, !!value);
    if (!order) return c.json({ success: false, error: M(c, 'order_not_found') }, 404);
    // Paying the deposit kicks off the 14-day testing countdown only for closed-testing orders.
    if (
      field === 'paid_deposit' &&
      !!value &&
      needsClosedTesting(order.serviceType, order.platform, order.packageTier)
    ) {
      await db.startTestingIfUnset(c.env.DB, id);
      order = await db.getOrderById(c.env.DB, id);
    }
    return c.json({ success: true, order });
  } catch (err) {
    console.error('updateOrderPayment failed:', err);
    return c.json({ success: false, error: M(c, 'payment_update_failed') }, 500);
  }
});

// Chốt giá cho đơn báo giá theo yêu cầu (chỉ quản trị).
app.patch('/api/orders/:id/price', requireAdmin, async (c) => {
  try {
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const price = body?.price;
    const currency = isCurrency(body?.currency) ? body.currency : undefined;
    // null = xoá giá. Ngoài ra phải là số hữu hạn, không âm.
    let value: number | null = null;
    if (price !== null && price !== undefined && price !== '') {
      const n = Number(price);
      if (!Number.isFinite(n) || n < 0) return c.json({ success: false, error: M(c, 'invalid_price') }, 400);
      value = currency === 'VND' ? Math.round(n) : Math.round(n * 100) / 100;
    }
    const order = await db.updateOrderPrice(c.env.DB, c.req.param('id')!, value, currency);
    if (!order) return c.json({ success: false, error: M(c, 'order_not_found') }, 404);
    return c.json({ success: true, order });
  } catch (err) {
    console.error('updateOrderPrice failed:', err);
    return c.json({ success: false, error: M(c, 'price_update_failed') }, 500);
  }
});

// Manually start / reset the 14-day testing countdown (admin).
app.patch('/api/orders/:id/testing', requireAdmin, async (c) => {
  try {
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const action = body?.action;
    const startedAt = typeof body?.startedAt === 'string' ? body.startedAt : undefined;
    if (action !== 'start' && action !== 'reset') return c.json({ success: false, error: M(c, 'invalid_action') }, 400);
    let value: string | null = null;
    if (action === 'start') {
      value = startedAt && !Number.isNaN(Date.parse(startedAt)) ? new Date(startedAt).toISOString() : db.nowIso();
    }
    const order = await db.setTestingStarted(c.env.DB, c.req.param('id')!, value);
    if (!order) return c.json({ success: false, error: M(c, 'order_not_found') }, 404);
    return c.json({ success: true, order });
  } catch (err) {
    console.error('setTestingStarted failed:', err);
    return c.json({ success: false, error: M(c, 'timer_update_failed') }, 500);
  }
});

// ══════════════════════════════════════════════════════════════
//  ORDER MESSAGES
// ══════════════════════════════════════════════════════════════
app.get('/api/orders/:id/messages', requireAuth, async (c) => {
  const order = await db.getOrderById(c.env.DB, c.req.param('id')!);
  if (!order) return c.json({ success: false, error: M(c, 'order_not_found') }, 404);
  if (!canAccessOrder(order, c.get('user'))) return c.json({ success: false, error: M(c, 'forbidden') }, 403);
  const messages = await db.listMessages(c.env.DB, order.id);
  return c.json({ success: true, messages });
});

app.post('/api/orders/:id/messages', requireAuth, async (c) => {
  try {
    const order = await db.getOrderById(c.env.DB, c.req.param('id')!);
    if (!order) return c.json({ success: false, error: M(c, 'order_not_found') }, 404);
    const user = c.get('user');
    if (!canAccessOrder(order, user)) return c.json({ success: false, error: M(c, 'forbidden') }, 403);
    const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    if (!text) return c.json({ success: false, error: M(c, 'empty_message') }, 400);
    const message = await db.addMessage(c.env.DB, {
      orderId: order.id,
      senderId: user.sub,
      senderName: user.role === 'admin' ? 'TE2SR Support' : user.name,
      role: user.role,
      text: text.slice(0, 4000),
    });
    return c.json({ success: true, message });
  } catch (err) {
    console.error('addMessage failed:', err);
    return c.json({ success: false, error: M(c, 'send_message_failed') }, 500);
  }
});

// ══════════════════════════════════════════════════════════════
//  AI DESIGN ANALYSIS
// ══════════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════════
//  ADMIN
// ══════════════════════════════════════════════════════════════
app.get('/api/admin/stats', requireAdmin, async (c) => {
  const stats = await db.adminStats(c.env.DB);
  return c.json({ success: true, stats });
});

// ── Fallback ──────────────────────────────────────────────────
app.notFound((c) => c.json({ success: false, error: M(c, 'not_found') }, 404));
app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return c.json({ success: false, error: M(c, 'internal_error') }, 500);
});

export default app;
