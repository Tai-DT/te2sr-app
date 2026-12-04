#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// TE2SR — Pipeline kết xuất video bằng Remotion (motion 30fps) + OpenMontage (Edge Neural TTS & Subtitles).
//
//   node scripts/brand/videos-openmontage.mjs
//
// Quy trình cho mỗi video:
//   1. Đọc bảng giá live từ src/lib/pricing.ts (Single Source of Truth)
//   2. Dùng OpenMontage (.venv/bin/python motage.render.tts) tạo audio Edge TTS & đo duration chuẩn
//   3. Bundle Remotion workspace (remotion/src/index.ts) 1 lần duy nhất
//   4. Render từng shot (9:16 hoặc 16:9) với số frame khớp 100% độ dài voiceover (không bị đứng hình cuối)
//   5. Ghi OpenMontage project.yaml -> chạy `motage render <id> --json` để ghép xfade + phụ đề + export MP4
//   6. Xuất toàn bộ thành phẩm vào assets-social/videos/ và cập nhật CATALOG.md
// ─────────────────────────────────────────────────────────────────────────────

import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ROOT = path.resolve(__dirname, '../..');
const REMOTION_DIR = path.join(ROOT, 'remotion');
const REMOTION_BIN = path.join(REMOTION_DIR, 'node_modules', '.bin', 'remotion');
const MOTAGE_DIR = path.resolve(ROOT, '..', 'motage-veo');
const MOTAGE_PY = path.join(MOTAGE_DIR, '.venv', 'bin', 'python');
const MOTAGE_BIN = path.join(MOTAGE_DIR, '.venv', 'bin', 'motage');
const OUT_DIR = path.join(ROOT, 'assets-social', 'videos');
const CHROME_PATH =
  process.env.CHROME_PATH ||
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

fs.mkdirSync(OUT_DIR, { recursive: true });

function readLivePricing() {
  const src = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'pricing.ts'), 'utf8');
  const pick = (key) => {
    const block = src.match(new RegExp(`${key}:\\s*\\{[\\s\\S]*?price:\\s*\\{([^}]*)\\}`));
    if (!block) throw new Error(`Missing tier block in src/lib/pricing.ts for key: ${key}`);
    const usdM = block[1].match(/USD:\s*([\d_]+)/);
    const vndM = block[1].match(/VND:\s*([\d_]+)/);
    if (!usdM || !vndM) throw new Error(`Malformed price block for key: ${key}`);
    return {
      usd: Number(usdM[1].replace(/_/g, '')),
      vnd: Number(vndM[1].replace(/_/g, '')),
    };
  };
  return {
    playBasic: pick('gp_basic'),
    playStandard: pick('gp_standard'),
    playFull: pick('gp_full'),
    iosGuide: pick('ios_guide'),
    iosFull: pick('ios_full'),
    combo: pick('combo'),
    comboPro: pick('combo_pro'),
    mktLaunch: pick('mkt_launch'),
    mktGrowth: pick('mkt_growth'),
    mktAds: pick('mkt_ads'),
  };
}

const PRICE = readLivePricing();
const fmtVndShort = (v) =>
  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}tr` : `${Math.round(v / 1000)}k`;

const fmtVndSpoken = (v) => {
  const millions = Math.floor(v / 1_000_000);
  const thousands = Math.round((v % 1_000_000) / 1000);
  if (millions > 0 && thousands === 0) return `${millions} triệu đồng`;
  if (millions > 0) return `${millions} triệu ${thousands} nghìn đồng`;
  return `${thousands} nghìn đồng`;
};

function probeMedia(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration:stream=width,height', '-of', 'json', filePath],
    { encoding: 'utf8' }
  );
  const data = JSON.parse(out);
  const vStream = (data.streams || []).find((s) => s.width && s.height) || {};
  return {
    duration: Number(parseFloat(data.format?.duration || '0').toFixed(1)),
    width: vStream.width || 0,
    height: vStream.height || 0,
  };
}

function measureTtsDurations(lang, texts, ttsCacheDir) {
  fs.mkdirSync(ttsCacheDir, { recursive: true });
  const pyScript = `
import hashlib, json, subprocess, sys, time
from pathlib import Path
from motage.ffutil import duration
from motage.render.tts import VOICES, speakable, synth

lang, out_dir, raw_texts = sys.argv[1], Path(sys.argv[2]), json.loads(sys.argv[3])
res = []
for idx, t in enumerate(raw_texts):
    dur = None
    for attempt in range(4):
        try:
            _, dur = synth(t, lang, out_dir)
            break
        except Exception as exc:
            sys.stderr.write(f"[tts retry {attempt+1}/4] {lang} #{idx}: {exc}\\n")
            time.sleep(1.5 * (attempt + 1))
    if dur is None:
        voice = VOICES[lang]
        clean = speakable(t)
        key = hashlib.sha1(f"{voice}|+0%|{clean}".encode()).hexdigest()[:16]
        out = out_dir / f"tts_{lang}_{key}.mp3"
        aiff = out.with_suffix(".aiff")
        mac_voice = "Linh" if lang == "vi" else "Samantha"
        subprocess.run(["say", "-v", mac_voice, "-o", str(aiff), clean], check=True)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(aiff), "-c:a", "libmp3lame", "-q:a", "2", str(out)], check=True)
        aiff.unlink(missing_ok=True)
        dur = duration(out)
    res.append(round(dur, 3))
    time.sleep(0.4)
print(json.dumps(res))
`;
  const stdout = execFileSync(
    MOTAGE_PY,
    ['-c', pyScript, lang, ttsCacheDir, JSON.stringify(texts)],
    { cwd: MOTAGE_DIR, env: { ...process.env, PYTHONPATH: path.join(MOTAGE_DIR, 'src') }, encoding: 'utf8' }
  );
  return JSON.parse(stdout.trim());
}

const VIDEO_SPECS = [
  {
    pid: 'te2sr-proof-showcase-9x16-vi',
    file: 'te2sr-proof-showcase-9x16-vi.mp4',
    variant: 'proof-vi',
    compId: 'Te2srShot9x16',
    aspect: '9:16',
    lang: 'vi',
    title: 'Vượt vòng 14 ngày Google Play bằng 100% máy thật — Kết quả thực tế tại TE2SR',
    channels: 'TikTok (@te2sr), Facebook Reels (/te2srapp/), YouTube Shorts (@te2sr-app)',
    caption: `Vượt 14 ngày Google Play Closed Testing bằng 100% thiết bị Android thật — không máy ảo, không bot farm.

• 12+ tester người thật duy trì liên tục 14 ngày
• Hỗ trợ nhật ký lỗi & trả lời Production Questionnaire
• Play Testing từ ${fmtVndShort(PRICE.playBasic.vnd)} ($${PRICE.playBasic.usd}) · App Store từ ${fmtVndShort(PRICE.iosGuide.vnd)} ($${PRICE.iosGuide.usd}) · Combo ${fmtVndShort(PRICE.combo.vnd)} ($${PRICE.combo.usd}) · Marketing từ ${fmtVndShort(PRICE.mktLaunch.vnd)} ($${PRICE.mktLaunch.usd})

Xem chi tiết & đặt lịch tại https://te2sr.com
#TE2SR #GooglePlay #ClosedTesting #AndroidDev #AppStore #IndieDev`,
    shots: [
      {
        id: 's01',
        vo: 'Nhiều lập trình viên bị từ chối quyền phát hành chỉ vì thiếu người test thật hoặc đứt quãng đồng hồ 14 ngày.',
        sub: 'Thiếu 1 tester thật là đồng hồ 14 ngày trên Play Console dừng ngay.',
      },
      {
        id: 's02',
        vo: 'Tại T E 2 S R, ứng dụng được cài và mở tương tác liên tục mười bốn ngày trên điện thoại Android thật, không dùng máy ảo.',
        sub: '15–20 thiết bị Android thật mở app mỗi ngày suốt 14 ngày liên tục.',
      },
      {
        id: 's03',
        vo: 'Đủ mười bốn ngày, bạn nhận nhật ký phản hồi thực tế để điền bộ câu hỏi Play Console và mở quyền phát hành.',
        sub: 'Nhận log lỗi kèm ảnh chụp & hỗ trợ trả lời Production Questionnaire.',
      },
      {
        id: 's04',
        vo: `Kiểm thử Google Play từ ${fmtVndSpoken(PRICE.playBasic.vnd)}, App Store từ ${fmtVndSpoken(PRICE.iosGuide.vnd)}, Combo 2 store chỉ ${fmtVndSpoken(PRICE.combo.vnd)}. Đặt lịch ngay tại te2sr chấm com.`,
        sub: `Play từ ${fmtVndShort(PRICE.playBasic.vnd)} · iOS từ ${fmtVndShort(PRICE.iosGuide.vnd)} · Combo ${fmtVndShort(PRICE.combo.vnd)} · TE2SR.COM`,
      },
    ],
  },
  {
    pid: 'te2sr-clock-trap-9x16-en',
    file: 'te2sr-clock-trap-9x16-en.mp4',
    variant: 'clock-en',
    compId: 'Te2srShot9x16',
    aspect: '9:16',
    lang: 'en',
    title: 'Why Google Play 14-day closed testing stops — and how to clear all 3 checks',
    channels: 'YouTube Shorts (@te2sr-app), TikTok (@te2sr), Instagram Reels',
    caption: `Uploading a build does NOT start the 14-day Google Play timer.

Google counts 14 continuous days with 12+ opted-in testers on real Android hardware.

• Closed Testing (12+ testers · 14 days): from $${PRICE.playBasic.usd}
• App Store Publishing: from $${PRICE.iosGuide.usd}
• Dual-Store Combo: from $${PRICE.combo.usd}
• App Marketing & ASO: from $${PRICE.mktLaunch.usd}

Details: https://te2sr.com
#AndroidDev #GooglePlay #ClosedTesting #IndieDev #AppStore #TE2SR`,
    shots: [
      {
        id: 's01',
        vo: 'Uploading your closed testing build does not start the fourteen day Google Play timer.',
        sub: 'Build upload is step zero — Google needs 12+ active testers first.',
      },
      {
        id: 's02',
        vo: 'Dropping below twelve opted-in testers stalls the clock, and emulator farms risk Play Integrity flags.',
        sub: 'Zero emulators. 15–20 real Android phones with 24h backup swap.',
      },
      {
        id: 's03',
        vo: 'We deliver structured feedback logs and help craft concise Production questionnaire answers to clear review.',
        sub: 'Custom Production answers + bug screenshots + iOS review guidance.',
      },
      {
        id: 's04',
        vo: `Google Play starts at ${PRICE.playBasic.usd} dollars, App Store from ${PRICE.iosGuide.usd}, Dual Store combo just ${PRICE.combo.usd}. Book at T E 2 S R dot com.`,
        sub: `Play from $${PRICE.playBasic.usd} · iOS from $${PRICE.iosGuide.usd} · Combo $${PRICE.combo.usd} · TE2SR.COM`,
      },
    ],
  },
  {
    pid: 'te2sr-explainer-proof-16x9-en',
    file: 'te2sr-explainer-proof-16x9-en.mp4',
    variant: 'explainer-en',
    compId: 'Te2srShot16x9',
    aspect: '16:9',
    lang: 'en',
    title: 'How TE2SR Clears Google Play 14-Day Closed Testing & App Store Review',
    channels: 'YouTube (@te2sr-app), X (@te2sr_com), Facebook (/te2srapp/), LinkedIn',
    caption: `Ship Android and iOS apps without Play Console 12-tester delays or App Store guideline rejections.

• Google Play Closed Testing (12+ physical devices · 14 days): from $${PRICE.playBasic.usd}
• App Store Publishing & Review Support: from $${PRICE.iosGuide.usd}
• Dual-Store Combo: from $${PRICE.combo.usd}
• Policy-Compliant App Marketing: from $${PRICE.mktLaunch.usd}

Learn more: https://te2sr.com`,
    shots: [
      {
        id: 's01',
        vo: 'Ship Android and iOS apps without Google Play closed testing delays or App Store review rejections.',
        sub: 'One team from 14-day Closed Testing to Dual-Store release & ASO.',
      },
      {
        id: 's02',
        vo: 'Fifteen to twenty real testers run daily sessions on physical Android phones for fourteen straight days.',
        sub: '15–20 physical Android devices · Pre-flight checks · Zero emulators.',
      },
      {
        id: 's03',
        vo: 'From App Store Connect certificates and rejection responses to compliant ASO and community launch.',
        sub: 'App Store Connect + Rejection rescue + ASO & compliant marketing.',
      },
      {
        id: 's04',
        vo: `Google Play starts at ${PRICE.playBasic.usd} dollars, App Store from ${PRICE.iosGuide.usd}, Dual Store combo ${PRICE.combo.usd}, and Marketing from ${PRICE.mktLaunch.usd}. Visit T E 2 S R dot com.`,
        sub: `Play $${PRICE.playBasic.usd}+ · iOS $${PRICE.iosGuide.usd}+ · Combo $${PRICE.combo.usd}+ · Marketing $${PRICE.mktLaunch.usd}+`,
      },
    ],
  },
  {
    pid: 'te2sr-app-marketing-9x16-vi',
    file: 'te2sr-app-marketing-9x16-vi.mp4',
    variant: 'marketing-vi',
    compId: 'Te2srShot9x16',
    aspect: '9:16',
    lang: 'vi',
    title: 'App Marketing & Tăng Trưởng Đúng Chính Sách Store — Giá Ra Mắt Từ 990k ($45)',
    channels: 'Facebook (/te2srapp/), TikTok (@te2sr), YouTube Shorts (@te2sr-app)',
    caption: `App đã lên Store nhưng chưa có người tải? TE2SR đồng bộ 3 gói Marketing & Tăng Trưởng 100% đúng chính sách Google Play & App Store:

• Launch ASO Kit (${fmtVndShort(PRICE.mktLaunch.vnd)} / $${PRICE.mktLaunch.usd}): 30+ từ khoá ASO, mô tả Việt–Anh, 6 screenshot Store & banner ra mắt
• Growth & Seeding (${fmtVndShort(PRICE.mktGrowth.vnd)} / $${PRICE.mktGrowth.usd}): ASO 4 ngôn ngữ, Video promo Remotion/OpenMontage, landing page & seeding cộng đồng thật
• Full Ads & Launch (${fmtVndShort(PRICE.mktAds.vnd)} / $${PRICE.mktAds.usd}): Cài đặt & tối ưu 14 ngày Google App Campaigns + Apple Search Ads

Không bot, không đánh giá 5 sao giả. Chia 2 đợt 50% + 50% tại https://te2sr.com/services/promotion`,
    shots: [
      {
        id: 's01',
        vo: 'App đã duyệt lên Store nhưng vẫn ít lượt tải? Thiếu tối ưu từ khoá và video giới thiệu chính là nút thắt lớn nhất.',
        sub: 'App vừa lên Store? Đừng để chìm vì thiếu ASO & video chuyển đổi.',
      },
      {
        id: 's02',
        vo: 'T E 2 S R tối ưu ba mươi từ khoá A S O, thiết kế sáu ảnh chụp màn hình và dựng video bằng Remotion kết hợp OpenMontage.',
        sub: '30+ từ khoá ASO · 6 Screenshot Store · Video Remotion/OpenMontage.',
      },
      {
        id: 's03',
        vo: 'Chúng tôi seeding tự nhiên trên Product Hunt, Reddit và cài đặt Google App Ads, Apple Search Ads tuyệt đối không dùng bot.',
        sub: 'Seeding cộng đồng thật & Google/Apple Ads · 0 bot, 0 review ảo.',
      },
      {
        id: 's04',
        vo: `Ưu đãi giai đoạn đầu từ ${fmtVndSpoken(PRICE.mktLaunch.vnd)}, gói Growth chỉ ${fmtVndSpoken(PRICE.mktGrowth.vnd)}, chia đôi năm mươi năm mươi. Đăng ký tại te2sr chấm com.`,
        sub: `Launch ${fmtVndShort(PRICE.mktLaunch.vnd)} ($${PRICE.mktLaunch.usd}) · Growth ${fmtVndShort(PRICE.mktGrowth.vnd)} ($${PRICE.mktGrowth.usd}) · Ads ${fmtVndShort(PRICE.mktAds.vnd)} ($${PRICE.mktAds.usd})`,
      },
    ],
  },
  {
    pid: 'te2sr-app-marketing-16x9-en',
    file: 'te2sr-app-marketing-16x9-en.mp4',
    variant: 'marketing-en',
    compId: 'Te2srShot16x9',
    aspect: '16:9',
    lang: 'en',
    title: 'Policy-Compliant App Marketing, ASO & Motion Launch Video — From $45',
    channels: 'YouTube (@te2sr-app), LinkedIn, X (@te2sr_com), Product Hunt assets',
    caption: `Shipped to Google Play and App Store — now grow real installs cleanly without risking policy bans.

• Launch ASO Kit ($${PRICE.mktLaunch.usd}): 30+ keyword research, top-5 audit, bilingual copy & 6 Store screenshots
• Growth & Community Seeding ($${PRICE.mktGrowth.usd}): 4-language ASO, 30–45s Remotion/OpenMontage video, landing page & real launch seeding
• Full Ads & Launch ($${PRICE.mktAds.usd}): Google App Campaigns & Apple Search Ads setup + 14-day optimization

50% + 50% milestone billing. Details: https://te2sr.com/services/promotion`,
    shots: [
      {
        id: 's01',
        vo: 'Your app is approved on the stores. Now turn store impressions into real organic installs cleanly.',
        sub: 'Live on Store — now scale real installs without policy risk.',
      },
      {
        id: 's02',
        vo: 'We research thirty plus A S O keywords, craft six high-converting screenshots, and produce Remotion motion launch videos.',
        sub: '30+ ASO keywords · 6 screenshots · Remotion/OpenMontage launch video.',
      },
      {
        id: 's03',
        vo: 'Launch across Product Hunt and Reddit, or add Google App Campaigns and Apple Search Ads with zero fake reviews.',
        sub: 'Organic community seeding + Google/Apple Ads tracking · Zero bots.',
      },
      {
        id: 's04',
        vo: `Early-stage App Marketing starts at ${PRICE.mktLaunch.usd} dollars, Growth at ${PRICE.mktGrowth.usd}, and Full Ads at ${PRICE.mktAds.usd}. Visit T E 2 S R dot com.`,
        sub: `Launch $${PRICE.mktLaunch.usd} · Growth $${PRICE.mktGrowth.usd} · Full Ads $${PRICE.mktAds.usd} · TE2SR.COM`,
      },
    ],
  },
  {
    pid: 'te2sr-real-case-apk-crash-9x16-vi',
    file: 'te2sr-real-case-apk-crash-9x16-vi.mp4',
    variant: 'zalo-case-vi',
    compId: 'Te2srShot9x16',
    aspect: '9:16',
    lang: 'vi',
    title: 'Case thực tế từ Zalo: APK debug chạy mượt nhưng bản Play Store crash khi mở — Lỗi từ đâu?',
    channels: 'TikTok (@te2sr), Facebook Reels (/te2srapp/), YouTube Shorts (@te2sr-app)',
    caption: `Câu hỏi hay gặp nhất từ anh em dev nhắn Zalo: "Bên mình test app thật hay chỉ bấm cho có?"

Tại TE2SR:
• Test tay trên thiết bị Android thật + bàn giao báo cáo UI/UX chi tiết từng luồng
• Gặp ca APK debug chạy êm nhưng bản Closed Testing tải từ Play Store bị crash ngay khi mở -> soi base.apk bằng apkanalyzer phát hiện R8 xóa constructor Room *_Impl và gửi rule ProGuard fix kịp thời
• Play Testing từ ${fmtVndShort(PRICE.playBasic.vnd)} ($${PRICE.playBasic.usd}) · App Store từ ${fmtVndShort(PRICE.iosGuide.vnd)} ($${PRICE.iosGuide.usd}) · Combo ${fmtVndShort(PRICE.combo.vnd)} ($${PRICE.combo.usd})

Chi tiết tại https://te2sr.com
#TE2SR #AndroidDev #GooglePlay #ClosedTesting #ProGuard #R8 #IndieDev`,
    shots: [
      {
        id: 's01',
        vo: 'Nhiều anh em nhắn Zalo hỏi: T E 2 S R test app thật hay chỉ cài cho đủ số lượng? Tại đây, tester chạy luồng thật trên máy thật và gửi file báo cáo lỗi chi tiết.',
        sub: 'Test tay trên Android thật & bàn giao báo cáo UI/UX chi tiết.',
      },
      {
        id: 's02',
        vo: 'Có ca khách gặp lỗi APK debug chạy êm nhưng bản Closed Testing trên Store lại văng ngay. Đội ngũ soi APK phát hiện lỗi R8 nén mất hàm khởi tạo Room và gửi rule ProGuard fix kịp thời.',
        sub: 'Soi base.apk bằng apkanalyzer · gửi rule ProGuard -keep xử lý crash R8.',
      },
      {
        id: 's03',
        vo: 'Ngoài ra thống kê Play Console hai ngày đầu thường trễ bốn mươi tám giờ, nên đừng hoảng. Hãy phân biệt Closed Testing với Internal Testing, và nhớ tài khoản Công ty được miễn quy tắc này.',
        sub: 'Thống kê trễ 48h · phân biệt Closed vs Internal Testing · Org account được miễn.',
      },
      {
        id: 's04',
        vo: `Google Play chỉ từ ${fmtVndSpoken(PRICE.playBasic.vnd)}, App Store từ ${fmtVndSpoken(PRICE.iosGuide.vnd)}, hỗ trợ chia hai đợt. Nhắn Zalo hoặc đặt lịch ngay tại te2sr chấm com.`,
        sub: `Play từ ${fmtVndShort(PRICE.playBasic.vnd)} · iOS từ ${fmtVndShort(PRICE.iosGuide.vnd)} · Combo ${fmtVndShort(PRICE.combo.vnd)} · TE2SR.COM`,
      },
    ],
  },
];

function bundleRemotion(bundleDir) {
  console.log('📦 Bundling Remotion workspace once...');
  execFileSync(
    REMOTION_BIN,
    ['bundle', 'src/index.ts', '--out-dir', bundleDir],
    { cwd: REMOTION_DIR, stdio: 'inherit' }
  );
}

function renderRemotionShot(bundleDir, compId, propsObj, outFile) {
  const propsJson = JSON.stringify(propsObj);
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      execFileSync(
        REMOTION_BIN,
        [
          'render',
          bundleDir,
          compId,
          outFile,
          `--props=${propsJson}`,
          `--browser-executable=${CHROME_PATH}`,
          '--concurrency=2',
          '--codec=h264',
          '--log=error',
        ],
        { cwd: REMOTION_DIR, stdio: 'inherit' }
      );
      return;
    } catch (err) {
      lastErr = err;
      console.warn(`   ⚠ Remotion retry ${attempt}/3 for ${path.basename(outFile)}: ${err.message}`);
    }
  }
  throw lastErr;
}

function main() {
  const tmpWork = fs.mkdtempSync(path.join(os.tmpdir(), 'te2sr-remotion-bundle-'));
  const bundleDir = path.join(tmpWork, 'bundle');

  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const skipArg = process.argv.find((a) => a.startsWith('--skip='));
  const onlySet = onlyArg ? new Set(onlyArg.slice(7).split(',').filter(Boolean)) : null;
  const skipSet = skipArg ? new Set(skipArg.slice(7).split(',').filter(Boolean)) : new Set();

  try {
    bundleRemotion(bundleDir);
    const results = [];

    for (const spec of VIDEO_SPECS) {
      const finalDest = path.join(OUT_DIR, spec.file);
      if ((onlySet && !onlySet.has(spec.pid)) || skipSet.has(spec.pid)) {
        if (fs.existsSync(finalDest)) {
          const meta = probeMedia(finalDest);
          const sizeKb = Math.round(fs.statSync(finalDest).size / 1024);
          console.log(`\n⏭ Skipping [${spec.pid}], keeping existing ${spec.file} (${meta.width}×${meta.height}, ${meta.duration}s)`);
          results.push({ ...spec, ...meta, sizeKb });
        } else {
          console.log(`\n⏭ Skipping [${spec.pid}]`);
        }
        continue;
      }
      console.log(`\n🎬 Rendering [${spec.pid}] (${spec.aspect}, ${spec.lang.toUpperCase()}) via Remotion + OpenMontage...`);
      const projDir = path.join(MOTAGE_DIR, 'projects', spec.pid);
      fs.rmSync(projDir, { recursive: true, force: true });
      fs.mkdirSync(path.join(projDir, 'shots'), { recursive: true });
      fs.mkdirSync(path.join(projDir, 'out'), { recursive: true });
      fs.mkdirSync(path.join(projDir, 'tmp', 'tts'), { recursive: true });

      const voTexts = spec.shots.map((s) => s.vo);
      const durations = measureTtsDurations(spec.lang, voTexts, path.join(projDir, 'tmp', 'tts'));

      const shotModels = [];
      for (let i = 0; i < spec.shots.length; i++) {
        const s = spec.shots[i];
        const voDur = durations[i];
        // Match OpenMontage LEAD(0.4) + voDur + TAIL(0.5) + crossfade slack cleanly
        const targetSec = Number(Math.max(4.5, voDur + 1.15).toFixed(2));
        const durationFrames = Math.ceil(targetSec * 30);
        const clipRel = `shots/${s.id}.mp4`;
        const clipAbs = path.join(projDir, clipRel);

        console.log(`   · Remotion shot ${i + 1}/4 (${voDur.toFixed(2)}s VO -> ${targetSec}s / ${durationFrames}f)...`);
        renderRemotionShot(
          bundleDir,
          spec.compId,
          {
            variant: spec.variant,
            sceneIndex: i,
            totalScenes: spec.shots.length,
            durationFrames,
            pricing: PRICE,
          },
          clipAbs
        );

        shotModels.push({
          id: s.id,
          prompt: `Remotion animated motion scene ${i + 1} for ${spec.variant}`,
          mode: 'text',
          refs: [],
          duration: targetSec,
          voiceover: { [spec.lang]: s.vo },
          subtitle: { [spec.lang]: s.sub },
          overlay: null,
          chain_from: null,
          state: 'selected',
          takes: [{ file: clipRel, flow_clip_id: null, score: 10, notes: 'Rendered by Remotion 4.0' }],
          selected: 0,
          attempts: 1,
          pending_clip_ids: [],
        });
      }

      const projectYamlObj = {
        id: spec.pid,
        template: 'product_ad',
        title: spec.title,
        aspect: spec.aspect,
        export_ratios: [],
        language: { voice: [spec.lang], subtitles: [spec.lang], furigana: false },
        credit_budget: 0,
        credits_used: 0,
        models: { draft: 'remotion-4', final: 'remotion-4' },
        takes_per_shot: 1,
        music: null,
        brand: false,
        caption_style: 'social',
        flow_project_url: null,
        characters: [],
        shots: shotModels,
      };
      // YAML 1.2 parses JSON cleanly
      fs.writeFileSync(path.join(projDir, 'project.yaml'), JSON.stringify(projectYamlObj, null, 2));

      console.log(`   · OpenMontage composing + Edge TTS + burnt captions -> ${spec.file}`);
      const renderOut = execFileSync(
        MOTAGE_BIN,
        ['render', spec.pid, '--json'],
        { cwd: MOTAGE_DIR, encoding: 'utf8' }
      );
      const parsed = JSON.parse(renderOut.trim());
      if (!parsed.ok || !parsed.outputs?.length) {
        throw new Error(`OpenMontage render failed for ${spec.pid}: ${renderOut}`);
      }
      const producedPath = path.resolve(MOTAGE_DIR, parsed.outputs[0]);
      fs.copyFileSync(producedPath, finalDest);

      const meta = probeMedia(finalDest);
      const sizeKb = Math.round(fs.statSync(finalDest).size / 1024);
      console.log(`   ✅ ${spec.file} (${meta.width}×${meta.height}, ${meta.duration}s, ${sizeKb} KB)`);
      results.push({ ...spec, ...meta, sizeKb });
    }

    const catalogLines = [
      '# TE2SR — Kho Video Truyền Thông Chuẩn 3B (Remotion + OpenMontage)',
      '',
      `> Kết xuất bằng Remotion 4.0 (kinetic motion graphics 30fps) + OpenMontage (Edge Neural TTS & phụ đề đồng bộ) theo bảng giá giai đoạn đầu live từ \`src/lib/pricing.ts\` (Play từ $${PRICE.playBasic.usd} / ${fmtVndShort(PRICE.playBasic.vnd)}, iOS từ $${PRICE.iosGuide.usd} / ${fmtVndShort(PRICE.iosGuide.vnd)}, Combo $${PRICE.combo.usd} / ${fmtVndShort(PRICE.combo.vnd)}, Marketing từ $${PRICE.mktLaunch.usd} / ${fmtVndShort(PRICE.mktLaunch.vnd)}).`,
      '',
    ];
    for (const r of results) {
      catalogLines.push(`## ${r.file}`);
      catalogLines.push(`- **Độ phân giải:** \`${r.width}×${r.height}\` · **Thời lượng:** \`${r.duration}s\` · **Dung lượng:** \`${r.sizeKb} KB\``);
      catalogLines.push(`- **Kênh đề xuất:** ${r.channels}`);
      catalogLines.push(`- **Tiêu đề:** ${r.title}`);
      catalogLines.push('');
      catalogLines.push('```text');
      catalogLines.push(r.caption);
      catalogLines.push('```');
      catalogLines.push('');
    }
    fs.writeFileSync(path.join(OUT_DIR, 'CATALOG.md'), catalogLines.join('\n'));
    console.log(`\n🎉 Hoàn tất ${results.length} video + CATALOG.md tại assets-social/videos/`);
  } finally {
    fs.rmSync(tmpWork, { recursive: true, force: true });
  }
}

main();
