# Nghịch Thiên Tu Tiên

Game tu tiên 3D chạy ngoại tuyến trên trình duyệt (Chrome hoặc Edge có WebGL 2).

## Cấu trúc
- `public/index.html`: bản game đã build, một file tự chứa. Đây là file Cloudflare Worker phục vụ.
- `wrangler.toml`: cấu hình Worker `nghich-thien-tu-tien`, chỉ phục vụ thư mục `public`.
- `src/`: mã nguồn. Thư mục `models/` (khoảng 150 MB) không đưa vào repo.

## Build lại
Chạy trong thư mục `src` sau khi cài phụ thuộc Vite và Three.js, rồi cập nhật `public/index.html`.
