# Quyết định thiết kế

Vân Kiếm là game mới trong Astra 3D Studio. Ưu tiên mô hình tỉ lệ người trưởng thành, kiếm thuật có thể quan sát từ mọi góc và treo máy. Đây là đồ họa kỳ ảo 3D cách điệu. Không quét khuôn mặt người thật. Bản này có 50 nhân vật điều khiển được và ba ải dùng chung sân đấu, thay đổi ánh sáng, màu đá, cây lá và hạt môi trường.

- Mã chạy dùng Three.js, WebGL 2 và mét theo trục Y hướng lên, Z dương hướng mặt trước. Bán kính di chuyển 7,35 m. Bộ điều khiển trong battle.js xử lý 60 bước mỗi giây mô phỏng. Lúc ẩn trang, game lưu trạng thái và khi trở lại tính linh thạch theo thời gian thực, tối đa 8 giờ.
- Chọn đồ giám để xem cận mặt, xoay, thử đòn và xuất trận bằng nhân vật đó. Công pháp và linh thạch dùng chung, không có giao dịch. Thử chiêu là động tác cơ bản. Đòn L trong trận mới là tuyệt kỹ diện rộng.
- Mỗi nhân vật có nguồn hình học trong characters.js và thông số bổ sung trong lineages.js, các bề mặt màu theo đỉnh, trọng số cứng theo khớp và vũ khí rời. Kỹ thuật này phù hợp với giáp, kém mềm hơn vải mô phỏng. GLB có 21 xương, gồm cả khớp gốc, tà áo, tóc và điểm gắn vũ khí. Các trâm và đồ trang sức nằm trong lưới của phần cơ thể tương ứng, chỉnh trong tệp nguồn.
- Pha chạm ở 42% thời lượng. Clip mẫu Strike dài 1 giây. Trong game đòn thường dài 0,56 giây, tuyệt kỹ 0,94 giây. Hệ thống gọi hiệu ứng và âm thanh từ sự kiện lúc chạm. Giữ bốn clip tại chỗ để mã trò chơi đảm nhiệm di chuyển.
- Cảnh tĩnh xa ở sơn môn và đồ giám được kết xuất lại khi đổi khung hình rồi làm mờ. Mô hình, nền đá trước mặt, hạt và bóng là các thành phần 3D trực tiếp. Khi vào trận máy quay tự do, game dựng lại toàn bộ cảnh. Các bản clay và wire tắt cảnh xa để dễ đọc nhân vật.
- Phân phối dưới dạng một tệp HTML tự chứa để chạy ngoại tuyến. Các mô hình GLB được chuyển từ cùng dữ liệu gốc để mở trong phần mềm 3D. Game không cần tải GLB rời.
