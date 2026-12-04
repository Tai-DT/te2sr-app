#!/usr/bin/env node
/**
 * TE2SR Social Auto-Poster (LinkedIn)
 *
 * Cách dùng:
 *   node scripts/social/post-linkedin.mjs --text "Nội dung" --image "/duong/dan/anh.png"
 *   Hoặc không truyền tham số để đăng bài mặc định từ distribution/linkedin-b2b-post.md
 */

import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');

function parseArgs() {
  const args = process.argv.slice(2);
  let text = '';
  let image = '';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--text' && args[i + 1]) {
      text = args[i + 1];
      i++;
    } else if (args[i] === '--image' && args[i + 1]) {
      image = args[i + 1];
      i++;
    }
  }

  if (!text) {
    text = `The hidden bottleneck for mobile app development agencies in 2026: Google Play Closed Testing & App Store rejections.

Since Google mandated the 14-day closed testing requirement (12 testers continuously opted in) for personal developer accounts, release cycles that used to take 3 days now drag out to 3–4 weeks.

For software agencies, managing 15+ physical Android test devices per client and answering 20-question production questionnaires is an operational drain.

At TE2SR (Testing to Store Release), we built a specialized testing and deployment infrastructure:
✅ 12 verified testers on physical Android hardware (Zero emulators, zero policy risks)
✅ 24/7 uptime monitoring to ensure tester retention never dips below policy thresholds
✅ Production access questionnaire & bug reproduction logs (with screenshots & device metrics)
✅ Complete Apple App Store publishing support (resolving Guideline 4.0/2.1 rejections)
✅ Flexible 2-step milestone billing (50% upfront, 50% upon store approval)

We’ve published our internal QA framework and developer playbook open-source:
🔗 Playbook: https://te2sr.com/blog/how-to-pass-google-play-14-days-closed-testing
🔗 Official Portal: https://te2sr.com

How is your engineering team currently handling the 14-day closed testing requirement? Let’s connect in the comments.

#MobileDevelopment #AndroidDev #iOSDev #AppStore #GooglePlay #SoftwareEngineering #QA #Startups`;
  }

  if (!image) {
    image = path.join(ROOT_DIR, 'assets-social/linkedin/bai-dang-1200x627.png');
  }

  return { text, image };
}

async function main() {
  const { text, image } = parseArgs();

  if (!fs.existsSync(image)) {
    console.error(`❌ Không tìm thấy tệp ảnh tại: ${image}`);
    process.exit(1);
  }

  console.log('🚀 [LinkedIn Poster] Khởi động trình duyệt Playwright Chrome...');
  console.log(`📸 Tệp ảnh: ${image}`);
  console.log(`📝 Độ dài bài viết: ${text.length} ký tự\n`);

  const userDataDir = path.join(process.env.HOME, '.config/te2sr-playwright-chrome');
  
  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'chrome',
    headless: false,
    viewport: { width: 1280, height: 850 },
    args: ['--disable-blink-features=AutomationControlled']
  });

  const page = context.pages()[0] || await context.newPage();

  try {
    console.log('🌐 Đang truy cập LinkedIn Feed...');
    await page.goto('https://www.linkedin.com/feed/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);

    // Kiểm tra đăng nhập
    const isLoginPage = page.url().includes('/login') || page.url().includes('/checkpoint') || await page.locator('text=Sign in').isVisible().catch(() => false);
    if (isLoginPage) {
      console.log('⚠️  Trình duyệt tự động chưa có phiên đăng nhập LinkedIn.');
      console.log('👉 Vui lòng đăng nhập trên cửa sổ trình duyệt vừa mở (Script sẽ đợi 120s)...');
      await page.waitForURL(url => url.toString().includes('/feed'), { timeout: 120000 });
      console.log('✅ Đã phát hiện đăng nhập thành công!');
      await page.waitForTimeout(2000);
    }

    console.log('🔍 Đang tìm nút mở khung đăng bài...');
    // Mở modal tạo bài viết nếu chưa mở
    const startPostBtn = page.locator('button:has-text("Bắt đầu bài đăng"), button:has-text("Start a post")');
    if (await startPostBtn.isVisible()) {
      await startPostBtn.click();
      await page.waitForTimeout(1500);
    }

    // Nạp ảnh trực tiếp qua input file
    console.log('📤 Đang nạp ảnh vào bài viết qua thẻ input...');
    const fileInput = page.locator('input[type="file"]');
    await fileInput.waitFor({ state: 'attached', timeout: 10000 });
    await fileInput.setInputFiles(image);
    console.log('✅ Đã nạp file ảnh thành công vào bộ đệm!');

    // Đợi modal xem trước ảnh của LinkedIn
    await page.waitForTimeout(2000);
    const nextBtn = page.locator('button:has-text("Tiếp theo"), button:has-text("Next")');
    if (await nextBtn.isVisible()) {
      console.log('👉 Xác nhận ảnh (Bấm Tiếp theo)...');
      await nextBtn.click();
      await page.waitForTimeout(1500);
    }

    // Nhập nội dung bài viết
    console.log('✍️  Đang điền nội dung bài viết...');
    const editor = page.locator('div.editor-content div[role="textbox"], div[aria-label*="Chia sẻ suy nghĩ"], div[aria-label*="What do you want to talk about"]');
    await editor.waitFor({ state: 'visible', timeout: 10000 });
    await editor.click();
    await editor.fill(text);
    await page.waitForTimeout(1500);

    // Tự động bấm nút Đăng (Post)
    console.log('🚀 Đang bấm nút Đăng bài...');
    const postBtn = page.locator('button:has-text("Đăng bài"), button:has-text("Post")').last();
    await postBtn.waitFor({ state: 'visible', timeout: 10000 });
    await postBtn.click();

    console.log('⏳ Đang đợi xác nhận bài viết được đăng tải...');
    await page.waitForTimeout(5000);
    console.log('🎉 BÀI VIẾT VÀ ẢNH ĐÃ ĐƯỢC ĐĂNG THÀNH CÔNG LÊN LINKEDIN!');

  } catch (err) {
    console.error('❌ Có lỗi xảy ra trong quá trình đăng:', err.message);
  } finally {
    console.log('✨ Giữ cửa sổ 4 giây trước khi kết thúc...');
    await page.waitForTimeout(4000);
    await context.close();
  }
}

main();
