# Hệ thống nhận diện thương hiệu TE2SR (3B — App Aperture)

Mọi logo, biểu tượng ứng dụng, ảnh chia sẻ, ảnh đại diện và ảnh bìa trên web và mạng xã hội của **TE2SR** đều được sinh từ **một nguồn vector khép kín duy nhất** tại `scripts/brand/`. Không phụ thuộc font hệ thống khi dựng SVG, không `<mask>`, không gradient cầu vồng.

```
npm run brand             # sinh toàn bộ web + Facebook + social + bìa + bằng chứng
npm run brand:web         # chỉ public/ + assets-facebook/ + marks.generated.ts
npm run brand:social      # chỉ assets-social/ (Instagram, TikTok, LinkedIn, X, YouTube, Zalo, Threads, Email, In ấn)
npm run brand:bia         # chỉ bộ ảnh bìa (vi + en) theo 4 phong cách nền
npm run brand:bang-chung  # chỉ thẻ bằng chứng (khung quanh ảnh Play Console thật + mẫu trích lời trống)
npm run brand:motion      # xuất bộ video MP4 60fps & GIF động 3B (assets-social/motion/)
```

> Yêu cầu công cụ dòng lệnh khi tái sinh asset: `rsvg-convert` (`brew install librsvg`), `magick` (`brew install imagemagick`), Chrome & `ffmpeg` (cho `brand:motion`).

---

## 1. Ý tưởng biểu tượng: 3B — App Aperture

Biểu tượng **3B — App Aperture** gồm đúng 3 thành phần hình học thuần tuý trên lưới `256 × 256` (35 điểm neo, điểm kiểm định SVG **100/100**):

1. **Khung ứng dụng (Cradle `270°`)** — squircle bo tròn chuẩn cửa hàng ứng dụng, đại diện cho ứng dụng đang được kiểm thử nghiêm ngặt trong sandbox.
2. **Góc mở góc trên-phải (Release Corner `90°`, `#1E6BEB` / `#5A92F3`)** — tách rời và nâng lên theo hướng 45° tượng trưng cho bước **Store Release** (xuất bản thành công lên Google Play Production & App Store).
3. **Lõi ứng dụng (Solid Core `54×54`)** — nằm cân tâm trong khung, giúp nhận diện không thể nhầm lẫn kể cả khi thu xuống `16px`.

Wordmark đi kèm dùng đúng font **Montserrat Bold (700)** trích trực tiếp từ bundle font của website và đóng gói thành `<path>` vector khép kín, tạo sự đồng nhất tuyệt đối giữa logo và hệ thống UI (`DESIGN.md`). Không mượn biểu tượng bên thứ ba (App Store / Google Play) vào cấu trúc logo.

---

## 2. Nguồn & Bộ master Phase 7

| Thư mục / Tệp | Vai trò |
| --- | --- |
| `scripts/brand/glyphs.js` | Đường dẫn vector gốc của biểu tượng 3B (`standard`, `reversed`, `small`) và wordmark Montserrat Bold (`WORDMARK_CAP100`). |
| `scripts/brand/lockups.js` | Hệ lockup (`symbol`, `inline`, `stacked`, `wordmark`, `avatarBody`) đồng bộ bảng màu `DESIGN.md`. |
| `scripts/brand/build.js` | Sinh SVG/PNG/ICO/PWA vào `public/`, bộ Facebook vào `assets-facebook/` và module React `src/components/brand/marks.generated.ts`. |
| `scripts/brand/platforms.js` | Sinh hơn 40 ảnh chuẩn kích thước cho từng mạng xã hội trong `assets-social/`. |
| `scripts/brand/covers.js` | Sinh ảnh bìa đa nền (`navy`, `sang`, `gradient`, `luoi`) cho tiếng Việt (`bia/`) và tiếng Anh (`bia-en/`). |
| `scripts/brand/proof.js` | Đóng khung bằng chứng quanh ảnh Play Console thật (`public/blog/`) và tạo mẫu thẻ trích lời trống (`mau-trich-loi-*.png`). |
| `design/brand-kit/masters/` | Bộ master SVG gốc (màu, đảo màu nền tối, đen đặc, trắng đặc, đơn sắc thương hiệu, bản `small` cho 16px). |
| `design/brand-kit/variants/` | Bộ biến thể xuất sẵn SVG + PNG 512/1024 (`black`, `white`, `mono`, `square`, `favicon`, `app-icon`, PWA icons). |
| `design/brand-kit/presentation/` | Presentation board tổng hợp nhận diện 3B kèm mockups ứng dụng SaaS thực tế (`presentation-board.html`). |

---

## 3. Tệp web trong `public/` & Component React

| Tệp | Dùng cho |
| --- | --- |
| `public/logo.svg`, `public/logo-dark.svg` | Lockup xếp dọc (`380 × 290`) cho trang sáng / tối, đối tác và tài liệu. |
| `public/logo-inline.svg`, `public/logo-inline-dark.svg` | Lockup xếp ngang (`324 × 100`) cho thanh điều hướng (Navbar), header email. |
| `public/logo-symbol.svg`, `public/logo-symbol-dark.svg` | Biểu tượng 3B độc lập (`256 × 256`) dùng làm mark nhỏ, avatar nội bộ, badge. |
| `public/logo-wordmark.svg`, `public/logo-wordmark-dark.svg` | Wordmark `TE2SR` vector độc lập. |
| `public/logo.png` (1200px), `public/logo@2x.png` (2400px), `public/logo-symbol.png` (512px) | PNG nền trong suốt dự phòng khi nền tảng không nhận SVG. |
| `public/favicon.svg`, `public/favicon.ico` (16/32/48), `public/favicon-{16,32,48}.png` | Ô `#1E6BEB` bo tròn + biểu tượng `small` trắng, đảm bảo rõ nét trên cả tab sáng và tab tối ở 16px. |
| `public/apple-touch-icon.png` (180), `public/icon-{192,512}.png`, `public/icon-maskable-512.png` | Bộ icon PWA & màn hình chính (nằm gọn trong vùng an toàn 80% cho `maskable`). |
| `public/og.png` (`1200 × 630`) | Ảnh chia sẻ OpenGraph / Twitter Card / link Facebook. |

Trên ứng dụng Next.js, gọi component `<Logo />` từ `src/components/brand/Logo.tsx` (không dùng thẻ `<img>` tải file ngoài):

- `variant="compact"` — lockup ngang cho `Navbar` (mặc định chiều cao `26px`).
- `variant="full"` — lockup xếp dọc cho `Footer` hoặc hero section (mặc định chiều cao `64px`).
- `variant="symbol"` — biểu tượng 3B độc lập (tỉ lệ `1:1`).
- `variant="wordmark"` — chỉ wordmark `TE2SR`.
- `onDark={true}` — tự động chuyển sang bản đảo màu (`#FFFFFF` + `#5A92F3`) đã bù nở trắng (irradiation compensation: thu nét trắng 2px để không bị nhòe sáng trên nền tối `#0E1636`).

---

## 4. Quy chuẩn kỹ thuật: khoảng thở & kích thước tối thiểu

- **Khoảng thở (Clear space):** giữ khoảng trống tối thiểu xung quanh logo bằng **0.25× chiều cao biểu tượng** (tính theo khối 3B) ở mọi phía. Không đặt chữ, đường viền hay nút UI đè vào vùng này.
- **Kích thước tối thiểu:**
  - Biểu tượng độc lập (`symbol`): **16 × 16 px** (từ 48px trở xuống bắt buộc dùng biến thể `small` nét dày `34` và khe mở rộng).
  - Lockup ngang (`inline`): tối thiểu chiều cao **22 px** trên màn hình.
  - Lockup xếp dọc (`stacked`): tối thiểu chiều rộng **72 px** (~55px chiều cao).
- **Quy tắc nền:** dùng bản màu chuẩn trên nền trắng/sáng (`#FFFFFF`, `#F8FAFC`, `#EEF4FE`); dùng bản `onDark` (`#FFFFFF` + `#5A92F3`) trên nền tối (`#0A1F4E`, `#0E1636`); dùng bản trắng đặc `#FFFFFF` trên nền gradient xanh thương hiệu `#1E6BEB`.

---

## 5. Bộ ảnh mạng xã hội (`assets-facebook/` & `assets-social/`)

Ba nguyên tắc hình học được tự động áp dụng trong script:

1. **Avatar luôn cắt tròn (`fb-avatar-1080-*`, `assets-social/*/avatar-*`):** chỉ đặt biểu tượng 3B (`symbol`) vào **62% chiều rộng chính giữa** (hoàn toàn nằm trong vòng tròn nội tiếp `0.707 × D`) thay vì nén wordmark ngang dài. Có sẵn 3 biến thể nền: `navy` (mặc định chuyên nghiệp), `gradient` (`#1E6BEB` nổi bật trên feed), `trang` (nền trắng sạch).
2. **Ảnh bìa & Vùng an toàn:**
   - **Facebook (`assets-facebook/fb-cover-1640x856.png`, `fb-cover-vung-an-toan.png`):** mọi nội dung chữ và logo nằm trong hộp trung tâm `1092 × 540`.
   - **YouTube Banner (`2560 × 1440`):** toàn bộ cụm nhận diện thu gọn trong vùng hiển thị TV `1546 × 423` (kiểm chứng qua `_vung-an-toan/youtube-2560x1440.png`).
3. **4 phong cách ảnh bìa (`assets-social/bia/` & `assets-social/bia-en/`):**
   - `navy/` — xanh đêm `#0A1F4E → #0E1636` điểm sáng `#1E6BEB` (mặc định).
   - `sang/` — nền trắng ngà dịu (`#FFFFFF → #EEF4FE`), chữ navy đậm.
   - `gradient/` — xanh thương hiệu `#1E6BEB → #1557C7`, logo trắng đặc `#FFFFFF`.
   - `luoi/` — xanh đêm kết hợp lưới kỹ thuật mảnh `#3B7FF0`.

---

## 6. Hệ thống Motion & Video Intro (`assets-social/motion/`)

Chuyển động thương hiệu sử dụng ẩn dụ **Khóa kiểm thử → Mở phát hành (Aperture Release ↗)** theo nguyên tắc chỉ animate `transform` & `opacity`, tự tắt khi bật `prefers-reduced-motion`:

- **Web (`Framer Motion`):**
  - Token & easing chuẩn hoá trong `src/lib/motionTokens.ts` kết hợp `<MotionConfig reducedMotion="user">` tại `src/components/motion/MotionProvider.tsx`.
  - `<Logo interactive intro />` (`src/components/brand/Logo.tsx`) và `<AnimatedAperture />` (`src/components/brand/AnimatedAperture.tsx`): nâng góc phát hành `#1E6BEB` theo hướng `45°` khi hover/nhấn trên `Navbar` & `Footer`, kèm chế độ `mode="loader"` và `mode="intro"`.
  - Chuyển động UI: thanh active pill trên `Navbar`, đếm số theo tầm nhìn (`StatCounter`), stagger thẻ dịch vụ, cùng `AnimatePresence mode="wait"` trên `Modal`, `FloatingSocialChat` và `LanguageSelector`.
- **Video & GIF Mạng xã hội (`npm run brand:motion` → `scripts/brand/motion.js`):**
  - `te2sr-intro-16x9-1920x1080.mp4` (`1920×1080`, 60fps) & `te2sr-intro-16x9-1920x1080-sang.mp4` — intro ngang cho YouTube, Facebook, LinkedIn, video hướng dẫn.
  - `te2sr-intro-9x16-1080x1920.mp4` (`1080×1920`, 60fps) — intro dọc cho TikTok, YouTube Shorts, Facebook Reels.
  - `te2sr-symbol-loop-navy-600x600.gif` (`600×600`, 30fps) & `te2sr-lockup-intro-1000x360.gif` (`1000×360`, 30fps) — GIF vòng lặp & GIF lockup cho blog, tài liệu, email.

---

## 7. Bảng màu nhận diện (đồng bộ 100% với `DESIGN.md`)

| Vai trò | Mã Hex | Ghi chú |
| --- | --- | --- |
| Navy chính (Khung & Wordmark nền sáng) | `#0A1F4E` | `navy.900` trong `design-tokens.json` |
| Navy sâu (Nền tối & Gradient đáy) | `#0E1636` | `navy.950` trong `design-tokens.json` |
| Brand Blue (Góc mở Release, Favicon Tile, CTA) | `#1E6BEB` | `brand.600` (tương phản 4.82:1 trên trắng) |
| Brand Blue Dark (Đáy tile, Gradient điểm nhấn) | `#1557C7` | `brand.700` |
| Blue Luminous (Góc mở Release trên nền tối) | `#5A92F3` | `brand.400` (đạt tương phản cao trên `#0E1636`) |
| Nền sáng chữ phụ / chữ mờ | `#1E293B` / `#475569` | Slate 800 / 600 |
| Nền tối chữ phụ / chữ mờ | `#E2E8F0` / `#94A3B8` | Slate 200 / 400 |

> Lưu ý: Bộ nhận diện 3B đã **loại bỏ hoàn toàn** tím `#6D3BF5` và cyan `#22A7F5` cũ để đồng nhất trực diện với `DESIGN.md` v1 ("Sáng, chính xác, có bằng chứng").
