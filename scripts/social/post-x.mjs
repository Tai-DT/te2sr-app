#!/usr/bin/env node
/**
 * TE2SR Social Auto-Poster (X / Twitter)
 * 
 * Cách dùng:
 *   node scripts/social/post-x.mjs --text "Nội dung bài viết" --image "/duong/dan/anh.png"
 *   Hoặc không truyền tham số để đăng bài mặc định từ distribution/x-launch-thread.md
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

  // Mặc định nếu không truyền
  if (!text) {
    text = `The most heartbreaking moment for an indie Android developer:

You waited 14 days for Google Play closed testing.
You clicked "Apply for production".
And Google rejected it.

Here is why your 14-day clock resets (and 4 mistakes to avoid) 🧵👇
#AndroidDev #buildinpublic`;
  }

  if (!image) {
    image = path.join(ROOT_DIR, 'assets-social/bang-chung/du-3-dieu-kien-vuong.png');
  }

  return { text, image };
}

async function main() {
  const { text, image } = parseArgs();

  if (!fs.existsSync(image)) {
    console.error(`❌ Không tìm thấy tệp ảnh tại: ${image}`);
    process.exit(1);
  }

  console.log('🚀 Đang khởi chạy quy trình tự động đăng bài lên X (Twitter)...');
  console.log(`📸 Tệp ảnh: ${image}`);
  console.log(`📝 Nội dung (${text.length} ký tự):\n${text}\n`);

  // Sử dụng profile chuyên dụng để tránh xung đột khoá Singleton với Chrome đang mở
  const userDataDir = path.join(process.env.HOME, '.config/te2sr-playwright-chrome');
  
  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'chrome',
    headless: false,
    viewport: { width: 1280, height: 800 },
    args: ['--disable-blink-features=AutomationControlled']
  });

  const page = context.pages()[0] || await context.newPage();

  try {
    console.log('🌐 Đang điều hướng đến https://x.com/compose/post ...');
    await page.goto('https://x.com/compose/post', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Kiểm tra xem đã đăng nhập chưa
    const isLoginPage = await page.url().includes('/login') || await page.locator('text=Sign in to X').isVisible();
    if (isLoginPage) {
      console.log('⚠️  Phiên làm việc tự động chưa đăng nhập X. Vui lòng đăng nhập một lần trên cửa sổ vừa mở!');
      console.log('⏳ Script sẽ đợi bạn đăng nhập xong trong tối đa 120 giây...');
      await page.waitForURL(url => !url.toString().includes('/login') && !url.toString().includes('/i/flow'), { timeout: 120000 });
      console.log('✅ Đã phát hiện đăng nhập thành công!');
      await page.goto('https://x.com/compose/post');
      await page.waitForTimeout(2000);
    }

    // 1. TÌM THẺ INPUT FILE ĐỂ BƠM ẢNH TỪ MÁY VÀO (Không mở popup Finder)
    console.log('📤 Đang truyền ảnh từ máy vào thẻ input...');
    const fileInput = page.locator('input[type="file"][accept*="image"]');
    await fileInput.waitFor({ state: 'attached', timeout: 15000 });
    await fileInput.setInputFiles(image);
    console.log('✅ Đã nạp file ảnh thành công vào bài viết!');

    // Đợi 2s để X xử lý và tạo thumbnail ảnh
    await page.waitForTimeout(2500);

    // 2. NHẬP NỘI DUNG VÀO SOẠN THẢO
    console.log('✍️  Đang nhập nội dung bài viết...');
    const editor = page.locator('div[data-testid="tweetTextarea_0"]');
    await editor.waitFor({ state: 'visible', timeout: 10000 });
    await editor.fill(text);
    await page.waitForTimeout(1000);

    // 3. TỰ ĐỘNG CLICK NÚT POST
    console.log('🚀 Đang kích hoạt bấm nút Post...');
    const postBtn = page.locator('button[data-testid="tweetButton"]');
    await postBtn.waitFor({ state: 'visible', timeout: 10000 });
    await postBtn.click();

    console.log('⏳ Đang đợi xác nhận bài viết được đăng...');
    await page.waitForTimeout(4000);
    console.log('🎉 BÀI VIẾT VÀ ẢNH ĐÃ ĐƯỢC ĐĂNG THÀNH CÔNG LÊN 𝕏 (TWITTER)!');

  } catch (err) {
    console.error('❌ Lỗi trong quá trình tự động đăng:', err.message);
  } finally {
    // Để cửa sổ mở 3s cho người dùng quan sát rồi đóng
    await page.waitForTimeout(3000);
    await context.close();
  }
}

main();
