import { chromium } from 'playwright-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../../');

async function postPersonalX() {
  console.log('🚀 Đang kết nối tới Google Chrome (port 9222)...');
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const context = browser.contexts()[0];
  const pages = context.pages();

  let xPage = pages.find(p => p.url().includes('x.com'));
  if (!xPage) {
    xPage = await context.newPage();
    await xPage.goto('https://x.com/home');
  }

  await xPage.bringToFront();
  await xPage.waitForTimeout(2000);

  console.log('✍️  Đang soạn bài đăng kiến thức lên trang cá nhân X (@te2sr)...');
  
  const text = `The most heartbreaking moment for an indie Android developer:

You waited 14 days for Google Play closed testing.
You clicked "Apply for production".
And Google rejected your application.

Here is why your 14-day clock resets (and 4 mistakes to avoid):

1. The 14-day countdown only starts AFTER Google reviews your build AND your 12th tester joins.
2. Cheap emulator bot farms get flagged immediately by Google's Play Integrity API.
3. You need at least 1 app update during the testing period to prove active iteration.
4. Google’s Production Questionnaire requires concrete answers and real feedback changelogs.

At TE2SR (https://te2sr.com), we provide 100% real physical Android devices with a full money-back guarantee.

#AndroidDev #buildinpublic #GooglePlay #IndieDev`;

  const imagePath = path.join(ROOT, 'assets-social/bang-chung/du-3-dieu-kien-vuong.png');

  try {
    // Điều hướng vào compose
    await xPage.goto('https://x.com/compose/post', { waitUntil: 'domcontentloaded' });
    await xPage.waitForTimeout(2000);

    // Bơm ảnh
    const fileInput = xPage.locator('input[data-testid="fileInput"]').first();
    if (await fileInput.count() > 0) {
      await fileInput.setInputFiles(imagePath);
      console.log('✅ Đã đính kèm ảnh bằng chứng thực tế!');
      await xPage.waitForTimeout(3000);
    }

    // Nhập nội dung
    const editor = xPage.locator('div[data-testid="tweetTextarea_0"]').first();
    await editor.waitFor({ state: 'visible', timeout: 10000 });
    await editor.fill(text);
    await xPage.waitForTimeout(1500);

    // Click nút Post
    const postBtn = xPage.locator('button[data-testid="tweetButton"]').first();
    await postBtn.waitFor({ state: 'visible', timeout: 10000 });
    await postBtn.click();
    console.log('🎉 ĐÃ ĐĂNG BÀI THÀNH CÔNG LÊN TRANG CÁ NHÂN X!');
    await xPage.waitForTimeout(3000);

  } catch (err) {
    console.error('Lỗi khi đăng lên X:', err.message);
  }

  process.exit(0);
}

postPersonalX().catch(e => {
  console.error(e);
  process.exit(1);
});
