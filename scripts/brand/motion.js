#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// TE2SR — Xuất chuỗi video intro & GIF động chuẩn 3B (App Aperture) ở 60fps/30fps.
//
//   node scripts/brand/render-motion.mjs
//
// Đầu ra (assets-social/motion/):
//   · te2sr-intro-16x9-1920x1080.mp4      (YouTube / Facebook / LinkedIn Intro)
//   · te2sr-intro-9x16-1080x1920.mp4      (TikTok / Shorts / Reels Intro)
//   · te2sr-intro-16x9-1920x1080-sang.mp4 (Bản nền sáng cho video hướng dẫn)
//   · te2sr-symbol-loop-navy-600x600.gif  (Logo 3B nhịp mở phát hành vô hạn)
//   · te2sr-lockup-intro-1000x360.gif     (Lockup ngang động cho blog / Notion / email)
//
// Dùng chính vector trong glyphs.js + Chrome (playwright-core) + ffmpeg.
// ─────────────────────────────────────────────────────────────────────────────

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright-core');
const G = require('./glyphs');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'assets-social', 'motion');
fs.mkdirSync(OUT, { recursive: true });

const CHROME_PATH =
  process.env.CHROME_PATH ||
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// Nạp inline Inter woff2 từ .next/static/media để hiển thị chữ tiếng Việt sắc nét
function loadFontCss() {
  const mediaDir = path.join(ROOT, '.next/static/media');
  const rules = [];
  const tryFont = (file, unicodeRange, weight = '400 700') => {
    const p = path.join(mediaDir, file);
    if (!fs.existsSync(p)) return;
    const b64 = fs.readFileSync(p).toString('base64');
    rules.push(
      `@font-face{font-family:'TE2SR-Inter';font-style:normal;font-weight:${weight};src:url(data:font/woff2;base64,${b64}) format('woff2');unicode-range:${unicodeRange};}`
    );
  };
  tryFont(
    'e4af272ccee01ff0-s.p.woff2',
    'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
  );
  tryFont(
    'df0a9ae256c0569c-s.p.woff2',
    'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'
  );
  return rules.join('\n');
}

const FONT_CSS = loadFontCss();

function buildSceneHtml({ w, h, mode, theme }) {
  const dark = theme !== 'light';
  const sym = dark ? G.SYMBOL_PATHS.reversed : G.SYMBOL_PATHS.standard;
  const c1 = dark ? '#FFFFFF' : '#0A1F4E';
  const c2 = dark ? '#5A92F3' : '#1E6BEB';
  const subCol = dark ? '#CBD5E1' : '#334155';
  const accentTextCol = dark ? '#5A92F3' : '#1E6BEB';
  const reticleCol = dark ? '#5A92F3' : '#1E6BEB';
  const gridColor = dark ? 'rgba(59, 127, 240, 0.055)' : 'rgba(10, 31, 78, 0.045)';

  const bgCss = dark
    ? 'radial-gradient(circle at 82% 14%, rgba(30,107,235,0.22) 0%, rgba(30,107,235,0) 58%), linear-gradient(135deg, #0A1F4E 0%, #0E1636 100%)'
    : 'radial-gradient(circle at 86% 12%, rgba(30,107,235,0.10) 0%, rgba(30,107,235,0) 56%), linear-gradient(135deg, #FFFFFF 0%, #EEF4FE 100%)';

  const wmPaths = JSON.stringify(G.WORDMARK_CAP100.paths);
  const symJson = JSON.stringify(sym);

  // Hệ quy chiếu scene:
  // - intro-horizontal (16:9 / wide GIF): logo ngang 829×256 căn giữa
  // - intro-vertical (9:16): logo xếp dọc 380×290 căn giữa + tagline + URL
  // - loop-symbol (square GIF): symbol 256×256 lớn căn giữa nhịp thở phát hành
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<style>
${FONT_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: ${w}px;
  height: ${h}px;
  overflow: hidden;
  background: ${bgCss};
  font-family: 'TE2SR-Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.canvas {
  position: relative;
  width: ${w}px;
  height: ${h}px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, ${gridColor} 1px, transparent 1px),
    linear-gradient(to bottom, ${gridColor} 1px, transparent 1px);
  background-size: ${Math.round(Math.min(w, h) / 14)}px ${Math.round(Math.min(w, h) / 14)}px;
  opacity: 0;
}
.bloom {
  position: absolute;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(30, 107, 235, ${dark ? '0.32' : '0.16'}) 0%, rgba(30, 107, 235, 0) 68%);
  pointer-events: none;
  opacity: 0;
}
svg { overflow: visible; display: block; }
.meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-top: ${mode === 'intro-vertical' ? '44px' : h < 500 ? '6px' : '22px'};
  gap: ${mode === 'intro-vertical' ? '18px' : h < 500 ? '6px' : '14px'};
  opacity: 0;
}
.tagline {
  font-size: ${mode === 'intro-vertical' ? '34px' : w >= 1600 ? '30px' : '20px'};
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${subCol};
}
.domain {
  font-size: ${mode === 'intro-vertical' ? '26px' : w >= 1600 ? '22px' : '15px'};
  font-weight: 700;
  letter-spacing: 0.22em;
  color: ${accentTextCol};
}
</style>
</head>
<body>
<div class="canvas">
  <div id="grid" class="grid"></div>
  <svg id="stageSvg" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="apertureBloom" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="${c2}" stop-opacity="${dark ? '0.45' : '0.24'}" />
        <stop offset="100%" stop-color="${c2}" stop-opacity="0" />
      </radialGradient>
    </defs>
  </svg>
  ${
    mode === 'loop-symbol'
      ? ''
      : `<div id="meta" class="meta">
          <div class="tagline">Kiểm thử thật · Đưa ứng dụng lên Store chuẩn chỉnh</div>
          <div class="domain">TE2SR.COM</div>
        </div>`
  }
</div>
<script>
const MODE = ${JSON.stringify(mode)};
const W = ${w};
const H = ${h};
const C1 = ${JSON.stringify(c1)};
const C2 = ${JSON.stringify(c2)};
const RETICLE_COL = ${JSON.stringify(reticleCol)};
const SYM = ${symJson};
const WM = ${wmPaths};

const svg = document.getElementById('stageSvg');
const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

// Bezier (0.22, 1, 0.36, 1) xấp xỉ siêu mượt bằng giải lặp Newton
function easeSmooth(x) {
  x = Math.max(0, Math.min(1, x));
  const c1x = 0.22, c1y = 1.0, c2x = 0.36, c2y = 1.0;
  let t = x;
  for (let i = 0; i < 6; i++) {
    const mt = 1 - t;
    const bx = 3 * mt * mt * t * c1x + 3 * mt * t * t * c2x + t * t * t;
    const dx = 3 * mt * mt * c1x + 6 * mt * t * (c2x - c1x) + 3 * t * t * (1 - c2x);
    if (Math.abs(dx) < 1e-6) break;
    t -= (bx - x) / dx;
    t = Math.max(0, Math.min(1, t));
  }
  const mt = 1 - t;
  return 3 * mt * mt * t * c1y + 3 * mt * t * t * c2y + t * t * t;
}

// Damped settle cho góc mở phát hành (tạo lực bung nhẹ ở mũi ↗ rồi neo chắc)
function easeRelease(x) {
  x = Math.max(0, Math.min(1, x));
  if (x === 0 || x === 1) return x;
  const s = easeSmooth(x);
  const bump = Math.sin(x * Math.PI) * (1 - x) * 0.22;
  return s + bump;
}

function norm(t, a, b) {
  return Math.max(0, Math.min(1, (t - a) / (b - a)));
}

let frameG, cornerG, coreG, reticleC, bloomC, wmGroup, wmLetters = [];
const grid = document.getElementById('grid');
const meta = document.getElementById('meta');

(function setupStage() {
  if (MODE === 'loop-symbol') {
    const sz = Math.round(Math.min(W, H) * 0.64);
    svg.setAttribute('width', sz);
    svg.setAttribute('height', sz);
    svg.setAttribute('viewBox', '0 0 256 256');
  } else if (MODE === 'intro-vertical') {
    const svgW = Math.round(W * 0.56);
    const svgH = Math.round(svgW * (290 / 380));
    svg.setAttribute('width', svgW);
    svg.setAttribute('height', svgH);
    svg.setAttribute('viewBox', '0 0 380 290');
  } else {
    // intro-horizontal (16:9 hoặc wide banner GIF)
    const svgW = Math.round(W * (W >= 1600 ? 0.44 : 0.66));
    const svgH = Math.round(svgW * (256 / 829));
    svg.setAttribute('width', svgW);
    svg.setAttribute('height', svgH);
    svg.setAttribute('viewBox', '0 0 829 256');
  }

  const rootSym = el('g', { id: 'symbol' });
  if (MODE === 'intro-vertical') {
    rootSym.setAttribute('transform', 'translate(110.64 9.74) scale(0.62)');
  } else if (MODE === 'intro-horizontal') {
    rootSym.setAttribute('transform', 'translate(304.42 17.92) scale(0.86)');
  }

  bloomC = el('circle', {
    cx: 175, cy: 81, r: 155,
    fill: 'url(#apertureBloom)',
    opacity: 0
  });
  bloomC.style.transformBox = 'fill-box';
  bloomC.style.transformOrigin = 'center';

  reticleC = el('rect', {
    x: 82, y: 120, width: 54, height: 54, rx: 15,
    fill: 'none', stroke: RETICLE_COL, 'stroke-width': 3.5, opacity: 0
  });
  reticleC.style.transformBox = 'fill-box';
  reticleC.style.transformOrigin = 'center';

  frameG = el('g');
  frameG.appendChild(el('path', { fill: C1, d: SYM.frame }));
  frameG.style.transformBox = 'fill-box';
  frameG.style.transformOrigin = 'center';

  coreG = el('g');
  coreG.appendChild(el('path', { fill: C1, d: SYM.core }));
  coreG.style.transformBox = 'fill-box';
  coreG.style.transformOrigin = 'center';

  cornerG = el('g');
  cornerG.appendChild(el('path', { fill: C2, d: SYM.corner }));
  cornerG.style.transformBox = 'fill-box';
  cornerG.style.transformOrigin = 'center';

  rootSym.appendChild(bloomC);
  rootSym.appendChild(reticleC);
  rootSym.appendChild(frameG);
  rootSym.appendChild(coreG);
  rootSym.appendChild(cornerG);
  svg.appendChild(rootSym);

  if (MODE !== 'loop-symbol') {
    wmGroup = el('g', { id: 'wordmark' });
    if (MODE === 'intro-vertical') {
      wmGroup.setAttribute('transform', 'translate(28.439 192) scale(0.68)');
    } else {
      wmGroup.setAttribute('transform', 'translate(244 69) scale(1.18)');
    }
    for (const d of WM) {
      const g = el('g');
      g.appendChild(el('path', { fill: C1, d }));
      wmLetters.push(g);
      wmGroup.appendChild(g);
    }
    svg.appendChild(wmGroup);
  }
})();

window.__seek = function(t) {
  if (MODE === 'loop-symbol') {
    // Chu kỳ 2.2s: nghỉ -> góc #5A92F3 nhấc nhẹ hướng 45° -> trở lại mượt mà
    const u = (t % 2.2) / 2.2;
    const pulse = Math.pow(Math.sin(u * Math.PI), 2);
    grid.style.opacity = '1';
    bloomC.setAttribute('opacity', (0.18 + 0.72 * pulse).toFixed(3));
    bloomC.style.transform = 'scale(' + (0.9 + 0.16 * pulse).toFixed(4) + ')';

    const lift = 15 * pulse;
    cornerG.setAttribute('transform', 'translate(' + lift.toFixed(2) + ' ' + (-lift).toFixed(2) + ')');
    frameG.setAttribute('transform', 'translate(' + (-2 * pulse).toFixed(2) + ' ' + (2 * pulse).toFixed(2) + ')');
    coreG.style.transform = 'scale(' + (1 + 0.085 * pulse).toFixed(4) + ')';
    reticleC.setAttribute('opacity', String((0.28 * Math.sin(u * Math.PI)).toFixed(3)));
    reticleC.style.transform = 'scale(' + (1 + 0.65 * u).toFixed(4) + ')';
    return;
  }

  // Timeline Intro 3.6s (60fps)
  grid.style.opacity = String(easeSmooth(norm(t, 0.0, 0.55)).toFixed(3));

  // 1. Core + Reticle ring (0.00 - 0.50s)
  const pCore = easeSmooth(norm(t, 0.04, 0.34));
  coreG.setAttribute('opacity', pCore.toFixed(3));
  coreG.style.transform = 'scale(' + (0.65 + 0.35 * pCore).toFixed(4) + ')';

  const pRet = norm(t, 0.08, 0.72);
  const retOp = pRet > 0 && pRet < 1 ? Math.sin(pRet * Math.PI) * 0.55 : 0;
  reticleC.setAttribute('opacity', retOp.toFixed(3));
  reticleC.style.transform = 'scale(' + (1 + 1.15 * easeSmooth(pRet)).toFixed(4) + ')';

  // 2. Cradle Frame lock in (0.18 - 0.68s)
  const pFrame = easeSmooth(norm(t, 0.18, 0.68));
  frameG.setAttribute('opacity', pFrame.toFixed(3));
  frameG.style.transform = 'scale(' + (1.08 - 0.08 * pFrame).toFixed(4) + ')';

  // 3. Signature Aperture Release Corner ↗ (0.68 - 1.32s): tách từ góc khép (-24, +24) ra (0, 0)
  const pCornerOp = easeSmooth(norm(t, 0.52, 0.78));
  const pCornerMove = easeRelease(norm(t, 0.68, 1.34));
  const cxOff = -24 * (1 - pCornerMove);
  const cyOff = 24 * (1 - pCornerMove);
  cornerG.setAttribute('opacity', pCornerOp.toFixed(3));
  cornerG.setAttribute('transform', 'translate(' + cxOff.toFixed(2) + ' ' + cyOff.toFixed(2) + ')');

  // Ambient bloom nhịp theo lúc góc mở vừa chạm điểm phát hành
  const pBloom = easeSmooth(norm(t, 0.72, 1.25));
  const pBloomSettle = 1 - 0.35 * easeSmooth(norm(t, 1.3, 2.2));
  bloomC.setAttribute('opacity', (pBloom * pBloomSettle).toFixed(3));
  bloomC.style.transform = 'scale(' + (0.72 + 0.32 * pBloom).toFixed(4) + ')';

  // 4. Trượt symbol về vị trí ngang (chỉ áp dụng ở intro-horizontal) & hiện từng chữ TE2SR
  const rootSym = document.getElementById('symbol');
  if (MODE === 'intro-horizontal') {
    const pSlide = easeSmooth(norm(t, 0.85, 1.48));
    const tx = 304.42 * (1 - pSlide) + 4.22 * pSlide;
    const ty = 17.92;
    rootSym.setAttribute('transform', 'translate(' + tx.toFixed(2) + ' ' + ty + ') scale(0.86)');
  }

  for (let i = 0; i < wmLetters.length; i++) {
    const t0 = 0.96 + i * 0.05;
    const pL = easeSmooth(norm(t, t0, t0 + 0.34));
    wmLetters[i].setAttribute('opacity', pL.toFixed(3));
    const dx = MODE === 'intro-horizontal' ? (18 * (1 - pL)) : 0;
    const dy = MODE === 'intro-vertical' ? (16 * (1 - pL)) : 0;
    wmLetters[i].setAttribute('transform', 'translate(' + dx.toFixed(2) + ' ' + dy.toFixed(2) + ')');
  }

  // 5. Tagline & Domain (1.36 - 1.92s)
  if (meta) {
    const pMeta = easeSmooth(norm(t, 1.36, 1.92));
    meta.style.opacity = pMeta.toFixed(3);
    meta.style.transform = 'translateY(' + (16 * (1 - pMeta)).toFixed(2) + 'px)';
  }
};
window.__seek(0);
</script>
</body>
</html>`;
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let errLog = '';
    proc.stderr.on('data', (c) => { errLog += c.toString(); });
    proc.on('exit', (code) => {
      if (code === 0) resolve(proc);
      else reject(new Error(`ffmpeg exited ${code}:\n${errLog.slice(-600)}`));
    });
    proc.on('error', reject);
    return proc;
  });
}

async function renderClip(browser, spec) {
  const { name, w, h, fps, duration, mode, theme, format } = spec;
  const outPath = path.join(OUT, name);
  const totalFrames = Math.round(fps * duration);

  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(buildSceneHtml({ w, h, mode, theme }), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts && document.fonts.ready);

  if (format === 'mp4') {
    const proc = spawn('ffmpeg', [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'png',
      '-r', String(fps),
      '-i', '-',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '16',
      '-preset', 'medium',
      '-movflags', '+faststart',
      outPath,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });

    let errLog = '';
    proc.stderr.on('data', (d) => { errLog += d.toString(); });
    const done = new Promise((resolve, reject) => {
      proc.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${name} exit ${code}: ${errLog.slice(-400)}`))));
      proc.on('error', reject);
    });

    for (let i = 0; i < totalFrames; i++) {
      const t = i / fps;
      await page.evaluate((sec) => window.__seek(sec), t);
      const buf = await page.screenshot({ type: 'png' });
      if (!proc.stdin.write(buf)) {
        await new Promise((r) => proc.stdin.once('drain', r));
      }
    }
    proc.stdin.end();
    await done;
  } else {
    // 2-pass ultra crisp GIF via temp MP4 lossless -> palettegen + paletteuse
    const tmpMp4 = outPath.replace(/\.gif$/, '.__tmp.mp4');
    const proc = spawn('ffmpeg', [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'png',
      '-r', String(fps),
      '-i', '-',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv444p',
      '-crf', '10',
      '-preset', 'fast',
      tmpMp4,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });

    let errLog = '';
    proc.stderr.on('data', (d) => { errLog += d.toString(); });
    const mp4Done = new Promise((resolve, reject) => {
      proc.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg tmp ${name} exit ${code}: ${errLog.slice(-400)}`))));
    });

    for (let i = 0; i < totalFrames; i++) {
      const t = i / fps;
      await page.evaluate((sec) => window.__seek(sec), t);
      const buf = await page.screenshot({ type: 'png' });
      if (!proc.stdin.write(buf)) {
        await new Promise((r) => proc.stdin.once('drain', r));
      }
    }
    proc.stdin.end();
    await mp4Done;

    await runFfmpeg([
      '-y',
      '-i', tmpMp4,
      '-vf', `fps=${fps},split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4`,
      '-loop', '0',
      outPath,
    ]);
    fs.rmSync(tmpMp4, { force: true });
  }

  await page.close();
  const kb = Math.round(fs.statSync(outPath).size / 1024);
  console.log(`  ✓ ${path.relative(ROOT, outPath)} (${w}×${h} @ ${fps}fps, ${kb} KB)`);
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox'],
  });

  const CLIPS = [
    {
      name: 'te2sr-intro-16x9-1920x1080.mp4',
      w: 1920,
      h: 1080,
      fps: 60,
      duration: 3.6,
      mode: 'intro-horizontal',
      theme: 'dark',
      format: 'mp4',
    },
    {
      name: 'te2sr-intro-9x16-1080x1920.mp4',
      w: 1080,
      h: 1920,
      fps: 60,
      duration: 3.6,
      mode: 'intro-vertical',
      theme: 'dark',
      format: 'mp4',
    },
    {
      name: 'te2sr-intro-16x9-1920x1080-sang.mp4',
      w: 1920,
      h: 1080,
      fps: 60,
      duration: 3.6,
      mode: 'intro-horizontal',
      theme: 'light',
      format: 'mp4',
    },
    {
      name: 'te2sr-symbol-loop-navy-600x600.gif',
      w: 600,
      h: 600,
      fps: 30,
      duration: 2.2,
      mode: 'loop-symbol',
      theme: 'dark',
      format: 'gif',
    },
    {
      name: 'te2sr-lockup-intro-1000x360.gif',
      w: 1000,
      h: 360,
      fps: 30,
      duration: 3.0,
      mode: 'intro-horizontal',
      theme: 'light',
      format: 'gif',
    },
  ];

  try {
    console.log('Đang kết xuất bộ video & GIF 3B (App Aperture)...');
    for (const clip of CLIPS) {
      await renderClip(browser, clip);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { CHROME_PATH, FONT_CSS, loadFontCss, runFfmpeg };
