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

## Triển khai lên GitHub Pages / Deployment

1. Tạo repository mới trên GitHub và đẩy mã nguồn lên nhánh `main`.
2. Vào **Settings → Pages → Build and deployment**.
3. Chọn **Source: Deploy from a branch**, **Branch: `main` / `/ (root)`**, nhấn **Save**.

> **Lưu ý dữ liệu & bảo mật:** Ứng dụng lưu dữ liệu cục bộ trên trình duyệt (`localStorage`). Nên sao lưu file **JSON** định kỳ trong mục **Quản trị → Dữ liệu** (Admin chính) để dự phòng hoặc chuyển dữ liệu sang thiết bị khác.
