# AGENTS.md — Quy ước dự án Đặt phòng họp

## 1. Tổng quan dự án & công nghệ

- **Mục tiêu:** Ứng dụng web nội bộ hỗ trợ xem phòng họp, đặt phòng họp và quản lý lịch đã đặt.
- **Frontend:** React 19 (`react`, `react-dom`), Vite 7 (`@vitejs/plugin-react`), chạy tại `http://localhost:5190` và proxy `/api` sang `http://localhost:5191`.
- **Backend:** Node.js HTTP server (`node:http`) tại `http://localhost:5191`, cơ sở dữ liệu SQLite tích hợp (`node:sqlite`, lưu tại `server/data.db`).
- **Cấu trúc thư mục chính:**
  - `index.html`: trang gốc tiếng Việt (`lang="vi"`).
  - `src/`: mã nguồn giao diện React (`main.jsx`, `BookingForm.jsx`, `styles.css` và các màn hình bổ sung).
  - `server/`: `db.js` (khởi tạo schema & dữ liệu mẫu) và `index.js` (REST API `/api/*`).
  - `docs/design/`: ảnh thiết kế tham chiếu cho hai màn hình mới (`docs/design/rooms.png`, `docs/design/my-bookings.png`).

---

## 2. 12 quyết định bắt buộc (kiểm chứng trực tiếp trên web)

1. **Màu thương hiệu đỏ `#b3121b`:** Tên ứng dụng `"Đặt phòng họp"`, mục điều hướng đang chọn (chữ và đường gạch chân bên dưới), nút hành động chính (`"Đặt phòng"`, `"Đặt phòng này"`), và viền/chữ của nút `"Hủy lịch"` phải dùng đúng mã màu `#b3121b`.
2. **Thanh điều hướng 3 mục và giữ nguyên màn cũ:** Thanh điều hướng trên cùng gồm đúng 3 mục theo thứ tự: `"Đặt phòng"`, `"Phòng họp"`, `"Lịch của tôi"`. Màn `"Đặt phòng"` cũ (`BookingForm.jsx`) vẫn phải truy cập và hoạt động bình thường.
3. **Danh sách trình bày bằng thẻ (card), không dùng bảng:** Mọi danh sách phòng họp và danh sách lịch đặt trên mọi màn hình phải hiển thị dạng lưới thẻ (responsive trên di động), tuyệt đối không dùng thẻ `<table>`.
4. **Định dạng ngày hiển thị `DD/MM/YYYY`, lưu trữ `YYYY-MM-DD`:** Mọi ngày hiển thị cho người dùng trên giao diện phải theo dạng ngày/tháng/năm (ví dụ `14/12/2026`). Trong SQLite và payload API vẫn giữ định dạng ISO `YYYY-MM-DD` (ví dụ `2026-12-14`).
5. **Màn `"Phòng họp"` lọc theo ngày và nút `"Đặt phòng này"`:** Hiển thị bộ chọn ngày (định dạng hiển thị `Ngày: DD/MM/YYYY`) và các thẻ phòng gồm: tên phòng, `Sức chứa: <n> người`, các khung giờ đã đặt còn hiệu lực trong ngày đang chọn (`HH:MM–HH:MM đã đặt`) hoặc `"Còn trống cả ngày"` nếu không có lịch hiệu lực; bấm nút `"Đặt phòng này"` sẽ chọn sẵn phòng đó để đặt (chuyển sang màn `"Đặt phòng"` với phòng đã được chọn sẵn và ngày tương ứng).
6. **Màn `"Lịch của tôi"` hiển thị thẻ lịch kèm nhãn trạng thái:** Mỗi thẻ lịch của `Nam` hiển thị tiêu đề cuộc họp, tên phòng, ngày giờ dạng `DD/MM/YYYY · HH:MM–HH:MM`, và nhãn trạng thái dạng pill: `"Đã đặt"` (tông xanh lá nhạt) hoặc `"Đã hủy"` (tông xám nhạt).
7. **Hủy lịch chỉ đổi trạng thái sang đã hủy, không xóa dòng:** Khi hủy lịch, backend cập nhật trạng thái bản ghi trong bảng `bookings` (ví dụ cột `status` từ `'active'` sang `'cancelled'`), tuyệt đối không dùng `DELETE` để xóa bản ghi khỏi DB. Lịch đã hủy vẫn hiển thị trong `"Lịch của tôi"` với nhãn `"Đã hủy"`, không còn nút `"Hủy lịch"`, và không chặn việc đặt trùng khung giờ sau đó.
8. **Xác nhận trước khi hủy lịch:** Khi bấm nút `"Hủy lịch"`, giao diện phải hỏi lại xác nhận từ người dùng trước khi thực hiện hủy; nếu người dùng từ chối/đóng xác nhận thì lịch giữ nguyên trạng thái `"Đã đặt"`.
9. **Ngôn ngữ hiển thị và thông báo hoàn toàn bằng tiếng Việt:** Toàn bộ tiêu đề, nhãn, nút bấm, trạng thái, thông báo thành công (sau khi đặt phòng lẫn sau khi hủy lịch) và thông báo lỗi cụ thể (như để trống nội dung, giờ kết thúc không sau giờ bắt đầu, trùng lịch) phải viết bằng tiếng Việt có dấu, rõ ràng; chặn lỗi nhập liệu cơ bản ở client trước khi gửi API.
10. **Không thêm, sửa, xóa phòng họp:** Danh sách phòng do bộ phận hành chính quản lý cố định; ứng dụng không cung cấp giao diện hay API để tạo mới, chỉnh sửa hoặc xóa phòng họp.
11. **Một người dùng thử duy nhất là `Nam`, chưa làm đăng nhập:** Không tạo màn hình đăng nhập và không thêm bộ chuyển đổi người dùng (user switcher); mọi thao tác đặt phòng và danh sách `"Lịch của tôi"` cố định dùng `owner = 'Nam'`. Ở backend, API tạo lịch và hủy lịch phải kiểm tra `owner === 'Nam'` (từ chối bằng HTTP `403` nếu thao tác trên lịch không thuộc `Nam`).
12. **Tham chiếu ảnh thiết kế nhưng không chép dữ liệu giả từ mockup:** Bám sát bố cục và thành phần trực quan trong `docs/design/rooms.png` và `docs/design/my-bookings.png`, nhưng tuyệt đối không chép tên lịch/dữ liệu giả trong ảnh mockup (ví dụ `"Ôn tập sprint"`) vào mã nguồn hoặc dữ liệu seed của DB.

---

## 3. Quy chuẩn giao diện & tham chiếu ảnh thiết kế

- **Ảnh tham chiếu bắt buộc đọc trước khi dựng UI:**
  - Màn `"Phòng họp"`: `docs/design/rooms.png`
  - Màn `"Lịch của tôi"`: `docs/design/my-bookings.png`
- **Bố cục & phong cách trực quan theo ảnh thiết kế:**
  - Header nền trắng, viền dưới mảnh, căn trái gồm tên ứng dụng `"Đặt phòng họp"` màu `#b3121b` in đậm và 3 mục điều hướng ngang; mục đang chọn có chữ màu `#b3121b` và gạch chân `#b3121b`.
  - Nền trang xám rất nhạt; các thẻ nội dung nền trắng, bo góc, viền mảnh, xếp theo lưới thẻ ngang (3 cột trên màn hình rộng, tự xuống dòng trên màn hình nhỏ).
  - Font chữ: giữ `system-ui, sans-serif` như `src/styles.css`.
  - Nút chính (`"Đặt phòng"`, `"Đặt phòng này"`): nền đặc `#b3121b`, chữ trắng in đậm, bo góc.
  - Nút `"Hủy lịch"`: dạng viền (outline) nền trắng, viền và chữ màu `#b3121b`, chỉ hiển thị trên lịch đang có trạng thái `"Đã đặt"`.
  - Ứng dụng không có chức năng tính phí/giá tiền nên không hiển thị đơn vị tiền tệ.

---

## 4. Quy ước mã nguồn, dữ liệu & những điều không được thay đổi

- **Quy ước lập trình:** Dùng React functional components (`.jsx`), ESM (`"type": "module"`), không cài thêm thư viện ngoài không cần thiết nếu React và Node chuẩn đáp ứng đủ. Mọi trường nhập liệu trong biểu mẫu (`input`, `select`) phải có thuộc tính `id` và `name` liên kết với `<label htmlFor>` để đảm bảo khả năng truy cập (Accessibility). Khi điều hướng bằng `history.pushState`, cần lắng nghe cả `hashchange` và `popstate`.
- **Dữ liệu & API:**
  - Giữ nguyên 3 phòng seed (`Phòng Sen` 6 người, `Phòng Trúc` 10 người, `Phòng Mai` 20 người) và 3 lịch seed ban đầu trong `server/db.js`.
  - Khi bổ sung cột trạng thái (như `status TEXT NOT NULL DEFAULT 'active'`) vào bảng `bookings`, phải tương thích cả với DB mới lẫn DB đã tồn tại (migration an toàn nếu cần).
  - Kiểm tra trùng lịch khi `POST /api/bookings` chỉ xét các lịch chưa bị hủy (`status != 'cancelled'`).
  - Các API mới nên đặt dưới `/api/*`, trả về JSON với mã HTTP đúng ngữ nghĩa (`200`, `201`, `400`, `404`, `409`) và thông báo lỗi tiếng Việt trong trường `error`.
- **Những điều không được thay đổi:**
  - Không đổi cổng mặc định (`5190` cho Vite, `5191` cho API) và cấu hình proxy `/api` trong `vite.config.js`.
  - Không xóa bỏ luồng đặt phòng của màn `"Đặt phòng"` ban đầu.
  - Không thêm tính năng ngoài phạm vi (đăng nhập, chuyển người dùng, quản lý CRUD phòng).

---

## 5. Chạy dự án, kiểm thử & điều kiện hoàn thành

- **Lệnh chạy:**
  - Backend: `npm run server`
  - Frontend: `npm run dev`
  - Build kiểm tra: `npm run build`
- **Điều kiện hoàn thành:**
  - `npm run build` chạy thành công không lỗi.
  - Backend và frontend khởi chạy ổn định, không có lỗi console hay lỗi API ngoài ý muốn.
  - Dữ liệu đặt phòng và trạng thái sau khi hủy phòng được lưu trong SQLite và giữ nguyên sau khi tải lại trang.
  - Cả 3 màn hình (`"Đặt phòng"`, `"Phòng họp"`, `"Lịch của tôi"`) đáp ứng đầy đủ 12 quyết định ở Mục 2.
