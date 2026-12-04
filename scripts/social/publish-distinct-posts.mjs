import { chromium } from 'playwright-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../../');

async function runCampaign() {
  console.log('🚀 Kết nối tới Chrome đang chạy phiên làm việc chính (port 9222)...');
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const context = browser.contexts()[0];
  const pages = context.pages();

  // =========================================================================
  // 1. ĐĂNG BÀI 2 LÊN LINKEDIN (B2B Solution cho Mobile Agency)
  // =========================================================================
  console.log('\n💼 [1/2] Đang xử lý đăng bài lên LinkedIn Feed...');
  try {
    let linkedinPage = pages.find(p => p.url().includes('linkedin.com/feed'));
    if (!linkedinPage) {
      linkedinPage = await context.newPage();
      await linkedinPage.goto('https://www.linkedin.com/feed/', { waitUntil: 'domcontentloaded' });
    }
    await linkedinPage.bringToFront();
    await linkedinPage.waitForTimeout(2000);

    const liText = `The hidden operational bottleneck for mobile app agencies in 2026: Google Play’s mandatory 14-day closed testing rule.

For client projects on newly registered personal developer accounts, teams can no longer build and ship in 3 days. Google now strictly mandates:
• 12+ real testers continuously opted in for 14 straight days.
• Play Integrity API verification on real hardware telemetry.
• A comprehensive 20-question production readiness questionnaire.

Having senior developers spend hours begging friends to test apps or managing test phones is an expensive waste of agency resources.

At TE2SR (https://te2sr.com), we provide turn-key publishing assurance:
1. Continuous 14-day engagement on 100% physical devices.
2. Structured feedback logs & support for the Production Questionnaire.
3. 2-Step Milestone Payments: 50% deposit, 50% only when the app is approved into Production.
4. 100% money-back guarantee.

Let your engineering team focus on shipping features, while TE2SR clears the compliance hurdles.

Connect with us: https://te2sr.com

#MobileAppDevelopment #GooglePlayTesting #AppPublishing #AgencySolutions #TechLeadership`;

    const liImage = path.join(ROOT, 'assets-social/linkedin/bai-dang-1200x627.png');

    // Mở modal tạo bài
    const startPostBtn = linkedinPage.locator('button:has-text("Bắt đầu bài đăng"), button:has-text("Start a post")').first();
    if (await startPostBtn.isVisible()) {
      await startPostBtn.click();
      await linkedinPage.waitForTimeout(1500);
    }

    // Nạp ảnh qua input
    const fileInput = linkedinPage.locator('input[type="file"]').first();
    if (await fileInput.count() > 0) {
      await fileInput.setInputFiles(liImage);
      console.log('  ✅ Đã nạp ảnh banner B2B vào LinkedIn!');
      await linkedinPage.waitForTimeout(2000);
      const nextBtn = linkedinPage.locator('button:has-text("Tiếp theo"), button:has-text("Next")').first();
      if (await nextBtn.isVisible()) {
        await nextBtn.click();
        await linkedinPage.waitForTimeout(1500);
      }
    }

    // Nhập text
    const editor = linkedinPage.locator('div.editor-content div[role="textbox"], div[aria-label*="Chia sẻ suy nghĩ"], div[aria-label*="What do you want to talk about"]').first();
    if (await editor.isVisible()) {
      await editor.click();
      await editor.fill(liText);
      await linkedinPage.waitForTimeout(1500);
      console.log('  ✅ Đã điền xong nội dung LinkedIn!');

      const postBtn = linkedinPage.locator('button:has-text("Đăng bài"), button:has-text("Post")').last();
      if (await postBtn.isEnabled()) {
        await postBtn.click();
        console.log('  🎉 ĐÃ ĐĂNG BÀI THÀNH CÔNG LÊN LINKEDIN!');
        await linkedinPage.waitForTimeout(3000);
      }
    }
  } catch (err) {
    console.error('  ❌ Lỗi khi đăng LinkedIn:', err.message);
  }

  // =========================================================================
  // 2. ĐĂNG BÀI 4 LÊN REDDIT r/AndroidClosedTesting (Case study 20 câu hỏi)
  // =========================================================================
  console.log('\n🤖 [2/2] Đang xử lý đăng bài lên Reddit r/AndroidClosedTesting...');
  try {
    let redditPage = pages.find(p => p.url().includes('reddit.com/r/AndroidClosedTesting'));
    if (!redditPage) {
      redditPage = await context.newPage();
    }
    await redditPage.goto('https://www.reddit.com/r/AndroidClosedTesting/submit', { waitUntil: 'domcontentloaded' });
    await redditPage.bringToFront();
    await redditPage.waitForTimeout(2500);

    const redditTitle = 'Finally unlocked Production Access on Google Play! 3 critical things we learned from the 20-question questionnaire';
    const redditImage = path.join(ROOT, 'assets-social/bang-chung/duoc-cap-quyen-vuong.png');

    // Chuyển tab Images
    const imgTab = redditPage.locator('button:has-text("Images"), button[role="tab"]:has-text("Images")').first();
    if (await imgTab.isVisible()) {
      await imgTab.click();
      await redditPage.waitForTimeout(1000);
    }

    // Nạp ảnh
    const rFileInput = redditPage.locator('input[type="file"]').first();
    if (await rFileInput.count() > 0) {
      await rFileInput.setInputFiles(redditImage);
      console.log('  ✅ Đã nạp ảnh chứng nhận Granted Access lên Reddit!');
      await redditPage.waitForTimeout(2500);
    }

    // Nhập tiêu đề
    const titleBox = redditPage.locator('textarea[placeholder*="Title"], input[placeholder*="Title"]').first();
    if (await titleBox.isVisible()) {
      await titleBox.fill(redditTitle);
      await redditPage.waitForTimeout(1000);
      console.log('  ✅ Đã nhập tiêu đề Reddit!');

      const rPostBtn = redditPage.locator('button:has-text("Post"), button[type="submit"]:has-text("Post")').first();
      if (await rPostBtn.isEnabled()) {
        await rPostBtn.click();
        console.log('  🎉 ĐÃ ĐĂNG BÀI THÀNH CÔNG LÊN r/AndroidClosedTesting!');
        await redditPage.waitForTimeout(4000);
      }
    }
  } catch (err) {
    console.error('  ❌ Lỗi khi đăng Reddit:', err.message);
  }

  console.log('\n✨ Hoàn thành quy trình xuất bản các bài viết độc bản!');
  process.exit(0);
}

runCampaign().catch(e => {
  console.error(e);
  process.exit(1);
});
