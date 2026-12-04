# TE2SR — Design System v2 (App Aperture Studio System)

Tài liệu này là **nguồn quy chuẩn cho giao diện web** (màu, chữ, khoảng cách, bo góc, đổ bóng, chuyển động, bố cục Stitch, thành phần).
Bộ nhận diện logo/ảnh mạng xã hội **3B — App Aperture** nằm ở [BRAND.md](BRAND.md) — hai tài liệu dùng chung bảng màu Navy `#0A1F4E` / `#0E1636` và Brand Blue `#1E6BEB` (`#5A92F3` trên nền tối). Tím `#6D3BF5` và cyan `#22A7F5` đã được loại bỏ hoàn toàn.

| Tệp | Vai trò |
| --- | --- |
| `design/design-tokens.json` | Token dạng W3C DTCG: primitive → semantic → component. Máy đọc được. |
| `design/design-preview.html` | Trang xem trực tiếp mọi token và thành phần, tự chứa, mở thẳng bằng trình duyệt. Có nút bật thử dark mode. |
| `DESIGN.md` | Tệp này: lý do của từng quyết định và luật dùng. |

---

## 1. Định vị thị giác

**Sáng, chính xác, có bằng chứng.** TE2SR bán một thứ khách không nhìn thấy được (12 người thật chạy app 14 ngày), nên giao diện phải làm việc của một bảng điều khiển đáng tin, không phải một trang quảng cáo.

Đã khảo sát 3 đối thủ (12/2026):

| Đối thủ | Hướng | Học gì / tránh gì |
| --- | --- | --- |
| testerscommunity.com | Mực đen ấm `#1A1615`, nút pill, hero xanh pastel, ảnh dashboard ló ở mép màn hình | **Học:** cho khách thấy sản phẩm (dashboard) ngay hero. Bằng chứng = avatar + sao + số app thật. |
| testfi.app | Dark dev-tool, `Manrope` + điểm nhấn serif nghiêng, case study thật ngay trong hero | **Học:** cụ thể hơn khoa trương ("4 issues filed · <24h") mạnh hơn mọi huy hiệu. |
| realapptesters.com | Gradient `#667EEA → #764BA2`, emoji, popup "Spin & Win", 4 bảng giá một hàng | **Phản mẫu.** Đây chính là "AI slop" mà TE2SR phải tránh. |

**Khoảng trống TE2SR chiếm được:** nền sáng kiểu Apple (đối thủ mạnh nhất về thiết kế đang đi dark), một màu hành động duy nhất lấy từ logo, và bằng chứng dạng *dòng thời gian đơn hàng ngày 1 → 14*, không phải chồng huy hiệu.

---

## 2. Màu

### 2.1 Một màu xanh, lấy từ logo

Trước v1, site có **bốn nguồn màu** chạy song song:

1. `tailwind.config.ts` — bảng Apple (`#0071E3`, `#1D1D1F`, `#86868B`, `surface.*`). Chỉ `brand-blue` được dùng; 10 token còn lại **không có chỗ nào gọi**.
2. `globals.css :root` — `--apple-blue`, `--text-*`, `--bg-*`. **Không có component nào đọc**.
3. Tailwind `slate/blue/amber/emerald/...` gõ thẳng trong JSX — **836 lần, 91 class khác nhau**. Đây mới là hệ màu thật.
4. Logo (`scripts/brand/lockups.js`) — `#1E6BEB`, `#22A7F5`, `#6D3BF5`, navy `#0A1F4E`.

Xanh của logo (`#1E6BEB`) và xanh nút bấm (`#0071E3`) gần nhau nhưng không bằng nhau. Đặt cạnh nhau trên navbar, chúng trông như một lỗi chứ không như một lựa chọn. Nút hover lại dùng `blue-600` của Tailwind (`#2563EB`), là màu thứ ba, ngả tím.

**Quyết định:** màu thương hiệu là **`brand-600 = #1E6BEB`** (đúng xanh logo). Thang 50–900 sinh quanh nó. Hover → `brand-700`, nhấn → `brand-800`. Không dùng `blue-*` của Tailwind ở bất kỳ đâu nữa.

| Token | Mã | Tương phản | Dùng cho |
| --- | --- | --- | --- |
| `brand-600` | `#1E6BEB` | 4.82 trên trắng | Nút chính, link, viền focus, icon nhấn |
| `brand-700` | `#1557C7` | 6.52 / 5.90 trên `brand-50` | Hover; **chữ** trên nền `brand-50` |
| `brand-800` | `#1446A0` | 8.70 | Trạng thái nhấn |
| `brand-50` | `#EEF4FE` | — | Nền nhạt cho huy hiệu/thông báo info |

> `brand-600` trên `brand-50` chỉ đạt **4.36** (dưới AA). Huy hiệu hero hiện tại (`text-brand-blue` trên `bg-blue-50`, [HomePageClient.tsx:82](src/app/HomePageClient.tsx#L82)) đang trượt ngưỡng này. Chữ trên nền nhạt luôn dùng tông 700.

### 2.2 Đồng bộ bảng màu 3B — App Aperture

Từ phiên bản logo **3B — App Aperture** (`BRAND.md`), hai màu phụ cũ (`#22A7F5` cyan và `#6D3BF5` tím) đã được **loại bỏ hoàn toàn**. Hệ thống chỉ dùng hai tông cốt lõi trên nền sáng `#FFFFFF`/`#F8FAFC`:
- **Navy chữ & khung:** `#0A1F4E` (navy-900) và `#0E1636` (navy-950 cho footer/bảng đối lập).
- **Brand Blue nhấn:** `#1E6BEB` (`brand-600` trên sáng) và `#5A92F3` (`brand-400` trên tối).

`ServiceIllustration.tsx` và các ảnh minh hoạ/ảnh chụp studio (`public/images/`) phải tuân thủ nghiêm ngặt cặp Navy + Brand Blue cùng 3 màu trạng thái (`emerald-700`, `amber-600`, `red-700`), không sử dụng tím/chàm mặc định của Tailwind.

### 2.3 Neutral = slate, giữ nguyên

Slate đã được dùng 537 lần và khớp với navy của logo (cùng ngả xanh lạnh). Giữ đúng mã Tailwind để việc chuyển sang token chỉ là đổi tên, không đổi màu. Bổ sung một bậc:

- **`neutral-450 = #7C8AA0`**: xám nhạt nhất đạt 3:1 trên trắng. Dùng cho viền ô nhập. WCAG 1.4.11 yêu cầu viền thành phần điều khiển ≥ 3:1. Ô nhập hiện dùng `border-slate-300` trên nền `slate-50` (14 chỗ), chỉ đạt ~1.4.

| Vai trò (semantic) | Giá trị | Luật |
| --- | --- | --- |
| `text.primary` | slate-900 | Tiêu đề, nội dung chính |
| `text.secondary` | slate-600 (7.58) | Mô tả, đoạn phụ |
| `text.tertiary` | slate-500 (4.76) | **Mức chữ nhạt nhất được phép.** Chỉ trên `canvas`/`subtle`, không đặt trên `muted` (4.34). |
| `text.disabled` | slate-400 (2.56) | **Không bao giờ cho chữ cần đọc.** Chỉ icon trang trí, control bị vô hiệu. |
| `border.subtle` | slate-200 | Viền card, đường chia. Trang trí. |
| `border.input` | `#7C8AA0` (3.50) | Viền ô nhập, checkbox |

### 2.4 Màu trạng thái

Mỗi trạng thái có bộ ba `fg / bg / border`. Chữ luôn ở tông 700, nền ở 50, viền ở 200.

| Trạng thái | fg | bg | Nghĩa trong sản phẩm |
| --- | --- | --- | --- |
| success | `#047857` | `#ECFDF5` | Đơn hoàn tất, đã duyệt production, cam kết hoàn tiền |
| warning | `#B45309` | `#FFFBEB` | Chờ thanh toán, tester sắp đủ 14 ngày, cảnh báo chính sách |
| danger | `#B91C1C` | `#FEF2F2` | Lỗi, bị từ chối, huỷ đơn |
| info | `#1557C7` | `#EEF4FE` | Đang chạy test, thông báo trung tính |

**Sao đánh giá:** `amber-600 #D97706` (3.19:1, đạt ngưỡng 3:1 cho đồ hoạ). `amber-500` hiện dùng chỉ đạt 2.15.

**Không đặt chữ trắng lên `emerald-500` (2.54) hay `amber-500` (2.15).** [PromotionPageClient.tsx:40](src/app/services/promotion/PromotionPageClient.tsx#L40) đang làm vậy.

### 2.5 Dark mode — quyết định: **chưa làm, nhưng sẵn sàng**

`tailwind.config.ts` khai `darkMode: 'class'` nhưng **không có class `dark:` nào** trong toàn bộ `src/`. Đây là trạng thái tệ nhất: cấu hình hứa một thứ mà sản phẩm không có.

v1 chọn **chỉ giao diện sáng** (là điểm khác biệt so với TestFi). `design-tokens.json` đã có sẵn bộ `semantic.color.dark` (đã kiểm tương phản), nên nếu sau này bật dark mode thì chỉ cần hoán đổi biến CSS, không phải sửa từng component. Bấm "Dark" trong `design-preview.html` để xem thử.

---

## 3. Chữ

### 3.1 Font

| Vai trò | Font | Trọng lượng nạp | Ghi chú |
| --- | --- | --- | --- |
| Display (h1, h2) | Montserrat | 700, 800 | Tạo cá tính, chỉ ở tiêu đề lớn |
| Sans (mọi thứ còn lại) | Inter | 400, 500, 600, 700 | Hỗ trợ tiếng Việt đầy đủ |
| Mono | JetBrains Mono | 400 | **Hiện được khai trong CSS nhưng không được nạp**, 9 chỗ `font-mono` đang rơi về font hệ thống |

**Việc cần làm:** [layout.tsx:230](src/app/layout.tsx#L230) đang nạp Inter **7 trọng lượng** (300–900) và Montserrat **5 kiểu** (gồm cả nghiêng) qua thẻ `<link>` chặn render. Chuyển sang `next/font/google` với `subsets: ['latin', 'vietnamese']`, chỉ những trọng lượng ở bảng trên: font được tự host, có preload và không làm layout nhảy (CLS). Bỏ 300, 900 và hai kiểu nghiêng vì không chỗ nào dùng.

### 3.2 Thang cỡ

| Token | Desktop | Mobile (<768) | Line-height | Weight | Dùng |
| --- | --- | --- | --- | --- | --- |
| `display-xl` | 72 | 40 | 1.15 | 800 | Chỉ h1 trang chủ |
| `display` | 56 | 36 | 1.15 | 800 | h1 trang dịch vụ |
| `h1` | 40 | 32 | 1.2 | 800 | h1 trang trong (blog, đơn hàng) |
| `h2` | 32 | 26 | 1.25 | 700 | Tiêu đề section |
| `h3` | 22 | 20 | 1.35 | 700 | Tiêu đề card |
| `h4` | 18 | 18 | 1.4 | 600 | Tiêu đề nhóm nhỏ |
| `lead` | 18 | 18 | 1.6 | 400 | Đoạn dưới h1 |
| `body` | 16 | 16 | 1.6 | 400 | Nội dung |
| `body-sm` | 14 | 14 | 1.5 | 400 | Nội dung card, bảng |
| `label` | 14 | 14 | 1.4 | 600 | Nút, nhãn form, nav |
| `caption` | **12** | 12 | 1.45 | 500 | Chú thích, huy hiệu. **Sàn cỡ chữ.** |
| `overline` | 12 | 12 | 1.4 | 600, `0.08em`, IN HOA | Chip mở đầu section |

**Luật:**

1. **Không có chữ dưới 12px.** Hiện có 105 chỗ `text-[10px]`/`text-[11px]`, cộng 2 chỗ 8–9px trong admin. Gom hết về `caption`.
2. **Line-height tối thiểu 1.15 cho tiêu đề.** Tiếng Việt chồng hai dấu (ệ, ở, ữ); ở 1.0–1.05 dấu của dòng dưới chạm chân chữ dòng trên. Hero hiện dùng `leading-[1.1]`, sát ngưỡng.
3. **800 chỉ dành cho Montserrat display.** `font-extrabold` hiện xuất hiện **166 lần**, trên huy hiệu, nút, chip, nhãn bảng… Khi cái gì cũng đậm nhất thì không gì nổi lên. Nút và nhãn → 600. Tiêu đề card → 700.
4. Đoạn văn dài tối đa `68ch`.

---

## 4. Khoảng cách và bố cục

Lưới **4px**. Bậc chuẩn: `4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96`.
Các bậc lẻ `2 · 6 · 10 · 14` (Tailwind `0.5 / 1.5 / 2.5 / 3.5`) **chỉ dùng bên trong một component nhỏ**: khoảng cách icon–chữ, padding chip. Không dùng cho khoảng cách giữa các khối.

| Token | Giá trị |
| --- | --- |
| `container-max` | 1280px (`max-w-7xl`), giữ nguyên |
| `container-pad` | 16 / 24 / 32 (mobile / tablet / desktop), giữ nguyên `px-4 sm:px-6 lg:px-8` |
| `section-y` | 64 mobile / 96 desktop |
| `touch-target` | 44px. Mọi phần tử bấm được trên cảm ứng |

**Breakpoint:** giữ mặc định Tailwind (640 / 768 / 1024 / 1280). Thiết kế mobile trước; `md` là điểm chuyển layout chính.

**Lớp chồng (z-index):** `nav 40 · dropdown 50 · nút chat nổi 60 · modal 70 · toast 80`. Hiện `OrderModal`, `AuthModal` và nút chat nổi cùng ở `z-50`. Cùng lớp thì phần tử đứng sau trong DOM sẽ nằm trên, nên chat nổi có thể đè lên modal.

---

## 5. Bo góc

| Token | px | Dùng cho |
| --- | --- | --- |
| `xs` | 6 | Code inline, tag rất nhỏ |
| `sm` | 8 | Nút nhỏ, mục dropdown |
| `md` | 12 | **Mọi nút cỡ md trở lên**, ô nhập, chip |
| `lg` | 16 | Card |
| `xl` | 24 | Modal, panel hero |
| `full` | 9999 | Avatar, chấm trạng thái, huy hiệu pill |

**Luật:** bo góc phải tỉ lệ với kích thước. Nút hero hiện là `rounded-2xl` (16px), cùng mức với card nó nằm trong; nút bảng giá là `rounded-xl`. Hai nút chính trên cùng một trang không được có hai bán kính khác nhau → **mọi nút = `md` 12px**.

---

## 6. Đổ bóng

| Token | Giá trị | Dùng |
| --- | --- | --- |
| `sm` | `0 1px 2px / 0 2px 8px` rgba(slate-900, .04) | Card nghỉ |
| `md` | `0 4px 20px` .06 | Card hover, dropdown |
| `lg` | `0 12px 32px` .08 | Modal, popover |
| `brand` | `0 4px 14px` rgba(#1E6BEB, .28) | **Chỉ nút CTA chính, tối đa một nút mỗi màn hình** |
| `focus` | `0 0 0 2px #fff, 0 0 0 4px #1E6BEB` | Vòng focus bàn phím |

Đổi tên `shadow-apple-*` → `shadow-sm/md/lg`. Bóng dùng màu slate-900 thay cho đen thuần để hoà với tông lạnh.

Hiện `shadow-apple-sm` được rắc lên cả chip và huy hiệu (64 lần). Chip không phải bề mặt nổi nên không cần bóng.

---

## 7. Chuyển động

| Token | Giá trị | Dùng |
| --- | --- | --- |
| `fast` | 150ms | Màu, opacity khi hover |
| `base` | 200ms | Dropdown, popover |
| `slow` | 300ms | Modal |
| `standard` | `cubic-bezier(.4,0,.2,1)` | Mặc định |
| `decelerate` | `cubic-bezier(.215,.61,.355,1)` | Phần tử xuất hiện |

**Luật:**

1. **`transition-colors` hoặc liệt kê thuộc tính, không dùng `transition-all`** (đang có 49 chỗ). `transition-all` làm cả `box-shadow`, `width`, `padding` cũng chuyển động, gây giật khi layout đổi.
2. **Bỏ `hover:scale-[1.02]` trên nút** (9 chỗ). Nút phóng to làm chữ bên trong mờ đi một khung hình và đẩy các phần tử lân cận. Hover = đổi màu nền là đủ.
3. **`prefers-reduced-motion`**: đưa mọi duration về ~0, bỏ translate/scale, giữ fade. Hiện **không có** media query nào, mà `html { scroll-behavior: smooth }` và chấm `animate-pulse` ở hero chạy vô hạn.
4. **Sửa lỗi:** `animate-in fade-in slide-in-from-*` ở [LanguageSelector.tsx:39](src/components/LanguageSelector.tsx#L39) và [FloatingSocialChat.tsx:23](src/components/FloatingSocialChat.tsx#L23) **không chạy**, vì project không cài `tailwindcss-animate`. Tương tự, `animate-fadeIn` ở [AuthModal.tsx:105](src/components/AuthModal.tsx#L105) không được định nghĩa ở đâu cả. Hoặc cài plugin, hoặc thay bằng keyframe tự viết trong `tailwind.config.ts`.

---

## 8. Thành phần

Hiện chỉ có `GlassCard` là component dùng chung; 48 thẻ `<button>` được viết tay, mỗi nơi một bộ class. Đây là nguồn gốc của phần lớn sự không nhất quán. v1 định nghĩa 5 thành phần nền (xem trực tiếp trong `design-preview.html`):

### Button

| Biến thể | Nền | Chữ | Viền | Hover |
| --- | --- | --- | --- | --- |
| `primary` | brand-600 | trắng | — | brand-700 |
| `secondary` | slate-100 | slate-900 | slate-300 | slate-200 |
| `ghost` | trong suốt | slate-700 | — | slate-100 |
| `danger` | red-700 | trắng | — | red-800 |

Cỡ: `sm` 36px · `md` 44px · `lg` 52px. Bo góc `md`. Chữ `label` (14/600). Icon 16px, cách chữ 8px.
Focus: `shadow-focus` qua `:focus-visible`. Disabled: opacity .5 + `cursor-not-allowed`, không đổi màu khi hover. Loading: spinner thay icon, giữ nguyên bề rộng.

### Input

Cao 44px, bo `md`, nền trắng, viền `border.input` (3.50:1). Focus: viền brand-600 + `shadow-focus`. **Không dùng `focus:outline-none` nếu không có vòng focus thay thế.** Hiện 12 chỗ bỏ outline (`AuthModal`, `ChangePasswordCard`, `MyOrdersPageClient`, `AdminPortalPageClient`) chỉ đổi màu viền, nên người dùng bàn phím khó thấy đang ở ô nào.

### Card

Nền trắng, viền `border.subtle`, bo `lg`, padding 24, bóng `sm` → `md` khi hover (nếu bấm được). Đổi tên `GlassCard` → `Card` và bỏ prop `glow: 'magenta'` (prop này không làm gì cả).

### Badge

Pill, chữ `caption`, padding 4×10, bộ ba màu trạng thái. **Tối đa 2 huy hiệu trong một nhóm thị giác.** Hero hiện có 7 pill/huy hiệu.

### Modal

Bo `xl`, rộng tối đa 560, nền mờ `rgba(15,23,42,.45)` + blur 8px. Bắt buộc: đóng bằng Esc, khoá focus bên trong, trả focus về nút đã mở modal, `role="dialog"` + `aria-modal` + `aria-labelledby`.

---

## 9. Những gì bị loại bỏ

Các class sau trong `globals.css` **không được dùng ở bất kỳ đâu**. Chúng là di sản của một theme tối kiểu glassmorphism trước đây, và tên của chúng không còn đúng với thứ chúng vẽ ra:

`glass-panel`, `glass-panel-hover`, `titanium-glass`, `frosted-dark` (vẽ ra nền **trắng**), `glass-button`, `text-gradient-neon`, `text-gradient-gold`, `hero-grid-bg`, và khối biến `:root` `--apple-*`, `--bg-*`, `--text-*`.

Cũng loại khỏi `tailwind.config.ts`: `surface.*`, `brand.dark/gray/light/accent/emerald/amber`, `brand-gradient`, `dark-gradient`, `light-card-gradient`: không có chỗ nào gọi.

---

## 10. Áp dụng vào code

Thứ tự đề xuất, mỗi bước là một PR nhỏ và kiểm tra được bằng mắt:

1. **Token vào Tailwind.** Viết lại `theme.extend` từ `design-tokens.json` (`colors.brand.50–900`, `colors.neutral.450`, `borderRadius`, `boxShadow`, `fontSize` với line-height đi kèm). Đổi `brand.blue` → `#1E6BEB`. Cả 194 chỗ `*-brand-blue` đổi màu cùng lúc mà không phải sửa JSX.
2. **Dọn CSS chết** (mục 9) và thêm khối `prefers-reduced-motion`.
3. **Font qua `next/font`** (mục 3.1).
4. **Component `Button`, `Badge`, `Input`**, sau đó thay dần 48 thẻ `<button>`: trang chủ trước, admin sau.
5. **Quét lại bằng script:** `hover:bg-blue-600` → `hover:bg-brand-700`; `text-[10px]|text-[11px]` → `text-xs`; `text-slate-400` trên chữ → `text-slate-500`; `transition-all` → `transition-colors`.

Kiểm tra sau khi áp dụng: chạy lại `/design-system audit`. Mục tiêu: không còn hex hay class màu Tailwind mặc định trong JSX ngoài `ServiceIllustration`, và không còn chữ dưới 12px.
