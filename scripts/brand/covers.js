#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// TE2SR — ảnh bìa 3B (App Aperture) cho mọi nền tảng, 4 kiểu nền theo DESIGN.md.
//
//   node scripts/brand/covers.js
//
// Xuất vào assets-social/bia/<kiểu-nền>/<nền-tảng>-<cỡ>.png
// ─────────────────────────────────────────────────────────────────────────────

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lockups');
const G = require('./glyphs');

const ROOT = path.resolve(__dirname, '../..');
const OUT = (lang) => path.join(ROOT, 'assets-social', lang === 'en' ? 'bia-en' : 'bia');
const TMP = path.join(ROOT, '.brand-tmp-bia');
const FONT = "'Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const n = G.n;

const doc = (w, h, defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
  (defs ? `<defs>${defs}</defs>` : '') +
  `${body}</svg>`;
const textEl = (x, y, size, weight, fill, anchor, letter, content) =>
  `<text x="${n(x)}" y="${n(y)}" font-family="${FONT}" font-size="${n(size)}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${n(letter)}">${content}</text>`;

const fit = (txt, maxW, cap) => Math.min(cap, maxW / (0.52 * txt.replace(/&amp;/g, '&').length));

const TEXTS = {
  vi: {
    tagline: 'Kiểm thử ứng dụng · Đăng tải App Store &amp; Google Play',
    subline: '12 tester thật · 14 ngày · Đúng chính sách Google Play',
    short: '12 tester · 14 ngày · te2sr.com',
    domain: 'TE2SR.COM',
  },
  en: {
    tagline: 'App testing · App Store &amp; Google Play publishing',
    subline: '12 testers · 14 days · real devices, not emulators',
    short: '12 testers · 14 days · te2sr.com',
    domain: 'TE2SR.COM',
  },
};

// ── 4 kiểu nền chuẩn DESIGN.md (loại bỏ hoàn toàn tím #6D3BF5) ──────────────
const STYLES = {
  // A — xanh đêm #0A1F4E -> #0E1636 + điểm nhấn sáng #1E6BEB. Mặc định.
  navy: (w, h) => ({
    defs:
      L.navyGradient('bg') +
      `<radialGradient id="gA" cx="0.82" cy="0.12" r="0.78"><stop offset="0" stop-color="#1E6BEB" stop-opacity="0.28"/><stop offset="1" stop-color="#1E6BEB" stop-opacity="0"/></radialGradient>`,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)"/><rect width="${w}" height="${h}" fill="url(#gA)"/>`,
    onDark: true,
    ink: '#FFFFFF',
    sub: '#E2E8F0',
    muted: '#94A3B8',
    domain: '#5A92F3',
  }),

  // B — nền sáng, chữ navy #0A1F4E. Sạch, tin cậy.
  sang: (w, h) => ({
    defs:
      `<linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEF4FE"/></linearGradient>` +
      `<radialGradient id="gA" cx="0.86" cy="0.12" r="0.72"><stop offset="0" stop-color="#1E6BEB" stop-opacity="0.10"/><stop offset="1" stop-color="#1E6BEB" stop-opacity="0"/></radialGradient>`,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)"/><rect width="${w}" height="${h}" fill="url(#gA)"/>`,
    onDark: false,
    ink: '#0A1F4E',
    sub: '#1E293B',
    muted: '#475569',
    domain: '#1E6BEB',
  }),

  // C — xanh thương hiệu #1E6BEB -> #1557C7 tràn viền, logo trắng đặc.
  gradient: (w, h) => ({
    defs:
      L.tileGradient('bg') +
      `<radialGradient id="gA" cx="0.22" cy="0.14" r="0.82"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.18"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`,
    body: `<rect width="${w}" height="${h}" fill="url(#bg)"/><rect width="${w}" height="${h}" fill="url(#gA)"/>`,
    onDark: true,
    ink: '#FFFFFF',
    sub: '#EFF6FF',
    muted: '#DBEAFE',
    domain: '#FFFFFF',
    lockup: { mono: '#FFFFFF' },
  }),

  // D — xanh đêm + lưới mảnh kỹ thuật.
  luoi: (w, h) => {
    const step = Math.max(48, Math.round(Math.min(w, h) / 14));
    let grid = '';
    for (let gx = step; gx < w; gx += step) grid += `<rect x="${gx}" y="0" width="1" height="${h}" fill="#3B7FF0" opacity="0.08"/>`;
    for (let gy = step; gy < h; gy += step) grid += `<rect x="0" y="${gy}" width="${w}" height="1" fill="#3B7FF0" opacity="0.08"/>`;
    return {
      defs:
        L.navyGradient('bg') +
        `<radialGradient id="gA" cx="0.82" cy="0.12" r="0.78"><stop offset="0" stop-color="#1E6BEB" stop-opacity="0.24"/><stop offset="1" stop-color="#1E6BEB" stop-opacity="0"/></radialGradient>`,
      body: `<rect width="${w}" height="${h}" fill="url(#bg)"/>` + grid + `<rect width="${w}" height="${h}" fill="url(#gA)"/>`,
      onDark: true,
      ink: '#FFFFFF',
      sub: '#E2E8F0',
      muted: '#94A3B8',
      domain: '#5A92F3',
    };
  },
};

function cover(w, h, styleName, opts, lang) {
  const o = opts || {};
  const t = TEXTS[lang || 'vi'];
  const st = STYLES[styleName](w, h);
  const boxW = o.safe ? o.safe[0] : w;
  const boxH = o.safe ? o.safe[1] : h;
  const cx = w / 2;
  const cy = h / 2;
  let body = st.body;

  if (w / h >= 4) {
    const s = L.inline(Object.assign({ onDark: st.onDark }, st.lockup || {}));
    const lockH = h * 0.4;
    const k = lockH / s.h;
    const lockW = s.w * k;
    const padX = w * 0.05;
    body += `<g transform="translate(${n(padX)} ${n((h - lockH) / 2)}) scale(${n(k)})">${s.svg}</g>`;
    const avail = w - padX * 2 - lockW - w * 0.04;
    const fsz = fit(t.short, avail, h * 0.2);
    if (fsz >= h * 0.085) body += textEl(w - padX, cy + fsz * 0.35, fsz, '600', st.muted, 'end', fsz * 0.05, t.short);
    if (o.guide) body += guide(w, h, boxW, boxH, o.guide);
    return doc(w, h, st.defs + s.defs, body);
  }

  // Khổ trung bình / vuông / YouTube: khống chế lockH theo chiều cao vùng an toàn để không tràn chữ
  const useInline = w / h >= 2.8 && !o.safe;
  const s = useInline
    ? L.inline(Object.assign({ onDark: st.onDark }, st.lockup || {}))
    : L.stacked(Object.assign({ onDark: st.onDark }, st.lockup || {}));

  const maxH = useInline ? boxH * 0.26 : boxH * 0.42;
  const maxW = boxW * 0.42;
  const k = Math.min(maxW / s.w, maxH / s.h);
  const lockW = s.w * k;
  const lockH = s.h * k;

  const t1 = fit(t.tagline, boxW * 0.84, boxH * 0.072);
  const t2 = fit(t.subline, boxW * 0.8, boxH * 0.055);
  const t3 = Math.min(boxH * 0.052, boxW * 0.028);
  const gap = boxH * 0.085;
  const blockH = lockH + gap + t1 * 1.2 + t2 * 1.9 + t3 * 2.2;
  let y = cy - blockH / 2;

  body += `<g transform="translate(${n(cx - lockW / 2)} ${n(y)}) scale(${n(k)})">${s.svg}</g>`;
  y += lockH + gap + t1;
  body += textEl(cx, y, t1, '600', st.sub, 'middle', 0, t.tagline);
  y += t2 * 1.9;
  body += textEl(cx, y, t2, '500', st.muted, 'middle', 0, t.subline);
  y += t3 * 2.2;
  body += textEl(cx, y, t3, '700', st.domain, 'middle', t3 * 0.2, t.domain);
  if (o.guide) body += guide(w, h, boxW, boxH, o.guide);
  return doc(w, h, st.defs + s.defs, body);
}

function guide(w, h, sw, sh, label) {
  const x = (w - sw) / 2;
  const y = (h - sh) / 2;
  return (
    `<rect x="${n(x)}" y="${n(y)}" width="${n(sw)}" height="${n(sh)}" fill="none" stroke="#10B981" stroke-width="${n(Math.max(2, w * 0.0018))}" stroke-dasharray="${n(w * 0.008)} ${n(w * 0.006)}"/>` +
    textEl(x + w * 0.005, y - h * 0.02, Math.max(14, w * 0.009), '700', '#10B981', 'start', 1, label)
  );
}

const SIZES = [
  ['facebook-trang-1640x856', 1640, 856, { safe: [1092, 540] }],
  ['facebook-trang-1640x624', 1640, 624, { safe: [1092, 460] }],
  ['facebook-su-kien-1920x1005', 1920, 1005, { safe: [1280, 640] }],
  ['facebook-nhom-1640x856', 1640, 856, { safe: [1092, 540] }],
  ['linkedin-cong-ty-1128x191', 1128, 191, null],
  ['linkedin-ca-nhan-1584x396', 1584, 396, null],
  ['x-header-1500x500', 1500, 500, null],
  ['youtube-2560x1440', 2560, 1440, { safe: [1546, 423] }],
  ['zalo-1200x600', 1200, 600, null],
];

const GUIDES = [
  ['facebook-trang-1640x856', 1640, 856, { safe: [1092, 540], guide: 'VÙNG AN TOÀN 1092 × 540' }],
  ['youtube-2560x1440', 2560, 1440, { safe: [1546, 423], guide: 'VÙNG AN TOÀN TV 1546 × 423' }],
];

fs.mkdirSync(TMP, { recursive: true });
const written = [];
function emit(lang, dir, name, svg, w, h) {
  const tmp = path.join(TMP, lang + '_' + dir + '_' + name + '.svg');
  fs.writeFileSync(tmp, svg);
  const outDir = path.join(OUT(lang), dir);
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, name + '.png');
  execFileSync('rsvg-convert', ['-w', String(w), '-h', String(h), tmp, '-o', out]);
  written.push(path.relative(ROOT, out));
}

for (const lang of ['vi', 'en']) {
  for (const styleName of Object.keys(STYLES)) {
    for (const [name, w, h, opts] of SIZES) emit(lang, styleName, name, cover(w, h, styleName, opts, lang), w, h);
  }
  for (const [name, w, h, opts] of GUIDES) emit(lang, '_vung-an-toan', name, cover(w, h, 'navy', opts, lang), w, h);
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log('Đã sinh ' + written.length + ' ảnh bìa (vi + en) trong assets-social/:');
