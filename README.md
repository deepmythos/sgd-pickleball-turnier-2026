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
- **Phân quyền 2 cấp (bảo vệ bằng SHA-256):**
  - **Chế độ xem:** Tự do theo dõi; ẩn toàn bộ nút thao tác quản trị.
  - **Admin:** Ghi/sửa/xóa điểm, thêm/sửa/xóa VĐV & lịch thi đấu, kéo thả trên bảng trực quan, chỉnh thông tin & quy tắc điểm, xem nhật ký.
  - **Admin chính:** Có thêm khung **Mật khẩu** (đổi mật khẩu cho cả 2 cấp) và **Dữ liệu** (xuất/nhập JSON, xuất CSV, xóa tỷ số, khôi phục dữ liệu gốc).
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
│   └── sgd-pickleball-logo.jpg   # Logo chính thức SG Dietzenbach Pickleball
├── .nojekyll                     # Hỗ trợ GitHub Pages tĩnh
└── .gitignore
```

## Chạy cục bộ / Lokal starten

Không cần cài đặt hay build step. Mở trực tiếp `index.html` bằng trình duyệt bất kỳ (hoạt động 100% offline qua `localStorage`).

## Lưu dữ liệu trên máy chủ (Vercel Functions + Vercel Blob)

Dữ liệu giải đấu được lưu tập trung trên Vercel Blob (kho riêng tư `sgd-pickleball-state`, file `state.json`) để mọi thiết bị dùng chung một bảng điểm:

- `GET /api/state` — tải trạng thái giải kèm `rev`.
- `PUT /api/state` — ghi trạng thái giải. Yêu cầu `X-Admin-Hash` khớp hash Admin đang có hiệu lực; kèm `X-Base-Rev` để tránh ghi đè thay đổi từ thiết bị khác (lệch revision → `409` kèm bản mới nhất).
- Trình duyệt vẫn cache trong `localStorage` để chạy offline / mở nhanh; khi online tự làm mới từ máy chủ mỗi 3 giây và báo trạng thái bằng chấm màu cạnh nút **VI/DE** (xanh = đã lưu, vàng = đang lưu, đỏ = mất kết nối / phiên Admin hết hiệu lực).
- Chỉ Admin mới ghi lên máy chủ; chế độ xem chỉ đọc và tự cập nhật khi bảng điểm thay đổi.
- Lần đầu sau khi nâng cấp: nếu máy chủ còn trống và trình duyệt Admin đã có dữ liệu trong `localStorage`, dữ liệu đó được tự động đẩy lên máy chủ.

> **Lưu ý:** phân quyền Admin là lớp kiểm tra phía trình duyệt (SHA-256) như thiết kế gốc; nên sao lưu **JSON** định kỳ trong **Quản trị → Dữ liệu** (Admin chính).

## Triển khai / Deployment

- Repo: `deepmythos/sgd-pickleball-turnier-2026` (nhánh `main`).
- Vercel project: `sgd-pickleball-turnier-2026` (team `deep-vibe`), link với GitHub — mỗi lần push lên `main` sẽ tự build và deploy production tại https://sgd-pickleball-turnier-2026.vercel.app
- Serverless function `api/state.js` dùng biến môi trường `BLOB_READ_WRITE_TOKEN` do Blob store `sgd-pickleball-state` cấp — không cần cấu hình thêm.
- Chạy cục bộ kiểu tĩnh vẫn được (mở `index.html` hoặc serve bằng `python3 -m http.server`): khi không có `/api/state`, ứng dụng lưu hoàn toàn bằng `localStorage`.
- Chạy cục bộ kèm API: `npm install` rồi `vercel dev`.
