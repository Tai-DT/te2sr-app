#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// TE2SR — Kết xuất bộ video bằng chứng thật & giải thích sản phẩm chuẩn 3B.
//
//   node scripts/brand/videos.js
//
// Đầu ra (assets-social/videos/):
//   · te2sr-proof-showcase-9x16-vi.mp4    (TikTok @te2sr / Reels / Shorts — Tiếng Việt)
//   · te2sr-clock-trap-9x16-en.mp4        (YouTube Shorts / TikTok Global — English)
//   · te2sr-explainer-proof-16x9-en.mp4   (YouTube @te2sr-app / X @te2sr_com / FB — 16:9)
//   · CATALOG.md                          (Thông số video & caption chuẩn từng nền tảng)
//
// Tái sử dụng helpers Chrome/FFmpeg/Font từ motion.js & SVG lockups từ lockups.js,
// ghép giọng đọc macOS `say` (Linh vi_VN / Samantha en_US) + nhạc nền ambient FFmpeg.
// ─────────────────────────────────────────────────────────────────────────────

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright-core');
const { CHROME_PATH, FONT_CSS, runFfmpeg } = require('./motion');
const L = require('./lockups');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'assets-social', 'videos');
const BLOG = path.join(ROOT, 'public', 'blog');
const PROOF = path.join(ROOT, 'assets-social', 'bang-chung');
fs.mkdirSync(OUT, { recursive: true });

// Đọc giá trực tiếp từ src/lib/pricing.ts làm nguồn sự thật duy nhất
function readLivePricing() {
  const src = fs.readFileSync(path.join(ROOT, 'src/lib/pricing.ts'), 'utf8');
  const pick = (key, fallbackUsd, fallbackVnd) => {
    const block = src.match(new RegExp(`${key}:\\s*\\{[\\s\\S]*?price:\\s*\\{([^}]*)\\}`));
    if (!block) return { usd: fallbackUsd, vnd: fallbackVnd };
    const usdM = block[1].match(/USD:\s*([\d_]+)/);
    const vndM = block[1].match(/VND:\s*([\d_]+)/);
    if (!usdM || !vndM) return { usd: fallbackUsd, vnd: fallbackVnd };
    return {
      usd: Number(usdM[1].replace(/_/g, '')),
      vnd: Number(vndM[1].replace(/_/g, '')),
    };
  };
  return {
    playBasic: pick('gp_basic', 15, 300000),
    iosGuide: pick('ios_guide', 35, 790000),
    combo: pick('combo', 99, 2290000),
    mktLaunch: pick('mkt_launch', 45, 990000),
  };
}

const PRICE = readLivePricing();
const fmtVndShort = (v) => (v >= 1000000 ? `${(v / 1000000).toFixed(2).replace(/\.?0+$/, '')}tr` : `${Math.round(v / 1000)}k`);

function toDataUri(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function probeDuration(mediaPath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mediaPath],
    { encoding: 'utf8' }
  ).trim();
  return Math.max(0.5, parseFloat(out) || 4.0);
}

function synthesizeVoice(text, lang, outM4a) {
  const voice = lang === 'vi' ? 'Linh' : 'Samantha';
  const rate = lang === 'vi' ? '186' : '176';
  const tmpAiff = `${outM4a}.aiff`;
  execFileSync('say', ['-v', voice, '-r', rate, '-o', tmpAiff, text], { stdio: 'ignore' });
  const rawDur = probeDuration(tmpAiff);
  // Bổ sung khoảng nghỉ ngắn để chuyển cảnh mượt mà hơn
  const clipDur = Math.max(rawDur + 0.65, 3.8);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i', tmpAiff,
      '-af', `loudnorm=I=-16:TP=-1.5:LRA=11,apad=whole_dur=${clipDur.toFixed(3)}`,
      '-t', clipDur.toFixed(3),
      '-c:a', 'aac',
      '-b:a', '192k',
      outM4a,
    ],
    { stdio: 'ignore' }
  );
  fs.rmSync(tmpAiff, { force: true });
  return clipDur;
}

function buildSceneHtml({ w, h, layout, scene, idx, total, lang }) {
  const darkBg =
    'radial-gradient(circle at 82% 14%, rgba(30,107,235,0.26) 0%, rgba(30,107,235,0) 56%), ' +
    'radial-gradient(circle at 15% 88%, rgba(59,127,240,0.14) 0%, rgba(59,127,240,0) 52%), ' +
    'linear-gradient(145deg, #0A1F4E 0%, #0E1636 100%)';
  const gridPx = Math.round(Math.min(w, h) / 14);
  const inlineLogo = L.inline({ onDark: true });
  const stackedLogo = L.stacked({ onDark: true });
  const inlineSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${inlineLogo.w} ${inlineLogo.h}" style="height:${layout === 'vertical' ? 50 : 48}px;width:auto;"><defs>${inlineLogo.defs}</defs>${inlineLogo.svg}</svg>`;
  const stackedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${stackedLogo.w} ${stackedLogo.h}" style="height:${layout === 'vertical' ? 220 : 185}px;width:auto;"><defs>${stackedLogo.defs}</defs>${stackedLogo.svg}</svg>`;

  const toneBg = scene.tone === 'warn' ? 'rgba(239,68,68,0.18)' : scene.tone === 'ok' ? 'rgba(16,185,129,0.18)' : 'rgba(59,127,240,0.20)';
  const toneBorder = scene.tone === 'warn' ? 'rgba(248,113,113,0.45)' : scene.tone === 'ok' ? 'rgba(52,211,153,0.45)' : 'rgba(90,146,243,0.45)';
  const toneText = scene.tone === 'warn' ? '#FCA5A5' : scene.tone === 'ok' ? '#6EE7B7' : '#93C5FD';

  const imgUri = scene.image ? toDataUri(scene.image) : null;
  const pricingPills = lang === 'vi'
    ? [
        { k: 'Google Play 12×14', v: `Từ ${fmtVndShort(PRICE.playBasic.vnd)} ($${PRICE.playBasic.usd})` },
        { k: 'App Store iOS', v: `Từ ${fmtVndShort(PRICE.iosGuide.vnd)} ($${PRICE.iosGuide.usd})` },
        { k: 'Combo 2 Store', v: `${fmtVndShort(PRICE.combo.vnd)} ($${PRICE.combo.usd})` },
      ]
    : [
        { k: 'Play Closed Testing', v: `From $${PRICE.playBasic.usd}` },
        { k: 'App Store iOS', v: `From $${PRICE.iosGuide.usd}` },
        { k: 'Dual-Store Combo', v: `$${PRICE.combo.usd}` },
      ];

  const renderCheckSvg = () =>
    '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" style="flex-shrink:0"><circle cx="10" cy="10" r="10" fill="#10B981"/><path d="M6 10.2l2.6 2.6L14 7.4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const bodyHtml = scene.isEndCard
    ? `
      <div class="endcard">
        <div class="pill" style="background:${toneBg};border-color:${toneBorder};color:${toneText}">${escapeHtml(scene.badge)}</div>
        <div style="margin:26px 0 18px">${stackedSvg}</div>
        <h1 class="end-title">${escapeHtml(scene.title)}</h1>
        <p class="end-sub">${escapeHtml(scene.subtitle)}</p>
        <div class="tier-row ${layout}">
          ${pricingPills.map((p) => `<div class="tier-card"><div class="tier-k">${escapeHtml(p.k)}</div><div class="tier-v">${escapeHtml(p.v)}</div></div>`).join('')}
        </div>
        <div class="cta-btn">https://te2sr.com</div>
      </div>`
    : layout === 'vertical'
    ? `
      <div class="header-v">
        ${inlineSvg}
        <div class="step-pill">0${idx} / 0${total}</div>
      </div>
      <div class="proof-stage-v">
        <div class="glass-frame">
          <img src="${imgUri}" alt="TE2SR Proof" />
        </div>
      </div>
      <div class="caption-card-v">
        <div class="pill" style="background:${toneBg};border-color:${toneBorder};color:${toneText}">${escapeHtml(scene.badge)}</div>
        <h1>${escapeHtml(scene.title)}</h1>
        <div class="bullets">
          ${(scene.bullets || []).map((b) => `<div class="bullet">${renderCheckSvg()}<span>${escapeHtml(b)}</span></div>`).join('')}
        </div>
        <div class="footer-strip">
          <span>TE2SR.COM</span>
          <span>${escapeHtml(scene.footerNote || '12+ Testers · 14 Days')}</span>
        </div>
      </div>`
    : `
      <div class="header-h">
        ${inlineSvg}
        <div class="step-pill">0${idx} / 0${total}</div>
      </div>
      <div class="split-h">
        <div class="col-left">
          <div class="pill" style="background:${toneBg};border-color:${toneBorder};color:${toneText}">${escapeHtml(scene.badge)}</div>
          <h1>${escapeHtml(scene.title)}</h1>
          <p class="sub-h">${escapeHtml(scene.subtitle || '')}</p>
          <div class="bullets">
            ${(scene.bullets || []).map((b) => `<div class="bullet">${renderCheckSvg()}<span>${escapeHtml(b)}</span></div>`).join('')}
          </div>
          <div class="footer-strip" style="margin-top:auto;">
            <span>TE2SR.COM</span>
            <span>${escapeHtml(scene.footerNote || `From $${PRICE.playBasic.usd} Play · $${PRICE.iosGuide.usd} App Store`)}</span>
          </div>
        </div>
        <div class="col-right">
          <div class="glass-frame">
            <img src="${imgUri}" alt="TE2SR Proof" />
          </div>
        </div>
      </div>`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<style>
${FONT_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: ${w}px;
  height: ${h}px;
  overflow: hidden;
  background: ${darkBg};
  color: #FFFFFF;
  font-family: 'TE2SR-Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.canvas {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: ${layout === 'vertical' ? '92px 54px 235px' : '52px 76px 56px'};
}
.grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(59,127,240,0.055) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(59,127,240,0.055) 1px, transparent 1px);
  background-size: ${gridPx}px ${gridPx}px;
}
.header-v, .header-h {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 26px;
  border-radius: 20px;
  background: rgba(10, 20, 48, 0.72);
  border: 1px solid rgba(90, 146, 243, 0.25);
}
.step-pill {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #93C5FD;
  background: rgba(30, 107, 235, 0.22);
  border: 1px solid rgba(90, 146, 243, 0.35);
  padding: 8px 18px;
  border-radius: 999px;
}
.proof-stage-v {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 34px 0;
}
.glass-frame {
  width: 100%;
  height: 100%;
  max-height: ${layout === 'vertical' ? '830px' : '790px'};
  padding: 16px;
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.45), 0 0 60px rgba(30, 107, 235, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
}
.glass-frame img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 18px;
  object-fit: contain;
  display: block;
}
.caption-card-v {
  position: relative;
  z-index: 2;
  padding: 36px 38px;
  border-radius: 28px;
  background: rgba(9, 17, 42, 0.90);
  border: 1.5px solid rgba(90, 146, 243, 0.36);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}
.split-h {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  gap: 54px;
  margin-top: 38px;
  align-items: stretch;
}
.col-left {
  flex: 0 0 44%;
  display: flex;
  flex-direction: column;
  padding: 12px 0;
}
.col-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pill {
  display: inline-block;
  align-self: flex-start;
  font-size: ${layout === 'vertical' ? '22px' : '20px'};
  font-weight: 700;
  letter-spacing: 0.1em;
  padding: 9px 18px;
  border-radius: 12px;
  border: 1px solid transparent;
  margin-bottom: 18px;
}
h1 {
  font-size: ${layout === 'vertical' ? '44px' : '48px'};
  line-height: 1.18;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #FFFFFF;
  margin-bottom: 20px;
}
.sub-h {
  font-size: 26px;
  line-height: 1.45;
  color: #CBD5E1;
  margin-bottom: 26px;
}
.bullets {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 24px;
}
.bullet {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: ${layout === 'vertical' ? '27px' : '24px'};
  line-height: 1.35;
  color: #E2E8F0;
  font-weight: 500;
}
.footer-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 18px;
  border-top: 1px solid rgba(148, 163, 184, 0.22);
  font-size: ${layout === 'vertical' ? '22px' : '20px'};
  font-weight: 700;
  color: #93C5FD;
}
.endcard {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.endcard .pill { align-self: center; }
.end-title { font-size: ${layout === 'vertical' ? '52px' : '56px'}; max-width: ${layout === 'vertical' ? '920px' : '1280px'}; }
.end-sub { font-size: ${layout === 'vertical' ? '28px' : '26px'}; color: #CBD5E1; margin-bottom: 42px; max-width: 960px; line-height: 1.45; }
.tier-row { display: grid; gap: 20px; width: 100%; max-width: ${layout === 'vertical' ? '880px' : '1280px'}; margin-bottom: 44px; }
.tier-row.vertical { grid-template-columns: 1fr; }
.tier-row.horizontal { grid-template-columns: repeat(3, 1fr); }
.tier-card {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(90, 146, 243, 0.35);
  border-radius: 22px;
  padding: 24px 28px;
  display: flex;
  flex-direction: ${layout === 'vertical' ? 'row' : 'column'};
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.tier-k { font-size: 24px; color: #CBD5E1; font-weight: 600; }
.tier-v { font-size: 32px; color: #FFFFFF; font-weight: 800; }
.cta-btn {
  padding: 20px 44px;
  border-radius: 999px;
  background: linear-gradient(135deg, #3B7FF0 0%, #1E6BEB 100%);
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 0.06em;
  box-shadow: 0 18px 44px rgba(30, 107, 235, 0.42);
}
</style>
</head>
<body>
<div class="canvas">
  <div class="grid"></div>
  ${bodyHtml}
</div>
</body>
</html>`;
}

async function renderSceneVideoClip({ browser, workDir, spec, scene, idx, total }) {
  const stem = `${spec.slug}_s${idx}`;
  const pngPath = path.join(workDir, `${stem}.png`);
  const voiceM4a = path.join(workDir, `${stem}_voice.m4a`);
  const clipMp4 = path.join(workDir, `${stem}.mp4`);

  const dur = synthesizeVoice(scene.voiceover, spec.lang, voiceM4a);
  const html = buildSceneHtml({ w: spec.w, h: spec.h, layout: spec.layout, scene, idx, total, lang: spec.lang });

  const page = await browser.newPage({ viewport: { width: spec.w, height: spec.h }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.screenshot({ path: pngPath, type: 'png' });
  await page.close();

  const fps = 30;
  const frames = Math.round(dur * fps);
  // Pre-scale 2x cho zoompan không rung điểm ảnh + fade in/out êm mắt
  const zExpr = scene.isEndCard ? '1.0' : "min(zoom+0.0004,1.045)";
  const fadeOutSt = Math.max(0, dur - 0.25).toFixed(3);
  await runFfmpeg([
    '-y',
    '-loop', '1',
    '-i', pngPath,
    '-i', voiceM4a,
    '-vf', `scale=${spec.w * 2}:${spec.h * 2},zoompan=z='${zExpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${spec.w}x${spec.h}:fps=${fps},fade=t=in:st=0:d=0.22,fade=t=out:st=${fadeOutSt}:d=0.25`,
    '-t', dur.toFixed(3),
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    clipMp4,
  ]);

  return { clipMp4, dur };
}

async function buildVideo(browser, spec) {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), `te2sr-vid-${spec.slug}-`));
  const outMp4 = path.join(OUT, spec.file);

  try {
    console.log(`\n🎬 Đang kết xuất ${spec.file} (${spec.w}×${spec.h}, ${spec.lang.toUpperCase()})...`);
    const clips = [];
    let totalDur = 0;

    for (let i = 0; i < spec.scenes.length; i++) {
      const res = await renderSceneVideoClip({
        browser,
        workDir,
        spec,
        scene: spec.scenes[i],
        idx: i + 1,
        total: spec.scenes.length,
      });
      clips.push(res.clipMp4);
      totalDur += res.dur;
      console.log(`   · Scene ${i + 1}/${spec.scenes.length}: ${res.dur.toFixed(1)}s`);
    }

    const concatTxt = path.join(workDir, 'concat.txt');
    fs.writeFileSync(concatTxt, clips.map((p) => `file '${p}'`).join('\n'));
    const rawConcat = path.join(workDir, 'raw.mp4');
    await runFfmpeg(['-y', '-f', 'concat', '-safe', '0', '-i', concatTxt, '-c', 'copy', rawConcat]);

    // Tạo track ambient nhẹ dưới giọng đọc (lowpass pink noise mềm)
    const ambientM4a = path.join(workDir, 'ambient.m4a');
    const fadeSt = Math.max(0, totalDur - 1.2).toFixed(2);
    await runFfmpeg([
      '-y',
      '-f', 'lavfi',
      '-i', `anoisesrc=d=${totalDur.toFixed(2)}:c=pink:r=44100,lowpass=f=240,volume=0.045,afade=t=in:ss=0:d=0.8,afade=t=out:st=${fadeSt}:d=1.2`,
      '-c:a', 'aac',
      '-b:a', '128k',
      ambientM4a,
    ]);

    await runFfmpeg([
      '-y',
      '-i', rawConcat,
      '-i', ambientM4a,
      '-filter_complex', '[1:a]volume=0.22[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=1[aout]',
      '-map', '0:v',
      '-map', '[aout]',
      '-c:v', 'copy',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-movflags', '+faststart',
      outMp4,
    ]);

    const kb = Math.round(fs.statSync(outMp4).size / 1024);
    console.log(`   ✓ ${path.relative(ROOT, outMp4)} (${totalDur.toFixed(1)}s, ${kb} KB)`);
    return { ...spec, durationSec: Number(totalDur.toFixed(1)), sizeKb: kb };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

const VIDEOS = [
  {
    slug: 'proof-vi-9x16',
    file: 'te2sr-proof-showcase-9x16-vi.mp4',
    w: 1080,
    h: 1920,
    layout: 'vertical',
    lang: 'vi',
    platforms: 'TikTok (@te2sr), Facebook Reels (/te2srapp/), YouTube Shorts (@te2sr-app)',
    title: 'Vượt vòng 14 ngày Google Play bằng 100% máy thật — Kết quả thực tế tại TE2SR',
    caption: `Vượt 14 ngày Google Play Closed Testing bằng 100% thiết bị Android thật — không máy ảo, không bot farm.\n\n• 12+ tester người thật duy trì liên tục 14 ngày\n• Hỗ trợ nhật ký lỗi & trả lời Production Questionnaire\n• Play Closed Testing từ ${fmtVndShort(PRICE.playBasic.vnd)} ($${PRICE.playBasic.usd}) · App Store từ ${fmtVndShort(PRICE.iosGuide.vnd)} ($${PRICE.iosGuide.usd}) · Combo ${fmtVndShort(PRICE.combo.vnd)} ($${PRICE.combo.usd})\n\nXem chi tiết & đặt lịch tại https://te2sr.com\n#TE2SR #GooglePlay #ClosedTesting #AndroidDev #AppStore #IndieDev`,
    scenes: [
      {
        badge: 'THỰC TẾ GOOGLE PLAY',
        tone: 'brand',
        image: path.join(BLOG, '01-playconsole-du-3-dieu-kien.jpg'),
        title: 'Đủ 3 điều kiện xét duyệt Production sau 14 ngày',
        bullets: ['Publish bản Closed Testing hợp lệ', 'Đạt 12+ tester opt-in liên tục 14 ngày'],
        footerNote: 'Play Console thật · Không giả lập',
        voiceover: 'Nhiều lập trình viên bị từ chối quyền phát hành chỉ vì thiếu người test thật hoặc đứt quãng đồng hồ giữa chừng.',
      },
      {
        badge: 'THIẾT BỊ VẬT LÝ THẬT',
        tone: 'ok',
        image: path.join(BLOG, '06-google-play-7min-workout.jpg'),
        title: '100% người thật chạy trên máy Android thực tế',
        bullets: ['Cài đặt trên thiết bị vật lý thật (Samsung Galaxy...)', 'Tương tác đều đặn & ghi nhận phản hồi riêng'],
        footerNote: 'Vượt Play Integrity tự nhiên',
        voiceover: 'Tại TE2SR, ứng dụng được cài và mở tương tác liên tục mười bốn ngày trên thiết bị Android thật như Samsung Galaxy, hoàn toàn không dùng máy ảo.',
      },
      {
        badge: 'ĐÃ CẤP QUYỀN PHÁT HÀNH',
        tone: 'ok',
        image: path.join(BLOG, '02-playconsole-duoc-cap-quyen-phat-hanh.jpg'),
        title: 'Mở quyền Production & ra mắt công khai trên Store',
        bullets: ['Hỗ trợ điền bộ câu hỏi Production Questionnaire', 'Thanh toán 2 đợt (50% trước — 50% khi duyệt từ gói 590k)'],
        footerNote: 'Bảo hành hoàn tiền / chạy lại rõ ràng',
        voiceover: 'Đủ mười bốn ngày, bạn nhận nhật ký phản hồi thực tế để điền bộ câu hỏi Play Console và mở quyền phát hành công khai.',
      },
      {
        isEndCard: true,
        badge: 'BẢNG GIÁ MINH BẠCH 2026',
        tone: 'brand',
        title: 'Kiểm thử thật · Đưa app lên Store chuẩn chỉnh',
        subtitle: 'Hoạt động 100% trên thiết bị vật lý cho Google Play & App Store Connect.',
        voiceover: 'Kiểm thử Google Play chỉ từ ba trăm nghìn đồng, hỗ trợ App Store từ bảy trăm chín mươi nghìn đồng. Truy cập ngay TE2SR chấm com!',
      },
    ],
  },
  {
    slug: 'clock-trap-en-9x16',
    file: 'te2sr-clock-trap-9x16-en.mp4',
    w: 1080,
    h: 1920,
    layout: 'vertical',
    lang: 'en',
    platforms: 'YouTube Shorts (@te2sr-app), TikTok (@te2sr), Instagram Reels',
    title: 'Why Google Play 14-day closed testing stops — and how to clear all 3 checks',
    caption: `Uploading a build does NOT start the 14-day Google Play timer.\n\nGoogle counts 14 continuous days starting from the review date with 12+ opted-in testers on real Android hardware.\n\n• Closed Testing (12+ testers · 14 days): from $${PRICE.playBasic.usd}\n• App Store Publishing: from $${PRICE.iosGuide.usd}\n• Dual-Store Combo: $${PRICE.combo.usd}\n\nDetails: https://te2sr.com\n#AndroidDev #GooglePlay #ClosedTesting #IndieDev #AppStore #TE2SR`,
    scenes: [
      {
        badge: 'PLAY CONSOLE TRAP',
        tone: 'warn',
        image: path.join(BLOG, '01-playconsole-du-3-dieu-kien.jpg'),
        title: 'Why your 14-day timer stops before review',
        bullets: ['Upload date ≠ 14-day clock start', 'Starts only after review approval + 12 opt-ins'],
        footerNote: '12+ Opted-in Testers Required',
        voiceover: 'Uploading your closed testing build does not start the fourteen day Google Play timer.',
      },
      {
        badge: 'REAL ANDROID HARDWARE',
        tone: 'brand',
        image: path.join(BLOG, '06-google-play-7min-workout.jpg'),
        title: 'Keep 12+ real Android devices active daily',
        bullets: ['Drops below 12 freeze or reset progress', 'Emulator telemetry gets flagged immediately'],
        footerNote: '100% Physical Android Hardware',
        voiceover: 'Google tracks fourteen continuous days from the review date. Dropping even one tester below twelve stalls the clock, and emulator farms trigger Integrity flags.',
      },
      {
        badge: 'PRODUCTION APPROVED',
        tone: 'ok',
        image: path.join(BLOG, '03-phat-hanh-3-quoc-gia.jpg'),
        title: 'Structured QA logs for the 20-question review',
        bullets: ['Release notes + real bug fixes documented', 'Rollout live across target Store regions'],
        footerNote: 'Play Console & App Store Connect',
        voiceover: 'With physical Android devices and structured feedback logs, clearing the production questionnaire and multi-country release becomes straightforward.',
      },
      {
        isEndCard: true,
        badge: 'TESTING TO STORE RELEASE',
        tone: 'brand',
        title: 'Ship Android & iOS without store delays',
        subtitle: 'Real physical devices, milestone billing, and structured review answers.',
        voiceover: 'Google Play closed testing starts at fifteen dollars, App Store publishing at thirty-five. Book your cohort at TE2SR dot com.',
      },
    ],
  },
  {
    slug: 'explainer-en-16x9',
    file: 'te2sr-explainer-proof-16x9-en.mp4',
    w: 1920,
    h: 1080,
    layout: 'horizontal',
    lang: 'en',
    platforms: 'YouTube (@te2sr-app), X (@te2sr_com), Facebook (/te2srapp/), LinkedIn',
    title: 'How TE2SR Clears Google Play 14-Day Closed Testing & App Store Review',
    caption: `Ship Android and iOS apps without Play Console 12-tester delays or App Store guideline rejections.\n\n• Google Play Closed Testing (12+ physical devices · 14 days): from $${PRICE.playBasic.usd}\n• App Store Publishing & Review Support: from $${PRICE.iosGuide.usd}\n• Dual-Store Combo: $${PRICE.combo.usd}\n\nLearn more: https://te2sr.com`,
    scenes: [
      {
        badge: 'GOOGLE PLAY POLICY',
        tone: 'brand',
        image: path.join(BLOG, '01-playconsole-du-3-dieu-kien.jpg'),
        title: 'Clear all 3 Closed Testing gates',
        subtitle: 'For personal Google Play developer accounts created after Nov 2023.',
        bullets: [
          '12+ real accounts opted in for 14 continuous days',
          'Full Production Questionnaire guidance included',
          'Milestone warranty against tester drop-offs',
        ],
        voiceover: 'Ship Android and iOS apps without Play Store closed testing delays.',
      },
      {
        badge: 'PHYSICAL HARDWARE',
        tone: 'ok',
        image: path.join(BLOG, '06-google-play-7min-workout.jpg'),
        title: 'Real phones. Zero emulators.',
        subtitle: 'Installed and tested natively through Google Play early access.',
        bullets: [
          'Authentic hardware sensors and battery telemetry',
          'Actionable private tester feedback before launch',
          'Zero account risk from virtual bot farms',
        ],
        voiceover: 'Twelve plus real testers run daily sessions on physical Android devices like Samsung Galaxy for fourteen straight days with zero emulators.',
      },
      {
        badge: 'STORE RELEASE PROOF',
        tone: 'ok',
        image: path.join(BLOG, '05-app-hoc-lich-su-viet-nam.jpg'),
        title: 'Built for Play Console & App Store review',
        subtitle: 'From closed testing build iterations to public store rollout.',
        bullets: [
          'Live Play Console & multi-country release workflows',
          'TestFlight, Metadata & Guideline 4.0 / 2.1 iOS help',
          '50/50 split payment on eligible packages',
        ],
        voiceover: 'Clear the twenty-question production review and resolve App Store guideline hurdles with structured Q A logs.',
      },
      {
        isEndCard: true,
        badge: 'TE2SR — TESTING TO STORE RELEASE',
        tone: 'brand',
        title: 'Ready to launch on both Stores?',
        subtitle: 'Transparent pricing, real hardware testers, and responsive 1-on-1 developer support.',
        voiceover: 'Google Play closed testing starts at fifteen dollars. App Store publishing from thirty-five. Dual store combo ninety-nine. Visit TE2SR dot com.',
      },
    ],
  },
  {
    slug: 'real-case-apk-vi-9x16',
    file: 'te2sr-real-case-apk-crash-9x16-vi.mp4',
    w: 1080,
    h: 1920,
    layout: 'vertical',
    lang: 'vi',
    platforms: 'TikTok (@te2sr), Facebook Reels (/te2srapp/), YouTube Shorts (@te2sr-app)',
    title: 'Case thực tế: APK debug chạy mượt nhưng bản Closed Testing bị crash ngay khi mở — Lỗi từ đâu?',
    caption: `Câu hỏi hay gặp nhất từ anh em dev nhắn Zalo: "Bên mình test app thật hay chỉ bấm cho có?"\n\nTại TE2SR:\n• Test tay trên thiết bị Android thật + bàn giao báo cáo UI/UX chi tiết\n• Gặp ca APK debug chạy êm nhưng bản Play Store crash khi mở -> soi base.apk bằng apkanalyzer phát hiện R8 xóa nhầm constructor Room *_Impl và gửi rule ProGuard fix tận tay\n• Play Closed Testing từ ${fmtVndShort(PRICE.playBasic.vnd)} ($${PRICE.playBasic.usd}) · App Store từ ${fmtVndShort(PRICE.iosGuide.vnd)} ($${PRICE.iosGuide.usd}) · Combo ${fmtVndShort(PRICE.combo.vnd)} ($${PRICE.combo.usd})\n\nXem chi tiết tại https://te2sr.com\n#TE2SR #AndroidDev #GooglePlay #ClosedTesting #ProGuard #R8 #IndieDev`,
    scenes: [
      {
        badge: 'CÂU HỎI THẬT TỪ ZALO',
        tone: 'brand',
        image: path.join(BLOG, '06-google-play-7min-workout.jpg'),
        title: 'Test app thật hay chỉ cài để lấy số lượng?',
        bullets: ['Bàn giao báo cáo UI/UX chi tiết từng luồng', 'Kiểm tra trực tiếp trên máy Android thật + ADB'],
        footerNote: 'Kinh nghiệm hỗ trợ dev Việt 1-1',
        voiceover: 'Nhiều bạn nhắn Zalo hỏi: bên mình có test app thật không hay chỉ cài cho đủ số lượng? Tại TE2SR, bọn mình chạy luồng thật trên máy Android thật và gửi báo cáo lỗi rõ ràng.',
      },
      {
        badge: 'CA KỸ THUẬT THỰC TẾ',
        tone: 'warn',
        image: path.join(BLOG, '01-playconsole-du-3-dieu-kien.jpg'),
        title: 'APK debug chạy ngon nhưng tải từ Play lại crash!',
        bullets: ['Soi APK phát hiện R8 xóa constructor Room *_Impl', 'Gửi rule ProGuard -keep giúp bản Closed Testing chạy êm'],
        footerNote: 'Không bỏ mặc dev khi lỗi release build',
        voiceover: 'Có ca khách gặp tình huống APK debug chạy mượt nhưng tải bản Closed Testing trên Store lại văng ngay. Bọn mình soi APK phát hiện lỗi R8 nén mất hàm khởi tạo Room và gửi rule ProGuard fix kịp thời.',
      },
      {
        badge: 'LƯU Ý KHI BẮT ĐẦU TEST',
        tone: 'ok',
        image: path.join(BLOG, '04-playconsole-tong-quan.jpg'),
        title: '3 điểm dễ nhầm ngày đầu trên Play Console',
        bullets: ['Thống kê Play Console thường trễ tới 48 giờ', 'Phân biệt Internal Testing vs Closed Testing · Tài khoản Công ty được miễn'],
        footerNote: 'Cập nhật build mới giữa kỳ vẫn giữ nhịp 14 ngày',
        voiceover: 'Ngoài ra hai ngày đầu thống kê Play Console thường trễ tới bốn mươi tám giờ, nên đừng hoảng. Và hãy chọn đúng Closed Testing thay vì Internal Testing để được tính mười hai tester.',
      },
      {
        isEndCard: true,
        badge: 'CHIA 2 ĐỢT THANH TOÁN 50/50',
        tone: 'brand',
        title: 'Đồng hành từ lúc Closed Testing tới khi app live',
        subtitle: 'Hỗ trợ cả Google Play, App Store iOS & ASO ra mắt tự nhiên.',
        voiceover: 'Google Play chỉ từ ba trăm nghìn đồng, App Store từ bảy trăm chín mươi nghìn đồng. Nhắn Zalo hoặc truy cập ngay TE2SR chấm com!',
      },
    ],
  },
];

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox'],
  });

  const results = [];
  try {
    console.log('Đang kết xuất bộ video bằng chứng 3B (Playwright + FFmpeg + macOS Voice)...');
    for (const spec of VIDEOS) {
      results.push(await buildVideo(browser, spec));
    }
  } finally {
    await browser.close();
  }

  const catalogPath = path.join(OUT, 'CATALOG.md');
  const lines = [
    '# TE2SR — Kho Video Truyền Thông Chuẩn 3B',
    '',
    `> Cập nhật theo bảng giá live từ \`src/lib/pricing.ts\` (Play từ $${PRICE.playBasic.usd} / ${fmtVndShort(PRICE.playBasic.vnd)}, App Store từ $${PRICE.iosGuide.usd} / ${fmtVndShort(PRICE.iosGuide.vnd)}, Combo $${PRICE.combo.usd} / ${fmtVndShort(PRICE.combo.vnd)}).`,
    '',
  ];
  for (const r of results) {
    lines.push(`## ${r.file}`);
    lines.push(`- **Độ phân giải:** \`${r.w}×${r.h}\` · **Thời lượng:** \`${r.durationSec}s\` · **Dung lượng:** \`${r.sizeKb} KB\``);
    lines.push(`- **Kênh đề xuất:** ${r.platforms}`);
    lines.push(`- **Tiêu đề:** ${r.title}`);
    lines.push('');
    lines.push('```text');
    lines.push(r.caption);
    lines.push('```');
    lines.push('');
  }
  fs.writeFileSync(catalogPath, lines.join('\n'), 'utf8');
  console.log(`\n✓ Đã lưu danh mục: ${path.relative(ROOT, catalogPath)}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
