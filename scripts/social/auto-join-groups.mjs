import { chromium } from 'playwright-core';

async function autoJoinGroups() {
  console.log('🚀 Đang kết nối tới Google Chrome (port 9222)...');
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
  const context = browser.contexts()[0];
  const pages = context.pages();
  console.log(`📡 Tìm thấy ${pages.length} tab đang mở.`);

  // 1. Tự động tham gia các cộng đồng Reddit
  for (const page of pages) {
    const url = page.url();
    if (url.includes('reddit.com/r/')) {
      const title = await page.title();
      console.log(`\n🔍 Đang xử lý Reddit: ${title}`);
      try {
        await page.bringToFront();
        await page.waitForTimeout(1000);
        
        // Thử tìm nút Join của Reddit
        const joinSelectors = [
          'shreddit-join-button',
          'button[aria-label*="Join"]',
          'button:has-text("Join")'
        ];

        let clicked = false;
        for (const sel of joinSelectors) {
          const btn = await page.$(sel);
          if (btn) {
            const txt = (await btn.innerText()).trim();
            if (txt.toLowerCase() === 'join') {
              await btn.click();
              console.log(`  ✅ ĐÃ BẤM JOIN SUBREDDIT: ${url}`);
              clicked = true;
              break;
            } else if (txt.toLowerCase().includes('joined')) {
              console.log(`  ℹ️ Đã là thành viên từ trước (${txt}).`);
              clicked = true;
              break;
            }
          }
        }
        if (!clicked) {
          console.log(`  ⚠️ Không thấy nút Join khả dụng trên tab này.`);
        }
      } catch (err) {
        console.log(`  ❌ Lỗi khi xử lý Reddit: ${err.message}`);
      }
    }
  }

  // 2. Tự động bấm Tham gia các nhóm Facebook tìm kiếm
  for (const page of pages) {
    const url = page.url();
    if (url.includes('facebook.com/search/groups')) {
      const title = await page.title();
      console.log(`\n🔍 Đang xử lý Facebook Search: ${title}`);
      try {
        await page.bringToFront();
        await page.waitForTimeout(1500);

        // Tìm tất cả các nút Tham gia nhóm trên Facebook
        const joinButtons = await page.$$('div[role="button"]:has-text("Tham gia"), div[role="button"]:has-text("Join")');
        console.log(`  📋 Tìm thấy ${joinButtons.length} nhóm khả dụng.`);

        let count = 0;
        for (const btn of joinButtons) {
          if (count >= 2) break; // Mỗi từ khóa bấm 2 nhóm chất lượng nhất để an toàn tài khoản
          try {
            const isVisible = await btn.isVisible();
            if (isVisible) {
              await btn.scrollIntoViewIfNeeded();
              await page.waitForTimeout(500);
              await btn.click();
              count++;
              console.log(`  👉 Đã bấm nút [Tham gia nhóm] thứ ${count}`);
              await page.waitForTimeout(1500);
            }
          } catch (e) {
            // ignore element errors
          }
        }
      } catch (err) {
        console.log(`  ❌ Lỗi khi xử lý Facebook: ${err.message}`);
      }
    }
  }

  console.log('\n🎉 Hoàn thành quét và bấm tham gia tự động!');
  process.exit(0);
}

autoJoinGroups().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
