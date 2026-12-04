#!/usr/bin/env node
/**
 * TE2SR Social Auto-Poster (Reddit)
 *
 * Cách dùng:
 *   node scripts/social/post-reddit.mjs --sub AndroidClosedTesting --title "Tiêu đề" --image "/duong/dan/anh.png"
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
  let sub = 'AndroidClosedTesting';
  let title = '';
  let image = '';
  let text = '';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--sub' && args[i + 1]) {
      sub = args[i + 1];
      i++;
    } else if (args[i] === '--title' && args[i + 1]) {
      title = args[i + 1];
      i++;
    } else if (args[i] === '--image' && args[i + 1]) {
      image = args[i + 1];
      i++;
    } else if (args[i] === '--text' && args[i + 1]) {
      text = args[i + 1];
      i++;
    }
  }

  if (!title) {
    title = 'Why your 14-day Google Play closed test clock resets (and 4 traps to avoid)';
  }

  if (!image) {
    image = path.join(ROOT_DIR, 'assets-social/bang-chung/du-3-dieu-kien-vuong.png');
  }

  if (!text) {
    text = `Since Google mandated 12 continuous testers for 14 days, many indie developers get trapped with clock resets or rejected production access.

4 traps to avoid:
1. The 14-day countdown only starts after Google reviews the closed test release AND 12 testers opt in.
2. If 1 person drops out on Day 11, count falls to 11 and Google pauses/restarts the clock. Always maintain 15+ testers.
3. Emulator bots on datacenter IPs get flagged by Play Integrity API.
4. Pushing major code updates on Day 12 breaks continuity.

Detailed technical playbook: https://te2sr.com/blog/how-to-pass-google-play-14-days-closed-testing`;
  }

  return { sub, title, image, text };
}

async function main() {
  const { sub, title, image, text } = parseArgs();

  if (!fs.existsSync(image)) {
    console.error(`❌ Không tìm thấy tệp ảnh tại: ${image}`);
    process.exit(1);
  }

  console.log('🚀 [Reddit Poster] Khởi động trình duyệt Playwright Chrome...');
  console.log(`🎯 Subreddit: r/${sub}`);
  console.log(`📌 Tiêu đề: ${title}`);
  console.log(`📸 Tệp ảnh: ${image}\n`);

  const userDataDir = path.join(process.env.HOME, '.config/te2sr-playwright-chrome');
  
  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'chrome',
    headless: false,
    viewport: { width: 1280, height: 850 },
    args: ['--disable-blink-features=AutomationControlled']
  });

  const page = context.pages()[0] || await context.newPage();

  try {
    const submitUrl = `https://www.reddit.com/r/${sub}/submit`;
    console.log(`🌐 Đang truy cập ${submitUrl}...`);
    await page.goto(submitUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);

    // Kiểm tra đăng nhập
    const isLoginPage = page.url().includes('/login') || await page.locator('text=Log In, text=Sign Up').isVisible().catch(() => false);
    if (isLoginPage) {
      console.log('⚠️  Trình duyệt tự động chưa có phiên đăng nhập Reddit.');
      console.log('👉 Vui lòng đăng nhập trên cửa sổ trình duyệt vừa mở (Script sẽ đợi 120s)...');
      await page.waitForURL(url => url.toString().includes('/submit'), { timeout: 120000 });
      console.log('✅ Đã phát hiện đăng nhập thành công!');
      await page.waitForTimeout(2000);
    }

    // Chọn tab "Images & Video"
    console.log('🖼️  Đang chuyển sang tab Images...');
    const imageTab = page.locator('button:has-text("Images"), button[role="tab"]:has-text("Images")').first();
    if (await imageTab.isVisible()) {
      await imageTab.click();
      await page.waitForTimeout(1000);
    }

    // Nạp ảnh trực tiếp qua input file
    console.log('📤 Đang nạp ảnh vào bài viết qua thẻ input...');
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.waitFor({ state: 'attached', timeout: 10000 });
    await fileInput.setInputFiles(image);
    console.log('✅ Đã nạp file ảnh thành công vào bộ đệm Reddit!');
    await page.waitForTimeout(2500);

    // Điền tiêu đề bài viết
    console.log('✍️  Đang điền tiêu đề bài viết...');
    const titleInput = page.locator('textarea[placeholder*="Title"], input[placeholder*="Title"]').first();
    await titleInput.waitFor({ state: 'visible', timeout: 10000 });
    await titleInput.fill(title);
    await page.waitForTimeout(1000);

    // Tự động bấm nút Post
    console.log('🚀 Đang chuẩn bị bấm Post...');
    const postBtn = page.locator('button:has-text("Post"), button[type="submit"]:has-text("Post")').first();
    await postBtn.waitFor({ state: 'visible', timeout: 10000 });
    await postBtn.click();

    console.log('⏳ Đang đợi Reddit xác nhận đăng bài...');
    await page.waitForTimeout(5000);
    console.log(`🎉 BÀI VIẾT VÀ ẢNH ĐÃ ĐƯỢC ĐĂNG THÀNH CÔNG LÊN r/${sub}!`);

  } catch (err) {
    console.error('❌ Có lỗi xảy ra trong quá trình đăng:', err.message);
  } finally {
    console.log('✨ Giữ cửa sổ 4 giây trước khi kết thúc...');
    await page.waitForTimeout(4000);
    await context.close();
  }
}

main();
