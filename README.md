# Nguyễn Thanh Duy — Personal Portfolio

Không gian giới thiệu cá nhân và tổng hợp các dự án về web, ứng dụng desktop, bảo mật và hạ tầng cloud của **Nguyễn Thanh Duy** (sinh viên Công nghệ thông tin tại UTH TP.HCM).

## Điểm nổi bật

- **Màn hình Intro**: Hiệu ứng chữ bay, khối công nghệ 3D nổi và thanh tiến độ chuyển mượt vào trang chính.
- **Thẻ cá nhân 3D**: Mô phỏng dây đeo vật lý, ánh kim phản xạ môi trường, hỗ trợ kéo thả và bấm để lật mặt sau.
- **Giới thiệu & Hành trình**: Ảnh đại diện hiệu ứng soi X-ray theo con trỏ chuột cùng sơ đồ các chặng học tập.
- **Tech Stack**: Mạng lưới 14 kỹ năng từ frontend, backend, cơ sở dữ liệu (MySQL, SQL) đến hệ thống, C++, Docker và cloud kết nối bằng dây SVG phát sáng.
- **Dự án & Chi tiết**: Bộ lọc theo danh mục, bố cục nổi bật cho dự án tiêu biểu và cửa sổ xem thông tin chi tiết từng sản phẩm.
- **Listening Room**: Trình phát nhạc nền tích hợp sẵn 3 giai điệu đa sắc thái (Sôi động, Nhẹ nhàng, Truyền cảm hứng).

## Liên kết

- **Website**: [thanhduynt06.vercel.app](https://thanhduynt06.vercel.app/)
- **GitHub**: https://github.com/ThanhDuy-2006
- **Email**: nguyenthanhduy.mhd@gmail.com

## Phát triển và kiểm tra

```sh
npm ci
npm run dev
```

`npm run check` chạy ESLint, kiểm tra định dạng, build và kiểm thử Playwright.
Máy Windows dùng Chrome đã cài; CI cài Chromium trước khi chạy E2E. Nếu chưa có browser trên máy khác, chạy `npx playwright install chromium` và điều chỉnh `channel` trong cấu hình khi cần.

- Gói 3D được tải riêng sau khi intro kết thúc; giao diện, bộ lọc và dialog không phụ thuộc việc tải xong Three.js.
- Mobile giảm độ phân giải render, hạn chế chuyển động nền và tần suất render lúc nghỉ. Cảnh dừng khi ra ngoài vùng nhìn hoặc tab bị ẩn.
- Dialog chi tiết hỗ trợ Tab/Shift+Tab, Escape, chặn tương tác nền và trả focus về nút mở.
- PhoneStore có liên kết video lấy từ repo; TCP Chat và GameHub hiển thị sơ đồ có sẵn, được ghi nhãn riêng.
- Workflow chặn triển khai GitHub Pages nếu lint, định dạng, build hoặc E2E thất bại; lưu trace/ảnh kiểm thử khi có lỗi.

Chưa có benchmark trên điện thoại thật; kích thước bundle không thay thế phép đo thời gian tải hoặc FPS.
