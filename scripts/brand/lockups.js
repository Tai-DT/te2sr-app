// ─────────────────────────────────────────────────────────────────────────────
// TE2SR — Lockups thương hiệu chuẩn 3B (App Aperture) + Wordmark Montserrat Bold.
// Đồng bộ 100% bảng màu DESIGN.md (#0A1F4E, #0E1636, #1E6BEB, #3B7FF0, #5A92F3).
//
// Các lockup chuẩn:
//   symbol()   → biểu tượng 3B đơn lẻ (256 × 256 hoặc kích thước bất kỳ)
//   inline()   → biểu tượng + TE2SR xếp ngang (navbar, header, LinkedIn cover)
//   stacked()  → biểu tượng xếp trên TE2SR (footer, OG, cover, poster)
//   wordmark() → chỉ chữ TE2SR (Montserrat Bold vector khép kín)
//   avatarBody() → ảnh đại diện tối ưu cho khung cắt tròn mọi nền tảng
// ─────────────────────────────────────────────────────────────────────────────

const G = require('./glyphs');
const { n } = G;

const PALETTE = {
  navy900: '#0A1F4E',
  navy950: '#0E1636',
  blue700: '#1557C7',
  blue600: '#1E6BEB',
  blue500: '#3B7FF0',
  blue400: '#5A92F3',
  blue300: '#8AB2F7',
  ink: '#0A1F4E',
  slate300: '#CBD5E1',
  slate400: '#94A3B8',
  slate600: '#475569',
  rule: '#CBD5E1',
  ruleDark: '#334155',
  textOnDark: '#FFFFFF',
};

function tileGradient(id) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B7FF0"/><stop offset="0.48" stop-color="#1E6BEB"/><stop offset="1" stop-color="#1557C7"/></linearGradient>`;
}

function navyGradient(id) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A1F4E"/><stop offset="1" stop-color="#0E1636"/></linearGradient>`;
}

function resolveColors({ onDark = false, mono = null } = {}) {
  if (mono) {
    return { c1: mono, c2: mono, ink: mono, variant: onDark ? 'reversed' : 'standard' };
  }
  if (onDark) {
    return {
      c1: '#FFFFFF',
      c2: PALETTE.blue400,
      ink: '#FFFFFF',
      variant: 'reversed',
    };
  }
  return {
    c1: PALETTE.navy900,
    c2: PALETTE.blue600,
    ink: PALETTE.navy900,
    variant: 'standard',
  };
}

// ── Biểu tượng 3B App Aperture (256 × 256 chuẩn) ───────────────────────────
function symbol({ onDark = false, mono = null, small = false, size = 256 } = {}) {
  const { c1, c2, variant } = resolveColors({ onDark, mono });
  const chosen = small ? 'small' : variant;
  const k = size / G.SYMBOL_VIEWBOX;
  const raw = `<g id="symbol">${G.renderSymbol({ variant: chosen, c1, c2 })}</g>`;
  return {
    w: size,
    h: size,
    defs: '',
    svg: k === 1 ? raw : `<g transform="scale(${n(k)})">${raw}</g>`,
  };
}

// ── Wordmark "TE2SR" (h = 116, khoảng thở top/bottom tránh cắt overshoot) ──
function wordmark({ onDark = false, mono = null } = {}) {
  const { ink } = resolveColors({ onDark, mono });
  const padX = 8;
  const padY = 8;
  const W = n(G.WORDMARK_CAP100.w + padX * 2);
  const H = 100 + padY * 2;
  return {
    w: W,
    h: H,
    defs: '',
    svg: `<g id="wordmark" transform="translate(${padX} ${padY})">${G.renderWordmarkPaths({ fill: ink })}</g>`,
  };
}

// ── Lockup xếp ngang (829 × 256 chuẩn, quy về h = 100 cho Navbar) ───────────
function inline({ onDark = false, mono = null } = {}) {
  const { c1, c2, ink, variant } = resolveColors({ onDark, mono });
  const h = 100;
  const toCanvas = h / 256;

  // Symbol chuẩn tỷ lệ 0.86 trên khung 256 (lề trái 24, cân giữa theo chiều dọc)
  const symScale = 0.86 * toCanvas;
  const symTx = (24 - 23 * 0.86) * toCanvas;
  const symTy = ((256 - 256 * 0.86) / 2) * toCanvas;

  // Wordmark cap-height = 118 trên khung 256 → scaled cap-height = 46.094 trên khung 100
  const wmScale = 1.18 * toCanvas;
  const wmTx = 244 * toCanvas;
  const wmTy = 50 - 50 * wmScale;
  const totalW = Math.round((244 + G.WORDMARK_CAP100.w * 1.18 + 24) * toCanvas);

  return {
    w: totalW,
    h,
    defs: '',
    svg:
      `<g id="symbol" transform="translate(${n(symTx)} ${n(symTy)}) scale(${n(symScale)})">${G.renderSymbol({ variant, c1, c2 })}</g>` +
      `<g id="wordmark" transform="translate(${n(wmTx)} ${n(wmTy)}) scale(${n(wmScale)})">${G.renderWordmarkPaths({ fill: ink })}</g>`,
  };
}

// ── Lockup xếp dọc (380 × 290 — biểu tượng 3B ở trên, TE2SR ở dưới) ───────
function stacked({ onDark = false, mono = null } = {}) {
  const { c1, c2, ink, variant } = resolveColors({ onDark, mono });
  const W = 380;
  const H = 290;

  // Symbol scaled 0.62 căn giữa theo trục ngang (lề trên 24)
  const symSc = 0.62;
  const symTx = (W - G.SYMBOL_VIEWBOX * symSc) / 2;
  const symTy = 24 - 23 * symSc;

  // Wordmark cap-height = 68 (tỷ lệ tracked hơi thoáng hơn cho khổ đứng)
  const wmSc = 0.68;
  const wmTx = (W - G.WORDMARK_CAP100.w * wmSc) / 2;
  const wmTy = 226 - 50 * wmSc;

  return {
    w: W,
    h: H,
    defs: '',
    svg:
      `<g id="symbol" transform="translate(${n(symTx)} ${n(symTy)}) scale(${n(symSc)})">${G.renderSymbol({ variant, c1, c2 })}</g>` +
      `<g id="wordmark" transform="translate(${n(wmTx)} ${n(wmTy)}) scale(${n(wmSc)})">${G.renderWordmarkPaths({ fill: ink })}</g>`,
  };
}

// ── Ảnh đại diện (khung vuông tối ưu cho vòng tròn cắt của FB / TikTok / X / YT)
// Dùng biểu tượng 3B App Aperture (tỉ lệ 1:1) nằm trọn ở 64% chiều rộng,
// bảo đảm rõ khối ngay cả ở avatar 32px–40px.
//   kind: 'gradient' (xanh dương thương hiệu #1E6BEB -> #1557C7, biểu tượng trắng)
//       | 'navy'     (xanh đêm #0E1636, biểu tượng trắng + góc #5A92F3)
//       | 'trang'    (nền trắng sạch + viền mảnh, biểu tượng #0A1F4E + góc #1E6BEB)
function avatarBody({ size, kind = 'navy', id = 'av' }) {
  const ratio = 0.62;
  const sc = (size * ratio) / G.SYMBOL_VIEWBOX;
  const offset = (size - G.SYMBOL_VIEWBOX * sc) / 2;

  let defs = '';
  let bg = '';
  let markOpts;

  if (kind === 'trang') {
    bg =
      `<rect width="${n(size)}" height="${n(size)}" fill="#FFFFFF"/>` +
      `<circle cx="${n(size / 2)}" cy="${n(size / 2)}" r="${n(size / 2 - size * 0.008)}" fill="none" stroke="#E2E8F0" stroke-width="${n(size * 0.012)}"/>`;
    markOpts = { onDark: false };
  } else if (kind === 'gradient') {
    defs =
      tileGradient(`${id}-bg`) +
      `<radialGradient id="${id}-sheen" cx="0.25" cy="0.18" r="0.85"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.16"/><stop offset="0.7" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`;
    bg =
      `<rect width="${n(size)}" height="${n(size)}" fill="url(#${id}-bg)"/>` +
      `<rect width="${n(size)}" height="${n(size)}" fill="url(#${id}-sheen)"/>`;
    markOpts = { onDark: true, mono: '#FFFFFF' };
  } else {
    defs =
      navyGradient(`${id}-bg`) +
      `<radialGradient id="${id}-glow" cx="0.85" cy="0.18" r="0.75"><stop offset="0" stop-color="#1E6BEB" stop-opacity="0.24"/><stop offset="1" stop-color="#1E6BEB" stop-opacity="0"/></radialGradient>`;
    bg =
      `<rect width="${n(size)}" height="${n(size)}" fill="url(#${id}-bg)"/>` +
      `<rect width="${n(size)}" height="${n(size)}" fill="url(#${id}-glow)"/>`;
    markOpts = { onDark: true };
  }

  const { c1, c2, variant } = resolveColors(markOpts);
  const sym = `<g id="symbol" transform="translate(${n(offset)} ${n(offset)}) scale(${n(sc)})">${G.renderSymbol({ variant, c1, c2 })}</g>`;

  return { defs, body: bg + sym };
}

module.exports = {
  PALETTE,
  tileGradient,
  navyGradient,
  symbol,
  wordmark,
  inline,
  stacked,
  avatarBody,
};
