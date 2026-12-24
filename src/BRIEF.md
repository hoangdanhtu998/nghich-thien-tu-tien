# Vân Kiếm • Thiên Sơn

Game tu tiên 3D nguyên bản chạy ngoại tuyến trên máy tính. Trục Y hướng lên, đơn vị mét. Đồ họa hoạt hình 3D Trung Hoa, tỉ lệ người trưởng thành. Tập trung vào nhân vật có diện mạo, trang phục, phụ kiện và phong cách chiến đấu riêng. Ở cổng núi, ánh sáng sớm xuyên qua tán cây và mái điện. Trong trận, người chơi tự điều khiển hoặc cho nhân vật tiếp tục luyện công.

## Phạm vi bản chơi

50 nhân vật chơi được, ba nhóm đối thủ thường, ba trấn thủ. Mỗi ải có ba đợt, sau đó người chơi có thể luyện tiếp hoặc gọi trấn thủ. Cùng một nhân vật có thể xuất hiện ở phía đối thủ. Vòng ngọc dưới chân đánh dấu người chơi. Có góc theo nhân vật, toàn cảnh và cận chiến. Quay camera và xem nhân vật bằng cách kéo ngang.

## Hình học và kiểm tra

- world.js dựng núi, kiến trúc, cây, tầng mây, sân đá và ánh sáng môi trường.
- characters.js tạo từng nhân vật theo các điểm xoay có tên. export.mjs chuyển hình học sang glTF nhị phân có xương.
- stage.js, lighting.js và focus.js điều khiển góc nhìn, bóng và làm mờ cảnh xa. battle.js quản lý chiến đấu và tiến độ. motion.js thực hiện hiệu ứng khi nhận sự kiện.
- Thời gian t=0 là tư thế nghỉ. Ở t=1.42, nhân vật đến pha chạm của đòn mẫu. Truy vấn ?t=1.42&ui=0&pass=final cho cùng góc máy với clay và wire.
- Thử bản HTML một tệp trên Chromium không có mạng. Kiểm tra máy tính, bố cục điện thoại, lưu, nhận thưởng ngoại tuyến, chuyển sang điều khiển tay, nâng cấp, dùng tuyệt kỹ và thách đấu. Không coi tốc độ của trình duyệt mô phỏng là tốc độ GPU thật.
