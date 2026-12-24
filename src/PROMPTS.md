# Vân Kiếm • Cách chơi, skill và prompt

## Chơi ngay

Mở Van-Kiem.html trong Chrome hoặc Edge có WebGL 2. Khi đã tải tệp, chơi được cả lúc ngắt mạng. Nếu trình xem tệp không hiện 3D, mở bằng trình duyệt trên máy có bật tăng tốc đồ họa. Lần đầu có thể cần vài giây để dựng mô hình.

- Chọn **Vào sơn môn** để chơi Diệp Thanh Y. Trong **Đồ giám nhân vật**, chọn người bằng hai mũi tên, kéo ngang để xoay, bấm **Cận mặt**, **Thử chiêu** hoặc **Xuất trận**. Dùng con lăn để phóng to.
- **Tự chiến** mặc định bật. Sau ba đợt, chọn **Thách đấu trấn thủ** để mở ải tiếp theo hoặc để nhân vật tiếp tục kiếm linh thạch. Không tự gọi trấn thủ. Khi gặp vòng đỏ, rời vòng trước khi nó đầy.
- **WASD** hoặc phím mũi tên di chuyển. **J** chém, **K** lướt, **L** tung tuyệt kỹ, **U** tu luyện, **C** đổi góc máy, **Esc** tạm dừng. Kéo sân để xoay góc nhìn. Bấm xuống sân để chém theo hướng chỉ. Trên màn hình cảm ứng có cần di chuyển và các nút kỹ năng.
- **Tu luyện** nâng Kiếm ý, Hộ mạch và Tụ khí. Cứ bốn lần tăng cấp thì đột phá một cảnh giới, tối đa Luyện Hư. Dùng chung công pháp giữa các nhân vật.
- Dữ liệu lưu cục bộ trên trình duyệt. Không đổi vị trí tệp nếu muốn tiếp tục dùng cùng bản lưu. Khi vắng mặt, nhận 9, 18 hoặc 32 linh thạch mỗi phút theo ải cao nhất đã mở, tối đa tám giờ. Khi mở lại bắt đầu từ đợt đầu của ải. Không đồng bộ giữa các máy.

## Phần đã mang từ Vạn Kiếp Tu Tiên

- **B** hoặc **Đạo đồ** mở sáu môn phái và 200 tầng cảnh giới. Chọn môn phái độc lập với ngoại hình. Mỗi tầng cần đủ tu vi và thời gian tĩnh tu, theo công thức gốc. Các bậc nâng công pháp ở nút Tu luyện vẫn tính riêng.
- **Bí các** cho phép trang bị 3 chiêu trong 170 chiêu của môn phái. Phím **1, 2, 3** hoặc chạm nút tương ứng để ra chiêu. Cũng có thể giữ **Shift** và gõ chuỗi sáu phím hiển thị của chiêu đã trang bị. Phím cách nhau từ 65 đến 460 mili giây. Ba ô dùng chung hồi chiêu. Một lần đánh tốn 6 linh lực. **G** kích nổ khôi lỗi.
- **M** thay đổi giữa đi bộ, ngự kiếm, Bạch Hổ, Huyết Diễm Hổ và Thanh Long. Tọa kỵ có hình học 3D và tăng tốc trong sân đấu. Chưa có di chuyển trên bản đồ tự do.
- **Nhân quả** ghi kỳ ngộ, quyết định và kết quả về sau. Mỗi năm trong thế giới là 30 phút, thời hạn tự chọn 4 giờ. Linh thảo rơi khi hạ địch. Dùng Đạo đồ để luyện đan, hồi máu và linh lực.
- Ở màn hình chính, **Nhập tiến độ cũ** đọc tệp JSON của vankiep-save hoặc đối tượng chứa trường save. Xem trước tầng, môn phái và linh thạch rồi mới xác nhận. Có thể quay lại chính nút đó để khôi phục bản trước khi nhập. Các chỉ số được chuyển gồm tầng, lượng luyện tập, tu vi, linh thạch, đan, thảo, môn phái, một phần chỉ số nhân quả, chiêu đã học và số địch đã hạ nếu cao hơn. Còn giữ nâng cấp công pháp và ải của bản mới. Không đọc thông tin đăng nhập hoặc tự truy cập dữ liệu máy chủ. Chỉ dùng tệp của chính bạn.
- Mã trò chơi cũ được tích hợp cục bộ. Không có kết nối máy chủ, tài khoản, PvP, xếp hạng trực tuyến hay đồng bộ lưu từ xa. Nhân vật dùng 7 bộ khung hình thể cơ sở và 43 thiết kế biến thể. Mỗi người có GLB, thiết lập khuôn mặt, áo, phụ kiện, tên và thông số tuyệt kỹ riêng. Một số chuyển động và hình dáng hiệu ứng được dùng chung.

## Công cụ đã dùng

| Skill | Công việc |
| --- | --- |
| `$astra-3d-studio` | Dựng cảnh gốc, chọn góc máy, ánh sáng và kiểm tra các bản màu, đất sét, lưới |
| `$game-character-3d` | Tỉ lệ người trưởng thành, khuôn mặt, phục trang, gắn vũ khí, rig, xuất GLB và góc nhìn |
| `$playwright` | Kiểm tra bằng trình duyệt và chụp khung hình của bản ngoại tuyến |
| `audiogen:generate-audio` | Tạo chất liệu âm thanh cho môi trường và chiến đấu |

Kho [Astra 3D Studio](https://github.com/0xCodez/astra-3d-studio) nằm trong outputs/astra-3d-studio. Mã dự án ở work/van-kiem bên trong kho này. Bộ công cụ hỗ trợ quy trình dựng hình. Việc cài đặt không bao gồm tài khoản hoặc quyền truy cập model khác.

## Prompt để tiếp tục từ bản này

> Dùng $astra-3d-studio và $game-character-3d, mở dự án work/van-kiem trong Astra 3D Studio. Giữ bản lưu van-kiem.vo-cuc.2 và tương thích bản van-kiem.studio.1, trục Y hướng lên, mét, tỉ lệ người trưởng thành, lối chơi treo máy và chiến đấu tay. Đọc BRIEF.md, REFERENCES.md và QA.md. Trước khi thêm người, dựng một mẫu có khuôn mặt khác biệt rõ ở chính diện, 45 độ và nghiêng, thiết kế kiểu tóc, trang sức, chất liệu và vũ khí riêng. Kiểm tra áo khi chạy, bàn tay nắm kiếm, bóng chân, mái điện sau đầu, chi tiết da và mắt. Đổi khung cảnh theo địa hình từng ải. Dùng cùng sự kiện chạm đòn để phát hiệu ứng hình và tiếng. Xuất GLB có xương và clip Idle, Run, Strike, Dash. Mở lại GLB và kết xuất tám góc cách 45 độ, cận mặt và ba pha ra đòn. Dùng $playwright kiểm tra HTML khi ngắt mạng, ôn lại ba ải, lưu tiến độ và giới hạn thưởng tám giờ. Giao HTML một tệp, ảnh thử, mã nguồn và bảng thay đổi. Nêu rõ những gì chưa kiểm chứng.

## Xuất lại từ mã nguồn

Chạy các lệnh dưới đây từ thư mục gốc astra-3d-studio đã cài phụ thuộc. Nếu giải nén trên máy khác, đặt lại thư mục work/van-kiem vào một bản cài Astra có Three.js 0.187.0, Vite 8 và Playwright. Đặt biến ASTRA_CHROME trỏ đến Chrome Headless Shell nếu máy không dùng trình duyệt mặc định của Playwright. Tạo thư mục renders nếu chưa có. build.mjs ghi HTML vào Nang-cap trong thư mục cha của kho. Bản bảy nhân vật giữ nguyên tên tệp ở thư mục gốc.

```powershell
node work/van-kiem/balance.mjs
node work/van-kiem/legacy-test.mjs
node work/van-kiem/build.mjs
node work/van-kiem/export.mjs
node work/van-kiem/turn.mjs
node work/van-kiem/sheets.mjs
node work/van-kiem/check.mjs
```

Mô hình GLB dùng màu đỉnh và vật liệu PBR gần đúng. Nhập bằng trình đọc glTF 2.0, bật hiển thị vật liệu và chọn một trong bốn clip. Mỗi đỉnh đi theo một xương. Vũ khí là đối tượng rời dưới Blade_socket. VFX, điều khiển và WAV thuộc về game, không nhúng trong GLB. Ảnh 01–08 là góc trực giao 0° đến 315°, 09 là cận mặt, 10–12 là lấy đà, chạm và thu kiếm. Ảnh lấy trực tiếp từ cùng một GLB, không cần dựng lại bằng quét ảnh.
