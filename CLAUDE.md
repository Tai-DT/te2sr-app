# TE2SR — Master Agent Guide & Automation Playbook

Chào mừng các AI Agent (Antigravity, Claude Code, Cursor, Gemini CLI) đến với dự án **TE2SR**!

---

## 1. Tổng Quan Dự Án (Project Overview)
* **Tên thương hiệu:** **TE2SR** (`https://te2sr.com`)
* **Lĩnh vực cốt lõi:** Dịch vụ Closed Testing cho Google Play (12+ tester thật chạy 14 ngày liên tục), Hỗ trợ trả lời khảo sát sản xuất (Production Questionnaire) & Đưa ứng dụng iOS lên App Store thành công.
* **Tech Stack:**
  * **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS.
  * **Backend:** Next.js API Routes & Cloudflare Workers / Wrangler.
  * **Brand Assets:** Đầy đủ trong thư mục `assets-social/` và `assets-facebook/`.

---

## 2. Quy Tắc Điều Hướng Codebase (Code Navigation)
Dự án đã được index sẵn toàn bộ cây cú pháp AST và Đồ thị quan hệ:
1. **CodeGraph:** Thư mục `.codegraph/` đã kích hoạt. Dùng MCP `codegraph` hoặc lệnh `codegraph explore "<symbol>"` trước khi grep file.
2. **Codebase Memory MCP:** Sử dụng `codebase-memory` để tìm chuỗi gọi hàm (call-chain), phân tích tác động trước khi refactor.
3. **Tiết kiệm token:** Không đọc toàn bộ file thô nếu chỉ cần kiểm tra chữ ký hàm hoặc vị trí gọi.

---

## 3. Hệ Thống Tự Động Hóa Mạng Xã Hội (Social Media Team)
Tất cả các tài khoản mạng xã hội của Te2sr đã được đăng nhập sẵn trên Google Chrome chuyên dụng:
* **Cổng kết nối:** `http://127.0.0.1:9222` (qua MCP `chrome-devtools-mcp`).
* **Lệnh mở trình duyệt:** `npm run chrome:social` (hoặc `bash scripts/launch-social-chrome.sh`).
* **Danh sách các kênh đã kết nối:**
  * **YouTube:** `https://www.youtube.com/@te2sr-app` (Tên: *Te2sr - Dịch vụ Tester & App Publishing*)
  * **Facebook:** Trang *Te2sr*
  * **X (Twitter):** Tài khoản `@te2sr`
  * **Threads:** Kênh Threads Te2sr
  * **TikTok:** Kênh TikTok Te2sr
  * **LinkedIn:** Trang LinkedIn Te2sr
  * **Medium:** Kênh bài viết kỹ thuật (`kaidev3004@gmail.com`)
  * **Zalo / Telegram:** Kênh hỗ trợ khách hàng
* **Quy trình đăng bài của AI:**
  1. AI mở Chrome DevTools MCP kết nối vào cổng `9222`.
  2. Chọn tab mạng xã hội tương ứng.
  3. Soạn nội dung, đính kèm ảnh từ `assets-social/` và bấm Đăng (Post) tự động.

---

## 4. Quy Chuẩn SEO & Nội Dung (SEO Team)
1. Mọi trang mới trong `src/app/` phải có đầy đủ Metadata (Title, Description, OpenGraph, Twitter Cards, Canonical).
2. Tận dụng bộ skill `ai-seo` và `open-seo` để kiểm toán kỹ thuật (Core Web Vitals, Schema JSON-LD cho dịch vụ phần mềm).
3. Đảm bảo hỗ trợ Generative Engine Optimization (GEO) cho ChatGPT, Perplexity và Google AI Overviews.

---

## 5. Quy Chuẩn Sản Xuất Video (Video Production)
1. Dùng quy chuẩn trong `video-production` kết hợp Remotion hoặc OpenMontage để render video demo.
2. Video dạng dọc (9:16) 30s-60s cho TikTok, Shorts, Reels; video ngang (16:9) cho YouTube chính thức.
