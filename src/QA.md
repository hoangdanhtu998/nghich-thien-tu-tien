# Kiểm tra Vân Kiếm

Đây là kiểm tra nội bộ. Chưa có nhóm độc lập chấm hình hoặc chạy thử trên GPU máy người chơi.

## Trình duyệt và điều khiển

- Bản dựng một tệp được chạy bằng URL tệp cục bộ trong Chromium Headless Shell 160, SwiftShader, chặn mạng. Kiểm tra bằng Playwright ở 1240 × 775, 360 × 780 và 1120 × 700, tỉ lệ điểm ảnh 1. check.mjs điều khiển bước khung hình để bắt đúng sự kiện. Không dùng các lần chạy này làm số đo FPS.
- Mở sơn môn, xem chính diện, cận mặt, đổi nhân vật, thử kiếm, vào trận, tắt và bật Tự chiến, nâng Kiếm ý, hạ 15 đối thủ ở ải đầu, gọi Trúc Ẩn, đổi camera, tạm dừng và trở về. Sau khi tải lại còn nâng cấp cấp 1, 15 đối thủ đã hạ và 127 linh thạch. Chọn nhân vật số 50 bằng nút Xuất trận trên giao diện hẹp. Chụp cảnh hai trấn thủ còn lại bằng cách đặt trạng thái kiểm thử trực tiếp.
- Đủ 7 WAV nhúng trong bản phát hành. Sau khi vào trận, cả 7 phần tử media báo readyState 4, thời lượng hợp lệ. Đã ghi nhận đồng hồ chạy của gió, chém, va chạm, lướt và tuyệt kỹ. Chưa nghe thử để đánh giá cân bằng âm lượng hay độ trễ loa.

## Trận đấu và nhân vật

- balance.mjs kiểm tra 50 nhân vật × 3 ải. Dùng cấp công pháp [0,0,0], [5,3,2] và [10,7,6] tương ứng, không phải một lần chơi liên tục. Cả 150 lần đều vượt ba đợt và hạ trấn thủ, không tính thời gian kiếm tài nguyên nâng cấp. Đã thử lướt, hồi kỹ năng, thất bại trong chế độ tay và giới hạn tám giờ khi vắng mặt.
- Đã sửa lỗi thiếu sự kiện nút Tự chiến, địch thứ tám không có loại ở ải III, đầu gối xuyên qua áo dài trong tư thế thử, tên trấn thủ che mặt và dấu rời ở tiêu đề tiếng Việt.
- 50 GLB được đọc lại bằng GLTFLoader. Kiểm tra 21 xương, lưới có màu đỉnh và trọng số, vũ khí có tên, bốn clip và độ dịch chuyển của điểm gắn kiếm ở pha 0,42. Điểm gắn kiếm dịch chuyển trên 220 mm trong tất cả các tệp. Bộ kiểm thử lấy 61 mẫu trên mỗi đòn. Điểm thấp nhất khoảng 10 mm dưới mặt sàn.
- Kết xuất trực tiếp 12 ảnh cho mỗi mô hình từ GLB ở 896 × 1120. 8 góc toàn thân, cận mặt và 3 pha đánh. Kiểm tra tự động mép bốn phía cho các ảnh toàn thân và đánh, phát hiện trường hợp mũi kiếm dài bị cắt và đã chỉnh lại khung. Đã xem đồ giám, một số góc chi tiết, cận mặt, tư thế ra đòn và cảnh chiến đấu. Chưa kiểm tra thủ công từng điểm ảnh của mọi khung.

## Astra

Cùng khung ở 1,42 giây, 1056 × 660, camera (0, 1.28, 4.37), FOV dọc 33°. Các bản màu, đất sét và lưới đều có cờ finite, grounded và inFrame. Diệp Thanh Y có 17 lưới và 91.100 tam giác. Điểm thấp nhất tại pha này là −9 mm. So sánh hai lần chụp riêng van-proof-d và van-proof-e cho kết quả giống từng byte ở từng bản. Cảnh xa ẩn trong hai bản kỹ thuật. Mật độ lưới cao nên các chi tiết nhỏ nhìn giống mảng đặc khi thu nhỏ.

## Giới hạn

Mô hình 3D cách điệu, không phải bản quét người thật. Có thể còn chỗ vải, tóc và giáp giao nhau khi xoay góc sát người hoặc lướt nhanh. Đây là rig trọng số cứng và chuyển động theo khớp, chưa có mô phỏng vải vật lý hoặc biểu cảm mặt. Shader trò chơi và cách thể hiện màu đỉnh trong GLB có thể khác nhau. Chưa thử nhập GLB trong Blender, chưa đo FPS phần cứng hay thử trực tiếp trên điện thoại thật. Khi chạy WebGL bằng phần mềm, khung hình có thể chậm. Hiện có 50 nhân vật và ba biến thể môi trường của cùng một đấu trường.

Thử mở trực tiếp Van-Kiem.html không có tham số gỡ lỗi ở 860 × 540, ngoại tuyến, để trình duyệt tự chạy khung hình. Đã bấm Vào sơn môn, chờ đối thủ đầu có thanh máu rồi nhấn Esc. Giao diện báo Đợt 1 / 3, Tự chiến bật và hộp Tạm dừng mở. Trình duyệt không báo lỗi JavaScript hay shader trong lần thử này.

## Tích hợp Vạn Kiếp Tu Tiên

legacy-test.mjs kiểm tra 1.020 cấu hình chiêu và chuỗi phím, đánh thử chiêu đầu của cả sáu hệ, chuyển dữ liệu JSON mẫu, lên một tầng và nhận hệ quả của kỳ ngộ. check.mjs kiểm tra Đạo đồ, Bí các, phím 1, bốn tư thế ngự kiếm và cưỡi thú qua phím M, chọn nhân vật số 50, chạy ngoại tuyến và lưu. Các ảnh mô hình gồm 400 ảnh toàn thân trực giao, 50 cận mặt và 150 tư thế chiêu mẫu. Chưa thử tệp lưu thực tế từ tài khoản người dùng. Chưa có kiểm tra riêng với toàn bộ 1.020 chiêu trong tất cả tình huống chiến đấu.

Bản đồ dùng cùng nền kiến trúc cho 3 ải. Có 7 mẫu hình thể và 43 biến thể với thiết lập bổ sung. Tọa kỵ giữ dáng điệu cách điệu của bản cũ. Nhân vật đứng trên thú, chưa có tư thế ngồi và điều chỉnh bàn chân theo yên.
