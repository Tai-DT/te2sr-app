# Hướng Dẫn Tự Động Hóa Đăng Bài & Tải Ảnh Lên Mạng Xã Hội (GitHub Open-Source Tools)

Tài liệu này tổng hợp các công cụ mã nguồn mở hàng đầu trên GitHub, giải thích nguyên lý truyền ảnh trực tiếp từ máy tính vào bài viết và tự động bấm Post mà không cần thao tác chuột thủ công.

---

## 1. Nguyên Lý Kỹ Thuật: Làm Sao Truyền Ảnh Trực Tiếp?

Trên các nền tảng web hiện đại (𝕏 / Twitter, Facebook, Reddit, LinkedIn):
1. Khi người dùng bấm biểu tượng chiếc máy ảnh/ảnh, trình duyệt thực chất kích hoạt một thẻ ẩn:
   ```html
   <input type="file" accept="image/jpeg,image/png,..." style="display: none;">
   ```
2. Nếu click bằng chuột, hệ điều hành sẽ bật cửa sổ Finder (macOS) hoặc File Explorer (Windows) để chọn tệp.
3. Để **bỏ qua hoàn toàn bước mở cửa sổ Finder** và truyền thẳng ảnh từ ổ đĩa máy tính, có 2 trường phái giải pháp chính:
   * **Cách A — Browser Automation (Playwright / Puppeteer):** Dùng lệnh `setInputFiles('input[type="file"]', '/path/to/image.png')` qua Chrome DevTools Protocol. File được truyền thẳng vào bộ đệm của trình duyệt trong 0.1 giây.
   * **Cách B — Internal API Scraper (Twikit / PRAW):** Dùng session cookie của trình duyệt để gọi trực tiếp endpoint upload media của máy chủ X/Reddit. Cách này chạy headless dưới terminal, siêu nhẹ và không cần mở giao diện.

---

## 2. Top 3 Công Cụ Mã Nguồn Mở Tốt Nhất Trên GitHub

### 🌟 Top 1: Postiz (`gitroomhq/postiz-app`) — 35,600+ ⭐
* **GitHub:** [https://github.com/gitroomhq/postiz-app](https://github.com/gitroomhq/postiz-app)
* **Mục đích:** Nền tảng tự động hóa đăng bài và quản trị mạng xã hội tất-cả-trong-một (All-in-One).
* **Nền tảng hỗ trợ:** **𝕏 (Twitter), Reddit, Facebook Pages, LinkedIn, Instagram, TikTok, Threads, YouTube, Pinterest**.
* **Đặc điểm nổi bật:**
  * Hỗ trợ tải tệp ảnh/video từ máy cục bộ.
  * Có sẵn **`postiz-agent` CLI** để AI Agent gọi lệnh đăng bài tự động qua terminal.
  * Lập lịch đăng bài thông minh theo múi giờ.

### 🐦 Top 2: Twikit (`d60/twikit`) — 4,660+ ⭐ (Chuyên Biệt Cho 𝕏 / Twitter)
* **GitHub:** [https://github.com/d60/twikit](https://github.com/d60/twikit)
* **Mục đích:** Thư viện Python tương tác với X (Twitter) **hoàn toàn miễn phí**, không yêu cầu mua Twitter API gói trả phí ($100 - $200/tháng).
* **Cách thức hoạt động:** Sử dụng Cookie đăng nhập (`auth_token` và `ct0`) từ chính tài khoản Chrome của bạn.
* **Đoạn mã mẫu truyền ảnh và đăng bài:**
  ```python
  import asyncio
  from twikit import Client

  client = Client('en-US')

  async def post_with_image():
      # Nạp cookie đã lưu từ trình duyệt
      client.load_cookies('cookies.json')
      
      # 1. Tải ảnh từ ổ cứng máy tính lên Twitter
      media_id = await client.upload_media(
          '/Volumes/SecondaryDisk/Kai-dev/te2sr-app/assets-social/bang-chung/du-3-dieu-kien-vuong.png'
      )
      
      # 2. Đăng bài kèm ảnh và bấm Post tức thì
      tweet = await client.create_tweet(
          text='Finally unlocked Google Play production access! 🧵👇',
          media_ids=[media_id]
      )
      print(f"Đã đăng thành công: https://x.com/i/status/{tweet.id}")

  asyncio.run(post_with_image())
  ```

### 🤖 Top 3: PRAW (`praw-dev/praw`) — 4,250+ ⭐ (Chuyên Biệt Cho Reddit)
* **GitHub:** [https://github.com/praw-dev/praw](https://github.com/praw-dev/praw)
* **Mục đích:** Bộ công cụ Python chính thức tự động hóa mọi tác vụ Reddit.
* **Đoạn mã mẫu đăng ảnh:**
  ```python
  import praw

  reddit = praw.Reddit(client_id="...", client_secret="...", user_agent="...")
  subreddit = reddit.subreddit("AndroidClosedTesting")

  # Tải ảnh từ máy và đăng bài thẳng vào Subreddit
  subreddit.submit_image(
      title="Finally unlocked Production Access!",
      image_path="/Volumes/SecondaryDisk/Kai-dev/te2sr-app/public/blog/01-playconsole-du-3-dieu-kien.jpg"
  )
  ```

---

## 3. Script Tự Động Hóa Bằng Playwright (Node.js)

Nếu muốn dùng ngay môi trường Node.js hiện có trên máy (`v22.21.0`) để điều khiển Google Chrome:

```javascript
// post-to-x.js
import { chromium } from 'playwright';

async function autoPost() {
  // Kết nối hoặc mở Chrome với profile hiện tại của bạn
  const browser = await chromium.launchPersistentContext(
    '/Users/tai/Library/Application Support/Google/Chrome/Default',
    { headless: false, channel: 'chrome' }
  );
  
  const page = await browser.newPage();
  await page.goto('https://x.com/compose/post');
  
  // 1. Truyền đường dẫn ảnh trực tiếp vào thẻ input mà không bật popup
  await page.locator('input[type="file"]').setInputFiles(
    '/Volumes/SecondaryDisk/Kai-dev/te2sr-app/assets-social/bang-chung/du-3-dieu-kien-vuong.png'
  );
  
  // 2. Nhập nội dung
  await page.locator('div[data-testid="tweetTextarea_0"]').fill(
    'The most heartbreaking moment for an indie Android developer... 🧵👇'
  );
  
  // 3. Tự động click nút Post
  await page.locator('button[data-testid="tweetButton"]').click();
  console.log('Bài viết và ảnh đã được đăng thành công!');
}

autoPost();
```
