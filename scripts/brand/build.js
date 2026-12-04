#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// TE2SR — sinh toàn bộ bộ nhận diện 3B (App Aperture) từ một nguồn vector duy nhất.
//
//   node scripts/brand/build.js
//
// Xuất ra:
//   public/          — logo SVG, favicon, app icon, ảnh chia sẻ (OG)
//   assets-facebook/ — avatar page, ảnh bìa, ảnh bài đăng, story
//   src/components/brand/marks.generated.ts — module vector cho React
//
// Yêu cầu: rsvg-convert (brew install librsvg) và magick (brew install imagemagick)
// ─────────────────────────────────────────────────────────────────────────────

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lockups');
const G = require('./glyphs');

const ROOT = path.resolve(__dirname, '../..');
const PUB = path.join(ROOT, 'public');
const FB = path.join(ROOT, 'assets-facebook');
const TMP = path.join(ROOT, '.brand-tmp');

for (const d of [PUB, FB, TMP]) fs.mkdirSync(d, { recursive: true });

// Xoá tệp legacy có chứa biểu tượng Store cũ nếu còn sót
fs.rmSync(path.join(PUB, 'logo-play-r.svg'), { force: true });

const FONT = "'Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const doc = (w, h, defs, body, title = 'TE2SR') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">` +
  `<title id="title">${title}</title>` +
  (defs ? `<defs>${defs}</defs>` : '') +
  `${body}</svg>`;

const written = [];
function writeSvg(dir, name, svg) {
  const p = path.join(dir, name);
  fs.writeFileSync(p, svg + '\n');
  written.push(path.relative(ROOT, p));
  return p;
}
function png(svgPath, outPath, w, h) {
  const args = ['-w', String(w)];
  if (h) args.push('-h', String(h));
  execFileSync('rsvg-convert', [...args, svgPath, '-o', outPath]);
  written.push(path.relative(ROOT, outPath));
}

// ═══════════════════════════════════════════════════════════════ 1. LOGO WEB ══

function stackedDoc({ onDark, pad = 0, title = 'TE2SR' }) {
  const s = L.stacked({ onDark });
  const w = Math.ceil(s.w + pad * 2);
  const h = Math.ceil(s.h + pad * 2);
  const inner = pad ? `<g transform="translate(${pad} ${pad})">${s.svg}</g>` : s.svg;
  return { doc: doc(w, h, s.defs, inner, title), w, h };
}

writeSvg(PUB, 'logo.svg', stackedDoc({ onDark: false }).doc);
writeSvg(PUB, 'logo-dark.svg', stackedDoc({ onDark: true }).doc);

// Biểu tượng 3B App Aperture độc lập (256×256)
{
  const symLight = L.symbol({ onDark: false, size: 256 });
  const symDark = L.symbol({ onDark: true, size: 256 });
  writeSvg(PUB, 'logo-symbol.svg', doc(symLight.w, symLight.h, symLight.defs, symLight.svg, 'TE2SR Symbol'));
  writeSvg(PUB, 'logo-symbol-dark.svg', doc(symDark.w, symDark.h, symDark.defs, symDark.svg, 'TE2SR Symbol Dark'));
}

// Wordmark Montserrat Bold khép kín
for (const [name, onDark] of [
  ['logo-wordmark.svg', false],
  ['logo-wordmark-dark.svg', true],
]) {
  const wm = L.wordmark({ onDark });
  writeSvg(PUB, name, doc(Math.ceil(wm.w), Math.ceil(wm.h), wm.defs, wm.svg, 'TE2SR Wordmark'));
}

// Lockup ngang cho Navbar / Header
for (const [name, onDark] of [
  ['logo-inline.svg', false],
  ['logo-inline-dark.svg', true],
]) {
  const il = L.inline({ onDark });
  writeSvg(PUB, name, doc(Math.ceil(il.w), Math.ceil(il.h), il.defs, il.svg, 'TE2SR'));
}

// PNG dự phòng (nền trong suốt)
{
  const s = stackedDoc({ onDark: false, pad: 16 });
  const p = path.join(TMP, 'logo-png.svg');
  fs.writeFileSync(p, s.doc);
  png(p, path.join(PUB, 'logo.png'), 1200);
  png(p, path.join(PUB, 'logo@2x.png'), 2400);

  const pSym = path.join(PUB, 'logo-symbol.svg');
  png(pSym, path.join(PUB, 'logo-symbol.png'), 512, 512);
}

// ══════════════════════════════════════════════════════ 2. FAVICON / APP ICON ══

// Ô vuông bo góc chuẩn iOS/Android (#1E6BEB) + biểu tượng 3B App Aperture trắng.
// Dùng bản `small` (nét dày hơn, khe hở rộng hơn) cho cỡ 16px–48px và favicon.svg.
function tile({ size = 512, radius = 0.225, markRatio = 0.68, small = false, bg = '#1E6BEB' }) {
  const symSize = size * markRatio;
  const sym = L.symbol({ onDark: true, mono: '#FFFFFF', small, size: symSize });
  const off = (size - symSize) / 2;
  const rxAttr = radius > 0 ? ` rx="${G.n(size * radius)}"` : '';
  const body =
    `<rect width="${size}" height="${size}"${rxAttr} fill="${bg}"/>` +
    `<g transform="translate(${G.n(off)} ${G.n(off)})">${sym.svg}</g>`;
  return doc(size, size, '', body, 'TE2SR');
}

// Browser tab SVG (tỉ lệ mark lớn hơn chút để rõ khối ở 16×16 & nền tối/sáng của tab)
writeSvg(PUB, 'favicon.svg', tile({ size: 256, radius: 0.225, markRatio: 0.72, small: true }));

{
  const p = path.join(TMP, 'tile.svg');
  fs.writeFileSync(p, tile({ size: 512, radius: 0.225, markRatio: 0.68, small: false }));
  const pSmall = path.join(TMP, 'tile-small.svg');
  fs.writeFileSync(pSmall, tile({ size: 512, radius: 0.225, markRatio: 0.74, small: true }));
  // Apple Touch Icon / PWA icons nên dùng nền đầy góc vuông (OS tự bo mask), không góc trong suốt
  const pFull = path.join(TMP, 'tile-full.svg');
  fs.writeFileSync(pFull, tile({ size: 512, radius: 0, markRatio: 0.66, small: false }));

  for (const s of [16, 32, 48, 180, 192, 512]) {
    const out =
      s === 180
        ? path.join(PUB, 'apple-touch-icon.png')
        : s <= 48
          ? path.join(PUB, `favicon-${s}.png`)
          : path.join(PUB, `icon-${s}.png`);
    png(s <= 48 ? pSmall : s === 180 ? pFull : p, out, s, s);
  }
  execFileSync('magick', [
    path.join(PUB, 'favicon-16.png'),
    path.join(PUB, 'favicon-32.png'),
    path.join(PUB, 'favicon-48.png'),
    path.join(PUB, 'favicon.ico'),
  ]);
  written.push('public/favicon.ico');

  // maskable: nền tràn viền, biểu tượng nằm gọn trong vùng an toàn 80%
  const mk = path.join(TMP, 'maskable.svg');
  fs.writeFileSync(mk, tile({ size: 512, radius: 0, markRatio: 0.52, small: false }));
  png(mk, path.join(PUB, 'icon-maskable-512.png'), 512, 512);
}

// ═════════════════════════════════════════════════ 3. NỀN CHUNG CHO ẢNH LỚN ══

// Nền xanh đêm #0A1F4E → #0E1636 + ánh sáng nhẹ #1E6BEB (chuẩn DESIGN.md, bỏ tím violet)
const bgDefs =
  L.navyGradient('bgNavy') +
  `<radialGradient id="glowBrand" cx="0.82" cy="0.14" r="0.72"><stop offset="0" stop-color="#1E6BEB" stop-opacity="0.24"/><stop offset="1" stop-color="#1E6BEB" stop-opacity="0"/></radialGradient>`;

const darkBg = (w, h) =>
  `<rect width="${w}" height="${h}" fill="url(#bgNavy)"/>` +
  `<rect width="${w}" height="${h}" fill="url(#glowBrand)"/>`;

function centerLockupByHeight(s, cx, cy, targetH) {
  const k = targetH / s.h;
  const w = s.w * k;
  return {
    w,
    h: targetH,
    svg: `<g transform="translate(${G.n(cx - w / 2)} ${G.n(cy - targetH / 2)}) scale(${G.n(k)})">${s.svg}</g>`,
  };
}

const textEl = (x, y, size, weight, fill, anchor, letter, content) =>
  `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${letter}">${content}</text>`;

// ── Ảnh chia sẻ 1200×630 (OG / link Facebook) ───────────────────────────────
function ogDoc() {
  const s = L.stacked({ onDark: true });
  const lk = centerLockupByHeight(s, 600, 210, 240);
  return doc(
    1200,
    630,
    bgDefs + s.defs,
    darkBg(1200, 630) +
      lk.svg +
      textEl(600, 396, 32, '600', '#E2E8F0', 'middle', '0', 'Kiểm thử ứng dụng · Đăng tải App Store &amp; Google Play') +
      textEl(600, 452, 24, '500', '#94A3B8', 'middle', '0', '12 tester thật · 14 ngày liên tục · Đúng chính sách Google Play') +
      textEl(600, 536, 24, '700', '#5A92F3', 'middle', '5', 'TE2SR.COM')
  );
}
{
  const p = path.join(TMP, 'og.svg');
  fs.writeFileSync(p, ogDoc());
  png(p, path.join(PUB, 'og.png'), 1200, 630);
  png(p, path.join(FB, 'fb-link-1200x630.png'), 1200, 630);
}

// ══════════════════════════════════════════════════════════ 4. FACEBOOK PAGE ══

// ── Avatar page (1080×1080, dùng symbol 3B nằm gọn trong vòng tròn cắt của FB)
function avatarDoc(kind) {
  const S = 1080;
  const a = L.avatarBody({ size: S, kind, id: 'fb' + kind });
  return doc(S, S, a.defs, a.body);
}
for (const kind of ['gradient', 'navy', 'trang']) {
  const p = path.join(TMP, `avatar-${kind}.svg`);
  fs.writeFileSync(p, avatarDoc(kind));
  png(p, path.join(FB, `fb-avatar-1080-${kind}.png`), 1080, 1080);
}

// ── Ảnh bìa page (giữ toàn bộ nội dung trong hộp an toàn 1092×540 ở giữa) ──
function coverDoc(W, H, guide = false) {
  const s = L.stacked({ onDark: true });
  const safeW = 1092;
  const safeH = 540;
  const lk = centerLockupByHeight(s, W / 2, H / 2 - 74, H < 700 ? 200 : 220);
  const body =
    darkBg(W, H) +
    lk.svg +
    textEl(W / 2, H / 2 + 94, 29, '600', '#E2E8F0', 'middle', '0', 'Kiểm thử ứng dụng · Đăng tải App Store &amp; Google Play') +
    textEl(W / 2, H / 2 + 150, 23, '700', '#5A92F3', 'middle', '4', 'TE2SR.COM') +
    (guide
      ? `<rect x="${(W - safeW) / 2}" y="${(H - safeH) / 2}" width="${safeW}" height="${safeH}" fill="none" stroke="#10B981" stroke-width="4" stroke-dasharray="16 12"/>` +
        textEl((W - safeW) / 2 + 12, (H - safeH) / 2 - 14, 22, '700', '#10B981', 'start', '2', 'VÙNG AN TOÀN 1092 × 540')
      : '');
  return doc(W, H, bgDefs + s.defs, body);
}
for (const [name, W, H, guide] of [
  ['fb-cover-1640x856.png', 1640, 856, false],
  ['fb-cover-1640x624.png', 1640, 624, false],
  ['fb-cover-vung-an-toan.png', 1640, 856, true],
]) {
  const p = path.join(TMP, name.replace('.png', '.svg'));
  fs.writeFileSync(p, coverDoc(W, H, guide));
  png(p, path.join(FB, name), W, H);
}

// ── Bài đăng vuông 1080 và story 1080×1920 ─────────────────────────────────
function postDoc(W, H) {
  const s = L.stacked({ onDark: true });
  const lockH = Math.round(Math.min(W, H) * 0.34);
  const cy = H > W ? H * 0.41 : H * 0.38;
  const lk = centerLockupByHeight(s, W / 2, cy, lockH);
  return doc(
    W,
    H,
    bgDefs + s.defs,
    darkBg(W, H) +
      lk.svg +
      textEl(W / 2, cy + lockH / 2 + 76, 34, '600', '#E2E8F0', 'middle', '0', 'Kiểm thử &amp; đăng tải ứng dụng') +
      textEl(W / 2, cy + lockH / 2 + 132, 26, '500', '#94A3B8', 'middle', '0', '12 tester · 14 ngày · App Store &amp; Google Play') +
      textEl(W / 2, H - 90, 25, '700', '#5A92F3', 'middle', '5', 'TE2SR.COM')
  );
}
for (const [name, W, H] of [
  ['fb-post-1080x1080.png', 1080, 1080],
  ['fb-story-1080x1920.png', 1080, 1920],
]) {
  const p = path.join(TMP, name.replace('.png', '.svg'));
  fs.writeFileSync(p, postDoc(W, H));
  png(p, path.join(FB, name), W, H);
}

// ═════════════════════════════════════ 5. MODULE CHO WEBSITE (React inline) ══
// Nhúng thẳng vector khép kín vào trang: không <mask>, không chớp font,
// nét ở mọi devicePixelRatio.
{
  const marks = {
    stackedLight: L.stacked({ onDark: false }),
    stackedDark: L.stacked({ onDark: true }),
    inlineLight: L.inline({ onDark: false }),
    inlineDark: L.inline({ onDark: true }),
    wordmarkLight: L.wordmark({ onDark: false }),
    wordmarkDark: L.wordmark({ onDark: true }),
    symbolLight: L.symbol({ onDark: false, size: 256 }),
    symbolDark: L.symbol({ onDark: true, size: 256 }),
  };
  const apertureSpec = {
    viewBox: G.SYMBOL_VIEWBOX,
    symbol: G.SYMBOL_PATHS,
    wordmark: {
      w: G.WORDMARK_CAP100.w,
      paths: G.WORDMARK_CAP100.paths,
    },
    palette: {
      light: { primary: L.PALETTE.navy900, accent: L.PALETTE.blue600 },
      dark: { primary: '#FFFFFF', accent: L.PALETTE.blue400 },
    },
  };
  const body =
    '// Tệp tự sinh từ scripts/brand/build.js (hệ nhận diện 3B — App Aperture).\n' +
    '// Không sửa tay — chạy `npm run brand` để cập nhật.\n\n' +
    'export interface Mark {\n  readonly w: number;\n  readonly h: number;\n  readonly markup: string;\n}\n\n' +
    'export interface ApertureVariantPaths {\n  readonly frame: string;\n  readonly corner: string;\n  readonly core: string;\n}\n\n' +
    `export const APERTURE_SPEC = ${JSON.stringify(apertureSpec, null, 2)} as const;\n\n` +
    Object.entries(marks)
      .map(([k, m]) => {
        const inner = m.defs ? `<defs>${m.defs}</defs>${m.svg}` : m.svg;
        return `export const ${k}: Mark = {\n  w: ${Math.round(m.w * 100) / 100},\n  h: ${Math.round(m.h * 100) / 100},\n  markup: ${JSON.stringify(inner)},\n};\n`;
      })
      .join('\n');
  const modPath = path.join(ROOT, 'src/components/brand/marks.generated.ts');
  fs.writeFileSync(modPath, body);
  written.push(path.relative(ROOT, modPath));
}

fs.rmSync(TMP, { recursive: true, force: true });
console.log('Đã sinh ' + written.length + ' tệp nhận diện 3B:');
for (const f of written.sort()) console.log('  ' + f);
