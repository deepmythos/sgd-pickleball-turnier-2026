# SG Dietzenbach Pickleball — Turnier 2026

Trang web quản lý lịch thi đấu, ghi điểm trực tiếp, bảng xếp hạng tự động và vòng chung kết Gold & Silber cho giải **Pickleball Turnier 2026** (SG Dietzenbach Pickleball).  
Statische, offline-fähige Web-App zur Turnierverwaltung, Ergebniserfassung, Tabellenberechnung und Finalrunde (Gold & Silber).

## Tính năng chính / Funktionen

- **Tổng quan (Übersicht):** Tiến độ toàn giải, tình hình 4 sân (`Courts 1–4`), top dẫn đầu các bảng.
- **Lịch thi đấu (Spielplan):**
  - Desktop: **Bảng trực quan (Ma trận 15 lượt × 4 sân)** hỗ trợ **kéo thả** đổi chỗ trận đấu, chuyển ô trống và hoán đổi VĐV (khi đăng nhập Admin), cùng chế độ `Theo giờ` và `Theo sân`.
  - Mobile: Tự động chuyển sang giao diện Mobile với **Bottom Tab Bar**, bộ chuyển nhanh 4 sân, hiển thị đầy đủ tên VĐV, không cuộn ngang.
- **Bảng xếp hạng (Tabellen):** Tự động tính điểm cho 4 bảng (A–D, 40 VĐV, 60 trận) và **BXH tổng**, hỗ trợ tìm kiếm tiếng Việt không dấu.
- **Vòng chung kết (Finalrunde):** Phân nhánh **Gold** (`1–8`) & **Silber** (`9–16`, tùy chọn `BXH tổng` hoặc `Top 2/bảng`), tự ghép cặp `1+8`, `2+7`, `3+6`, `4+5`, bán kết → chung kết / tranh hạng 3 → Podium.
- **Luật điểm chuẩn (USAP Official Rulebook + Spielmodus):**
  - **Vorrunde:** 6 trận/VĐV, chạm **11**, cách **2 điểm**, tối đa **15**.
  - **Finalrunde:** Chạm **15**, cách **2 điểm**, tối đa **21**.
  - Hỗ trợ kiểm tra số nguyên, giới hạn trần, `Forfeit` (`11:0` / `15:0`) và `Retired` (tự tính điểm tối thiểu thắng cách 2).
- **Phân quyền 2 cấp (xác thực hoàn toàn phía máy chủ):**
  - **Chế độ xem:** Tự do theo dõi; ẩn toàn bộ nút thao tác quản trị.
  - **Admin:** Ghi/sửa/xóa điểm, thêm/sửa/xóa VĐV & lịch thi đấu, kéo thả trên bảng trực quan, chỉnh thông tin & quy tắc điểm, xem nhật ký.
  - **Admin chính:** Có thêm khung **Mật khẩu** (đổi mật khẩu cho cả 2 cấp qua `/api/auth`, nếu không bị khóa bởi env var) và **Dữ liệu** (xuất/nhập JSON, xuất CSV, xóa tỷ số, khôi phục dữ liệu gốc).
- **Bảo mật & Font nội bộ (Self-hosted):**
  - Font **Inter** được self-host dạng WOFF2 (`assets/fonts/inter-variable.woff2`), không gọi Google Fonts hay CDN ngoài.
  - Footer có liên kết **Bảo mật / Datenschutz** (mở modal song ngữ VI/DE; cần bổ sung thông tin liên hệ đơn vị chịu trách nhiệm dữ liệu trước khi vận hành chính thức).
- **In báo cáo A4 riêng (Druckbericht):** Chọn in phiếu lịch theo từng sân (đầy đủ tên VĐV + ô điểm), ma trận 4 sân, bảng xếp hạng, BXH tổng và vòng chung kết; hỗ trợ `In ngay`, `Xem trước` và `Tải HTML`.
- **Song ngữ:** Chuyển nhanh **VI / DE**.

## Cấu trúc dự án / Projektstruktur

```text
.
├── index.html                    # Giao diện chính & các modal
├── styles.css                    # Hệ thiết kế SG Dietzenbach (Blau-Weiß, desktop + mobile + print)
├── data.js                       # Dữ liệu gốc 4 bảng, 40 VĐV, 60 trận đấu & cấu hình mặc định
├── app.js                        # Logic state, tính điểm, BXH, chung kết, phân quyền, kéo thả, in A4
├── assets/
│   ├── fonts/
│   │   └── inter-variable.woff2  # Font Inter self-host (OFL-1.1, không tải từ Google Fonts)
│   └── sgd-pickleball-logo.jpg   # Logo chính thức SG Dietzenbach Pickleball
├── api/
│   ├── _auth.js                  # Helper xác thực phía máy chủ (scrypt, cookie HMAC, sanitize state)
│   ├── auth.js                   # GET/POST/PUT/DELETE /api/auth (phiên HttpOnly cookie)
│   └── state.js                  # GET/PUT /api/state (không trả/nhận hash mật khẩu)
├── .nojekyll                     # Hỗ trợ GitHub Pages tĩnh
└── .gitignore
```

## Chạy cục bộ / Lokal starten

Không cần cài đặt hay build step. Mở trực tiếp `index.html` bằng trình duyệt bất kỳ (hoạt động 100% offline qua `localStorage`).

## Lưu dữ liệu & Xác thực trên máy chủ (Vercel Functions + Vercel Blob)

Dữ liệu giải đấu và thông tin xác thực được tách riêng trên Vercel Blob (kho riêng tư `sgd-pickleball-state`): `state.json` (chỉ dữ liệu giải đấu, không chứa mật khẩu/hash) và `auth.json` (hash `scrypt` có salt ngẫu nhiên, phiên bản token & bí mật ký cookie).

- `GET /api/state` — tải trạng thái giải kèm `rev` (luôn loại bỏ `pwHash`/`superPwHash` nếu dữ liệu cũ còn sót).
- `PUT /api/state` — yêu cầu cookie phiên `HttpOnly; SameSite=Strict` hợp lệ từ `/api/auth` (đã bỏ hẳn cơ chế `X-Admin-Hash` và `pwHash`/`superPwHash` trong body); kiểm tra `Origin` cùng miền và `X-Base-Rev` để tránh ghi đè xung đột (`409`).
- `GET /api/auth` — kiểm tra trạng thái phiên đăng nhập hiện tại.
- `POST /api/auth` — đăng nhập bằng mật khẩu, máy chủ xác thực `timingSafeEqual` và cấp cookie `HttpOnly`.
- `PUT /api/auth` — đổi mật khẩu (chỉ **Admin chính**), lưu bằng `scrypt` vào `auth.json` và tăng version để thu hồi cookie cũ của vai trò đó.
- `DELETE /api/auth` — đăng xuất và xóa cookie phiên.

**Biến môi trường khuyến nghị trên Vercel:**
- `ADMIN_PASSWORD` hoặc `ADMIN_PW_HASH` (nhận `scrypt$<salt>$<hash>` hoặc SHA-256 cũ).
- `SUPER_ADMIN_PASSWORD` hoặc `SUPER_ADMIN_PW_HASH`.
- `SESSION_SECRET` (chuỗi ngẫu nhiên >= 32 ký tự để ký cookie phiên).
- Nếu chưa cấu hình env var và chưa có `auth.json`, máy chủ chỉ đọc hash cũ đã nằm sẵn trong `state.json` phía server (không đọc từ body client, không dùng mật khẩu mặc định hardcode) để chuyển đổi một lần sang `auth.json` + `scrypt` khi đăng nhập thành công. Nếu không có cả ba nguồn trên, `/api/auth` từ chối đăng nhập (`503`).
- Khuyến nghị cấu hình thêm rate limit ở tầng Vercel Firewall/WAF cho `/api/auth`.

> **Lưu ý:** nên đổi ngay mật khẩu nếu bản cũ từng dùng mật khẩu mặc định (vì hash mặc định trước đây nằm trong mã nguồn client) và sao lưu **JSON** định kỳ trong **Quản trị → Dữ liệu**.

## Triển khai / Deployment

- Repo: `deepmythos/sgd-pickleball-turnier-2026` (nhánh `main`).
- Vercel project: `sgd-pickleball-turnier-2026` (team `deep-vibe`), link với GitHub — mỗi lần push lên `main` sẽ tự build và deploy production tại https://sgd-pickleball-turnier-2026.vercel.app
- Serverless functions `api/state.js` và `api/auth.js` dùng biến môi trường `BLOB_READ_WRITE_TOKEN` do Blob store `sgd-pickleball-state` cấp.
- Nên thiết lập thêm `ADMIN_PASSWORD`, `SUPER_ADMIN_PASSWORD` và `SESSION_SECRET` trong Vercel Environment Variables.
- Chạy cục bộ kiểu tĩnh vẫn xem được giao diện (mở `index.html` hoặc serve bằng `python3 -m http.server`), nhưng đăng nhập Admin yêu cầu backend `/api/auth`.
- Chạy cục bộ kèm API: `npm install` rồi `vercel dev`.
