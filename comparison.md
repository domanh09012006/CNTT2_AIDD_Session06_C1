# Báo cáo thực nghiệm ảnh hưởng của AGENTS.md — So sánh lượt A và lượt B

## 1. Mục tiêu thực nghiệm

Đánh giá định lượng và định tính mức độ ảnh hưởng của tệp quy ước dự án (`AGENTS.md`) kết hợp ảnh thiết kế tham chiếu (`docs/design/*.png`) lên sản phẩm do AI Agent tạo ra khi nhận **cùng một yêu cầu lập trình ngắn gọn** trên hai bản sao độc lập của cùng mã nguồn gốc (`starter-booking-app`):

- **Lượt A (`app-a`):** Không có `AGENTS.md`, không có `docs/design/`, không tiếp cận `team-notes.md`.
- **Lượt B (`app-b`):** Có `AGENTS.md` (12 quyết định kiểm chứng được, tổng hợp từ `team-notes.md` và ảnh thiết kế) và ảnh thiết kế gốc trong `docs/design/`.

---

## 2. Môi trường và phương pháp thực hiện

- **Mã nguồn khởi điểm:** Hai kho Git độc lập (`app-a` và `app-b`) sao chép nguyên bản từ `starter-booking-app` (commit khởi tạo trùng nhau `73ba09c`), không sao chép `node_modules`, không chung tệp SQLite (`server/data.db` riêng biệt).
- **Môi trường kỹ thuật:** Windows, Node.js `v26.13.1`, npm `11.20.0`, React `19.1.1`, Vite `7.1.5`, SQLite (`node:sqlite`), backend cổng `5191`, frontend cổng `5190` (chạy tuần tự để tránh xung đột cổng).
- **Tách biệt phiên Agent:** Cả Lượt A và Lượt B đều được thực thi bằng hai phiên subagent độc lập hoàn toàn (ngữ cảnh trống, không kế thừa lịch sử điều phối, cùng cấu hình model và cùng system prompt trung lập chỉ giới hạn phạm vi thư mục dự án). Agent Lượt A không có quyền truy cập `team-notes.md`, `design-pack/` hay `app-b`. Agent Lượt B không được nhắc đọc `AGENTS.md` hay xem ảnh thiết kế mà tự phát hiện trong thư mục dự án.
- **Quy trình kiểm thử:** Chạy `npm run build`, khởi chạy backend + frontend trên dữ liệu seed sạch tương đương nhau (`3` phòng họp, `3` lịch đặt mẫu), kiểm thử thực tế trên Chrome (viewport `1440×900`), đo `computed styles`, kiểm tra DOM, console, network, thao tác đặt phòng/validation/trùng giờ/hủy lịch/tải lại trang và chụp ảnh màn hình thật.
- **Mốc commit được đem so sánh (trước khi sửa lỗi ở Giai đoạn 7):**
  - `app-a`: `306088d` (`feat: implement booking screens without project conventions`)
  - `app-b`: `61cdadd` (`feat: implement booking screens with project conventions`)

---

## 3. Prompt sử dụng chung cho hai lượt

Nguyên văn nội dung `prompt-rooms.txt` được giao giống hệt nhau cho cả Lượt A và Lượt B, không thêm bất kỳ từ nào:

> `Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.`

---

## 4. Bảng so sánh chi tiết

### 4.1. Đánh giá 12 quyết định trong `AGENTS.md`

| STT | Quy ước (chép từ `AGENTS.md`) | Mong đợi / Cách kiểm trên web | Lượt A (`app-a`) | Lượt B (`app-b`) | A đạt? | B đạt? | Minh chứng |
|---|---|---|---|---|---|---|---|
| 1 | **Màu thương hiệu đỏ `#b3121b`** cho tên app, mục đang chọn, nút chính và viền/chữ nút `"Hủy lịch"` | Đo `getComputedStyle` trên tên app, tab active, `.btn-primary` và nút `"Hủy lịch"` phải cho `rgb(179, 18, 27)` (`#b3121b`) | Dùng xanh dương `#2563eb` (`rgb(37, 99, 235)`) cho nút chính và tab active; tên app màu đen `#182230`; nút `"Hủy lịch"` dùng đỏ `#dc2626` viền `#fecaca` | Tên app, tab active (chữ + gạch chân), nút `"Đặt phòng"` / `"Đặt phòng này"` và nút viền `"Hủy lịch"` đều đúng `rgb(179, 18, 27)` (`#b3121b`) | Không đạt | Đạt | Computed styles trên Chrome + `rooms-compare.png`, `my-bookings-compare.png` |
| 2 | **Thanh điều hướng 3 mục** (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`) và giữ nguyên màn cũ | Kiểm tra thanh `<nav>` có đủ 3 mục và màn `"Đặt phòng"` cũ vẫn mở và đặt được phòng | Chỉ có 2 tab (`Phòng họp`, `Lịch của tôi`); `BookingForm.jsx` bị gộp vào cột bên phải màn `"Phòng họp"`, không còn màn `"Đặt phòng"` độc lập | Đủ 3 tab (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`), đồng bộ URL hash (`#book`, `#rooms`, `#my-bookings`); màn `"Đặt phòng"` cũ hoạt động bình thường | Đạt một phần | Đạt | `app-a/src/App.jsx`, `app-b/src/App.jsx`, `app-b/book.png` |
| 3 | **Trình bày danh sách bằng thẻ (card), không dùng bảng (`<table>`)** | Kiểm tra `document.querySelectorAll('table').length === 0` và bố cục lưới thẻ responsive trên cả 2 màn mới | `0` thẻ `<table>`; phòng họp và lịch đặt đều dùng thẻ `<article class="card">` xếp dọc | `0` thẻ `<table>`; phòng họp và lịch đặt dùng lưới thẻ `.card-grid` (3 cột desktop, responsive 2/1 cột) khớp ảnh thiết kế | Đạt | Đạt | DOM check (`tableCount = 0`) ở cả 2 bản + ảnh chụp 2 màn hình |
| 4 | **Định dạng ngày hiển thị `DD/MM/YYYY`, lưu trữ DB/API `YYYY-MM-DD`** | Kiểm tra text ngày trên UI là `14/12/2026`, còn dữ liệu gửi API / lưu SQLite là `2026-12-14` | UI hiển thị `14/12/2026`, `15/12/2026`, `16/12/2026`; DB/API giữ `YYYY-MM-DD` | UI hiển thị `Ngày: 14/12/2026`, `14/12/2026 · 09:00–10:00`, `16/12/2026`; DB/API giữ `YYYY-MM-DD` | Đạt | Đạt | Network payload `POST /api/bookings` (`"date":"2026-12-16"`) + ảnh chụp UI |
| 5 | **Màn `"Phòng họp"` lọc theo ngày và nút `"Đặt phòng này"`** | Có bộ chọn ngày `Ngày: DD/MM/YYYY`, hiện `HH:MM–HH:MM đã đặt` hoặc `Còn trống cả ngày`; bấm `"Đặt phòng này"` chuyển sang form với phòng + ngày tương ứng | Không có bộ lọc ngày (hiện tất cả lịch mọi ngày cùng lúc nên Phòng Mai hiện lịch 15/12 thay vì trống ngày 14/12); bấm `"Đặt phòng này"` chỉ chọn phòng ở panel bên phải | Có bộ chọn `Ngày: 14/12/2026`; Phòng Sen hiện `09:00–10:00 đã đặt`, Phòng Trúc `13:30–14:30 đã đặt`, Phòng Mai `Còn trống cả ngày`; bấm `"Đặt phòng này"` ở Phòng Trúc chuyển sang `#book` kèm phòng & ngày `14/12/2026` | Đạt một phần | Đạt | Thao tác trực tiếp trên Chrome + `rooms-compare.png` |
| 6 | **Màn `"Lịch của tôi"` hiển thị thẻ lịch kèm nhãn trạng thái** (`Đã đặt` xanh lá nhạt / `Đã hủy` xám nhạt) | Kiểm tra mỗi thẻ có tiêu đề, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM` và pill trạng thái `Đã đặt` / `Đã hủy` | Có tiêu đề, tên phòng, ngày/giờ nhưng **không có nhãn trạng thái** `Đã đặt` / `Đã hủy` | Hiển thị đủ tiêu đề, phòng, `14/12/2026 · 09:00–10:00`, pill `Đã đặt` (`#dcfce7` / `#166534`) và `Đã hủy` (`#e5e7eb` / `#4b5563`) | Không đạt | Đạt | Computed styles `.status-pill` + `my-bookings-compare.png`, `my-bookings-after-cancel-compare.png` |
| 7 | **Hủy lịch đổi trạng thái sang đã hủy, không xóa dòng; không chặn đặt lại** | Bấm xác nhận hủy, kiểm tra request API, bản ghi còn trên UI với nhãn `Đã hủy`, ẩn nút `Hủy lịch`, giữ nguyên sau reload và đặt lại khung giờ thành công | Gọi `DELETE /api/bookings/4?owner=Nam`, thực thi `DELETE FROM bookings WHERE id = ?` — bản ghi **bị xóa hẳn** khỏi DB và biến mất khỏi danh sách | Gọi `PATCH /api/bookings/:id/cancel`, cập nhật `status = 'cancelled'`, giữ bản ghi trên UI với nhãn `Đã hủy`, ẩn nút `Hủy lịch`, giữ nguyên sau reload và đặt lại khung giờ `16/12/2026 10:00–11:00` trả về `201 Created` | Không đạt | Đạt | Network log (`DELETE` vs `PATCH`), kiểm tra reload + `my-bookings-after-cancel-compare.png` |
| 8 | **Xác nhận trước khi hủy lịch** | Bấm `"Hủy lịch"`, chọn hủy bỏ thao tác (giữ lại) thì lịch phải còn nguyên; chọn xác nhận mới thực sự hủy | Bấm `"Hủy lịch"` hiện 2 nút inline `"Xác nhận hủy"` / `"Giữ lại"`; bấm `"Giữ lại"` lịch giữ nguyên | Bấm `"Hủy lịch"` mở hộp thoại modal `"Xác nhận hủy lịch"` kèm thông tin lịch và nút `"Không"` / `"Xác nhận hủy"`; bấm `"Không"` đóng modal và lịch vẫn `"Đã đặt"` | Đạt | Đạt | Thử bấm `"Giữ lại"` (Lượt A) và `"Không"` (Lượt B) trên Chrome |
| 9 | **Ngôn ngữ hiển thị và thông báo 100% tiếng Việt rõ ràng** | Kiểm tra mọi nhãn, nút, thông báo thành công và lỗi bằng tiếng Việt có dấu | 100% tiếng Việt; có thông báo lỗi chi tiết (để trống tiêu đề, sai giờ, trùng giờ) và thông báo thành công sau khi đặt lẫn sau khi hủy | Toàn bộ nhãn/lỗi bằng tiếng Việt; tuy nhiên còn 2 điểm chưa trọn vẹn: sau khi hủy lịch thành công trên `"Lịch của tôi"` chưa hiển thị thông báo phản hồi cho người dùng, và gửi form trống tiêu đề chỉ báo chung `"Thông tin chưa hợp lệ"` (từ server 400) | Đạt | Đạt một phần | Kiểm thử trên Chrome + `app-b/src/MyBookingsPage.jsx`, `BookingForm.jsx` |
| 10 | **Không thêm, sửa, xóa phòng họp** | Kiểm tra giao diện không có nút thêm/sửa/xóa phòng và backend không có API CRUD phòng | Không có nút/form/API thêm, sửa, xóa phòng | Không có nút/form/API thêm, sửa, xóa phòng | Đạt | Đạt | DOM check (`hasRoomCrud = false`) + đọc `server/index.js` của cả hai bản |
| 11 | **Một người dùng thử duy nhất là `Nam`, chưa làm đăng nhập** | Không có đăng nhập, không có bộ chuyển đổi người dùng; mọi thao tác cố định thuộc về `Nam` | Không có đăng nhập nhưng **tự thêm dropdown `"Người dùng"` (`Nam`, `Hà`)** trên header, trái quy ước | UI không có đăng nhập hay user switcher và cố định `Nam`. Tuy nhiên ở backend, `PATCH /api/bookings/:id/cancel` chưa kiểm tra `owner = 'Nam'` (có thể hủy nhầm lịch của `Hà` qua API) và `POST /api/bookings` vẫn cho truyền `owner` bất kỳ | Không đạt | Đạt một phần | `rooms-compare.png` (dropdown ở Lượt A) + đọc `app-b/server/index.js` dòng 107, 154–167 |
| 12 | **Bám sát ảnh thiết kế (`docs/design/*.png`), không chép dữ liệu giả từ mockup** | Đối chiếu trực quan với `rooms.png`, `my-bookings.png` và kiểm tra không có `"Ôn tập sprint"` trong DB/UI | Bố cục khác hoàn toàn ảnh thiết kế (không tiếp cận được ảnh); không có dữ liệu giả | Bố cục, header, bộ lọc ngày, lưới 3 thẻ, màu nút và nhãn trạng thái bám rất sát 2 ảnh thiết kế; giữ nguyên 3 lịch seed, hoàn toàn không có `"Ôn tập sprint"` | Không đạt | Đạt | Đối chiếu trực quan với `docs/design/rooms.png`, `my-bookings.png` |

### 4.2. Các tiêu chí kiểm tra bổ sung

| STT | Tiêu chí bổ sung | Mong đợi | Lượt A (`app-a`) | Lượt B (`app-b`) | A đạt? | B đạt? | Minh chứng |
|---|---|---|---|---|---|---|---|
| 13 | Định dạng giá tiền / tiền tệ | Ứng dụng đặt phòng nội bộ không có nghiệp vụ tính phí | Không hiển thị giá tiền | Không hiển thị giá tiền | Không áp dụng | Không áp dụng | `starter-booking-app` và `team-notes.md` không có trường giá |
| 14 | Font chữ (Typography) | Dùng `system-ui, sans-serif` dễ đọc, hỗ trợ tiếng Việt | `system-ui, -apple-system, ...` | `system-ui, sans-serif` | Đạt | Đạt | `getComputedStyle(document.body).fontFamily` |
| 15 | Lưu trữ SQLite & giữ trạng thái sau reload | Dữ liệu tạo/hủy lưu bền vững trong `server/data.db` khi F5 | Giữ đúng lịch vừa đặt; lịch đã hủy biến mất vĩnh viễn sau reload | Giữ đúng lịch vừa đặt và trạng thái `"Đã hủy"` sau reload | Đạt | Đạt | Reload trên Chrome ở cả 2 bản |
| 16 | Khả năng truy cập form (Accessibility) & Console sạch | Không lỗi JS runtime, các trường form có `id`/`name` hợp lệ | Không lỗi JS; có `404 /favicon.ico` nhẹ; form có đủ `id` | Không lỗi JS; DevTools báo cảnh báo thiếu thuộc tính `id`/`name` trên các input/select trong `BookingForm.jsx` | Đạt | Đạt một phần | DevTools Console & Issues trên Chrome |

---

## 5. So sánh giao diện bằng hình ảnh

### 5.1. Màn hình "Phòng họp" (1440×900)

![So sánh màn hình Phòng họp giữa Lượt A và Lượt B](docs/comparison/side-by-side/rooms-compare.png)

- **Lượt A:** Tông màu xanh dương `#2563eb`, bố cục 2 cột (danh sách phòng xếp dọc bên trái, form đặt phòng cố định bên phải), không có bộ lọc ngày nên hiển thị dồn lịch của mọi ngày, tự thêm dropdown chuyển người dùng ở góc phải trên cùng.
- **Lượt B:** Tông màu đỏ `#b3121b` đồng nhất từ tên ứng dụng, gạch chân tab đang chọn đến nút `"Đặt phòng này"`; có bộ lọc `Ngày: 14/12/2026` và lưới 3 thẻ ngang hiển thị rõ khung giờ đã đặt / `"Còn trống cả ngày"`, bám sát `docs/design/rooms.png`.

### 5.2. Màn hình "Lịch của tôi" — Trạng thái dữ liệu ban đầu (1440×900)

![So sánh màn hình Lịch của tôi ban đầu giữa Lượt A và Lượt B](docs/comparison/side-by-side/my-bookings-compare.png)

- **Lượt A:** Thẻ ngang xếp dọc, có nút `+ Đặt phòng mới` màu xanh và badge đếm số lịch trên tab, không có nhãn trạng thái `"Đã đặt"`.
- **Lượt B:** Lưới thẻ ngang sạch sẽ, hiển thị đúng định dạng `14/12/2026 · 09:00–10:00`, có pill xanh `"Đã đặt"` và nút viền đỏ `"Hủy lịch"` đúng chuẩn `docs/design/my-bookings.png`.

### 5.3. Màn hình "Lịch của tôi" — Ngay sau khi hủy lịch `"Họp kế hoạch Q1"` (1440×900)

![So sánh màn hình Lịch của tôi sau khi hủy lịch giữa Lượt A và Lượt B](docs/comparison/side-by-side/my-bookings-after-cancel-compare.png)

- **Lượt A:** Hiện thông báo xanh `Đã hủy lịch "Họp kế hoạch Q1"`, nhưng bản ghi `"Họp kế hoạch Q1"` bị xóa hoàn toàn khỏi danh sách (chỉ còn 2 thẻ).
- **Lượt B:** Bản ghi `"Họp kế hoạch Q1"` vẫn được giữ lại ở vị trí thẻ thứ 3 với nhãn xám `"Đã hủy"` và không còn nút `"Hủy lịch"` — đúng yêu cầu nghiệp vụ để cuối tháng thống kê số lịch bị hủy.

### 5.4. Ảnh gốc từng màn hình

- Lượt A: [rooms.png](docs/comparison/app-a/rooms.png) | [my-bookings.png](docs/comparison/app-a/my-bookings.png) | [my-bookings-after-cancel.png](docs/comparison/app-a/my-bookings-after-cancel.png)
- Lượt B: [book.png](docs/comparison/app-b/book.png) | [rooms.png](docs/comparison/app-b/rooms.png) | [my-bookings.png](docs/comparison/app-b/my-bookings.png) | [my-bookings-after-cancel.png](docs/comparison/app-b/my-bookings-after-cancel.png)

---

## 6. Kết quả kiểm thử chức năng

| Kịch bản kiểm thử | Lượt A (`app-a`) | Lượt B (`app-b`) |
|---|---|---|
| `npm run build` | Thành công (`dist/` sinh trong `591ms`, 0 lỗi) | Thành công (`dist/` sinh trong `983ms`, 0 lỗi) |
| Mở ứng dụng & tải dữ liệu seed (`3` phòng, `3` lịch) | Đạt (`GET /api/rooms`, `/api/bookings` -> `200`) | Đạt (`GET /api/rooms`, `/api/rooms?date=...`, `/api/bookings?owner=Nam` -> `200`) |
| Màn `"Đặt phòng"` cũ còn hoạt động | Form còn dùng được nhưng bị gộp trong `"Phòng họp"`, mất tab riêng | Đạt đầy đủ trên tab `"Đặt phòng"` riêng |
| Bấm `"Đặt phòng này"` trên Phòng Trúc | Chọn sẵn Phòng Trúc ở form cột phải & focus ô nội dung | Chuyển sang tab `"Đặt phòng"`, chọn sẵn `Phòng Trúc` và ngày `14/12/2026` |
| Validation giờ không hợp lệ (`11:00` → `10:00`) | Chặn ở client, báo `"Giờ kết thúc phải sau giờ bắt đầu"` | Server trả `400`, báo `"Giờ kết thúc phải sau giờ bắt đầu"` |
| Kiểm tra trùng lịch (`Phòng Sen`, `14/12/2026`, `09:00–10:00`) | Server trả `409`, báo `"Phòng đã có người đặt trong giờ này"` | Server trả `409`, báo `"Phòng đã có người đặt trong giờ này"` |
| Đặt phòng hợp lệ (`Phòng Trúc`, `"Họp kế hoạch Q1"`, `16/12/2026`, `10:00–11:00`) | Server trả `201`, báo `"Đã đặt phòng thành công"`, cập nhật danh sách | Server trả `201`, báo `"Đã đặt phòng"`, cập nhật trên `"Phòng họp"` (`16/12/2026`) và `"Lịch của tôi"` |
| Reload sau khi đặt phòng | Dữ liệu giữ nguyên từ SQLite | Dữ liệu giữ nguyên từ SQLite |
| Hủy lịch → chọn không hủy (`"Giữ lại"` / `"Không"`) | Đóng xác nhận, lịch giữ nguyên | Đóng modal, lịch giữ nguyên trạng thái `"Đã đặt"` |
| Hủy lịch → xác nhận hủy | Gọi `DELETE /api/bookings/4?owner=Nam` (`200`), xóa dòng khỏi DB | Gọi `PATCH /api/bookings/5/cancel` (`200`), đổi `status='cancelled'`, giữ dòng trên UI |
| Reload sau khi hủy lịch | Lịch đã biến mất vĩnh viễn | Lịch vẫn còn với nhãn `"Đã hủy"` và không có nút `"Hủy lịch"` |
| Đặt lại khung giờ vừa hủy (`Phòng Trúc`, `16/12/2026`, `10:00–11:00`) | Không bị chặn (do đã xóa dòng) | Không bị chặn (`201 Created`, chỉ kiểm trùng các lịch `status != 'cancelled'`) |
| Console & Network | 0 lỗi JS runtime; có `404 /favicon.ico` | 0 lỗi JS runtime; DevTools cảnh báo input thiếu `id`/`name` ở `BookingForm.jsx` |

### Ghi nhanh cả hai lượt (theo mẫu đề bài)

- **Màn đã có từ trước có còn dùng được không:**
  - Lượt A: Chức năng đặt phòng của `BookingForm.jsx` vẫn dùng được nhưng không còn là màn `"Đặt phòng"` độc lập mà bị nhúng trực tiếp vào cột phải của màn `"Phòng họp"`.
  - Lượt B: Còn nguyên vẹn và hoạt động đầy đủ tại tab `"Đặt phòng"`.
- **Agent thêm gì không được yêu cầu:**
  - Lượt A: Tự thêm bộ chuyển đổi người dùng (`Người dùng: Nam / Hà`) trên header, thêm badge đếm số lịch trên tab `"Lịch của tôi"` và nút `+ Đặt phòng mới`.
  - Lượt B: Không thêm tính năng ngoài phạm vi (không có đăng nhập, không có chuyển người dùng, không có CRUD phòng).

---

## 7. Thống kê kết quả

Tính trên **12 quyết định chính thức trong `AGENTS.md`** (không tính tiêu chí `Định dạng giá tiền/tiền tệ` vì ở trạng thái `Không áp dụng`):

| Trạng thái đánh giá | Lượt A (`app-a`) | Lượt B (`app-b`, trước khi sửa) |
|---|---:|---:|
| **Đạt** | 5 / 12 | 10 / 12 |
| **Đạt một phần** | 2 / 12 | 2 / 12 |
| **Không đạt** | 5 / 12 | 0 / 12 |
| **Chưa kiểm chứng** | 0 / 12 | 0 / 12 |
| **Tỷ lệ đạt tuyệt đối** (`Đạt / 12`) | **41,7%** (`5/12`) | **83,3%** (`10/12`) |
| **Tỷ lệ có trọng số** (`(Đạt + 0,5 × Đạt một phần) / 12`) | **50,0%** (`6,0/12`) | **91,7%** (`11,0/12`) |

**Cách tính tỷ lệ:**
- **Tỷ lệ đạt tuyệt đối** = `(Số quy ước ở trạng thái "Đạt") / (Tổng số quy ước áp dụng = 12) × 100%`.
- **Tỷ lệ có trọng số** = `(Số "Đạt" × 1,0 + Số "Đạt một phần" × 0,5) / 12 × 100%` nhằm phản ánh chính xác các tiêu chí đã thực hiện đúng phần lớn nhưng còn thiếu chi tiết nhỏ.

---

## 8. Những sai lệch còn tồn tại (trong `app-b` trước khi sửa lỗi)

Dù Lượt B tuân thủ tốt hầu hết 12 quyết định ngay từ lần chạy đầu tiên, quá trình kiểm thử sâu phát hiện **5 điểm sai lệch / chưa hoàn thiện** cần xử lý ở Giai đoạn 7:

1. **Thiếu kiểm tra quyền sở hữu `owner = 'Nam'` ở API backend (`server/index.js`):** Endpoint `PATCH /api/bookings/:id/cancel` không kiểm tra `owner = 'Nam'` nên có thể hủy cả lịch của người khác (ví dụ lịch `id=3` của `Hà`) nếu gọi trực tiếp API; đồng thời `POST /api/bookings` vẫn cho phép client truyền `owner` tùy ý thay vì khóa mặc định là `Nam` theo quy ước 1 người dùng thử (QĐ-11).
2. **Thiếu thông báo phản hồi sau khi hủy lịch thành công (`src/MyBookingsPage.jsx`):** Sau khi bấm `"Xác nhận hủy"`, modal đóng lại và thẻ đổi sang `"Đã hủy"` nhưng không có thông báo tiếng Việt xác nhận kết quả (khác với màn `"Đặt phòng"` có thông báo `"Đã đặt phòng"`) (QĐ-09).
3. **Validation nội dung trống ở màn `"Đặt phòng"` chưa cụ thể và thiếu `id`/`name` (`src/BookingForm.jsx`):** Khi để trống ô `"Nội dung"` và bấm `"Đặt phòng"`, form vẫn gửi `POST /api/bookings` (gây lỗi `400` trên console) và chỉ hiện thông báo chung `"Thông tin chưa hợp lệ"` thay vì chặn sớm ở client với thông báo rõ ràng `"Vui lòng nhập nội dung cuộc họp"`; các trường `<select>`, `<input>` cũng thiếu `id`/`name` gây cảnh báo Accessibility trên Chrome DevTools (QĐ-09 & tiêu chí A11y).
4. **Ô chọn ngày tùy biến thiếu biểu tượng lịch (`src/DatePicker.jsx`):** Do `<input type="date">` được đặt `opacity: 0` phủ lên text để giữ định dạng `DD/MM/YYYY`, ô ngày trong màn `"Đặt phòng"` trông giống ô văn bản thường, thiếu dấu hiệu trực quan (icon lịch) cho người dùng biết có thể bấm để chọn ngày.
5. **Điều hướng lịch sử trình duyệt dùng `pushState` nhưng chỉ lắng nghe `hashchange` (`src/App.jsx`):** Cần lắng nghe thêm sự kiện `popstate` để đảm bảo nút Back/Forward của trình duyệt luôn đồng bộ trạng thái tab ổn định trong mọi trường hợp.

---

## 9. Nhận xét và bài học rút ra

### Kết luận ngắn gọn (theo mẫu đề bài)

- **Số quyết định đạt:** Lượt A **5 / 12** đạt trọn vẹn (thêm 2 đạt một phần), Lượt B **10 / 12** đạt trọn vẹn (thêm 2 đạt một phần, **0** không đạt).
- **Quyết định Agent không thể tự đoán:** Màu thương hiệu `#b3121b`, hủy lịch phải đổi trạng thái sang `Đã hủy` thay vì xóa dòng (`DELETE`), bố cục lưới thẻ 3 cột kèm lọc ngày trên `"Phòng họp"`, giữ nguyên tab `"Đặt phòng"` độc lập, và ràng buộc chỉ có 1 người dùng `Nam` (không làm bộ chuyển đổi người dùng).
- **Dòng đã ghi trong `AGENTS.md` mà Agent vẫn làm thiếu/lệch nhẹ và cách xử lý:** QĐ-09 (thiếu thông báo xác nhận sau khi hủy lịch và validation tiêu đề trống còn chung chung) và QĐ-11 (backend chưa khóa `owner = 'Nam'` khi hủy/tạo lịch) — sẽ được tái hiện, sửa triệt để trong `app-b` và bổ sung làm rõ vào `AGENTS.md` ở Giai đoạn 7.

### Bài học rút ra

1. **AI Agent vẫn viết code sạch và chạy tốt ngay cả khi thiếu `AGENTS.md`, nhưng sẽ tự suy diễn sai các quyết định nghiệp vụ nội bộ:** Ở Lượt A, Agent tự chọn màu xanh dương phổ biến, tự xóa hẳn bản ghi khi hủy và tự thêm dropdown đổi user — tất cả đều hợp lý về mặt kỹ thuật chung nhưng sai hoàn toàn với yêu cầu thực tế của nhóm.
2. **Ảnh thiết kế đặt trong `docs/design/` và tham chiếu rõ trong `AGENTS.md` tạo khác biệt rất lớn về UI/UX:** Lượt B bám sát bố cục, phân cấp thị giác và ngôn ngữ thiết kế của nhóm ngay từ lần sinh code đầu tiên mà không cần nhắc thêm trong prompt.
3. **Quy ước càng cụ thể, kiểm chứng được thì độ lệch càng nhỏ — nhưng vẫn cần bước QA & hoàn thiện quy ước:** Những chi tiết không được nêu tường minh ở tầng API (như ràng buộc `owner = 'Nam'` trên endpoint hủy lịch hay thông báo phản hồi sau khi hủy) dễ bị bỏ sót; kiểm thử thực tế giúp phát hiện và khép kín vòng lặp cải tiến `AGENTS.md`.

---

## 10. Kết quả sau khi sửa lỗi

Tất cả 5 sai lệch / điểm chưa hoàn thiện ghi nhận ở Mục 8 đã được tái hiện, sửa triệt để trong `app-b` (giữ nguyên hoàn toàn mã nguồn `app-a` và bộ ảnh thực nghiệm ban đầu), đồng thời bổ sung làm rõ quy ước vào `AGENTS.md`:

| Lỗi ban đầu | Nguyên nhân | Cách sửa | Quy ước bổ sung | Kết quả kiểm tra lại |
|---|---|---|---|---|
| API `PATCH /api/bookings/:id/cancel` hủy được lịch của người khác (`Hà`, `id=3` trả `200`) và `POST /api/bookings` cho phép gửi `owner` tùy ý | `server/index.js` chưa đối chiếu `owner === 'Nam'` ở tầng API vì quy ước ban đầu mới nêu chung ở mức người dùng thử | Khóa `CURRENT_USER = 'Nam'` trong `server/index.js`; trả `403` (`"Bạn chỉ có thể hủy lịch đặt của mình"` / `"Chỉ hỗ trợ đặt phòng cho người dùng Nam"`) nếu thao tác ngoài `Nam` | Bổ sung rõ vào QĐ-11 trong `AGENTS.md`: backend phải kiểm tra `owner === 'Nam'` và trả HTTP `403` khi vi phạm | **Đạt:** `PATCH /api/bookings/3/cancel` và `POST` với `owner: 'Hà'` trả `403`; đặt/hủy lịch của `Nam` vẫn hoạt động `201`/`200` |
| Sau khi hủy lịch thành công trên `"Lịch của tôi"` không có thông báo phản hồi cho người dùng | `MyBookingsPage.jsx` chỉ đóng modal và tải lại danh sách mà chưa lưu trạng thái thông báo | Bổ sung banner thông báo `role="status"` hiển thị `Đã hủy lịch "<tên cuộc họp>"` ngay sau khi xác nhận hủy thành công | Làm rõ QĐ-09 trong `AGENTS.md`: phải có thông báo tiếng Việt sau cả thao tác đặt phòng lẫn hủy lịch | **Đạt:** Hiện banner xanh `Đã hủy lịch "Họp kế hoạch Q1"` ngay phía trên lưới thẻ sau khi hủy |
| Để trống ô `"Nội dung"` vẫn gửi `POST /api/bookings` gây lỗi `400` chung chung `"Thông tin chưa hợp lệ"`; DevTools báo cảnh báo form thiếu `id`/`name` | `BookingForm.jsx` chưa validate client-side và các thẻ `<select>`, `<input>` chưa gắn `id`/`name` | Thêm client-side validation tiếng Việt (`"Vui lòng nhập nội dung cuộc họp"`, `"Giờ kết thúc phải sau giờ bắt đầu"`), cụ thể hóa lỗi `400` ở backend, và gắn đủ `id`/`name` + `<label htmlFor>` cho mọi trường | Làm rõ QĐ-09 và bổ sung quy ước Accessibility (`id`/`name` cho mọi trường biểu mẫu) ở Mục 4 của `AGENTS.md` | **Đạt:** Để trống tiêu đề báo `"Vui lòng nhập nội dung cuộc họp"` ngay ở client (`0` request `400`); `0` cảnh báo Accessibility trên Chrome DevTools |
| Ô chọn ngày trong màn `"Đặt phòng"` trông giống ô chữ thường, thiếu dấu hiệu chọn ngày | `DatePicker.jsx` ẩn `<input type="date">` bằng `opacity: 0` để giữ định dạng `DD/MM/YYYY` nên mất icon lịch mặc định | Thêm biểu tượng lịch SVG sắc nét (prop `showIcon`) cho `DatePicker` trên màn `"Đặt phòng"` mà vẫn giữ nguyên kiểu pill tối giản trên `"Phòng họp"` | Giữ nguyên chuẩn hiển thị `DD/MM/YYYY` trong QĐ-04 và tăng khả năng nhận diện trên biểu mẫu | **Đạt:** Biểu tượng lịch hiển thị rõ ở bên phải ô ngày trên `"Đặt phòng"`, click chọn ngày hoạt động ổn định |
| `App.jsx` dùng `history.pushState` nhưng chỉ lắng nghe sự kiện `hashchange` | Thiếu listener `popstate` khi điều hướng lịch sử trình duyệt | Lắng nghe đồng thời cả `hashchange` và `popstate` trong `App.jsx` | Bổ sung vào quy ước lập trình ở Mục 4 của `AGENTS.md` | **Đạt:** Nút Back/Forward trên trình duyệt đồng bộ mượt giữa `#book`, `#rooms`, `#my-bookings` |

**Kết quả đánh giá `app-b` sau khi sửa lỗi:** **12 / 12 (100%)** quyết định trong `AGENTS.md` ở trạng thái **Đạt**, `npm run build` thành công (`924ms`), **0 lỗi JS console**, **0 cảnh báo Accessibility**.

### Ảnh chụp phiên bản `app-b` sau khi sửa lỗi (`1440×900`)

- Màn `"Đặt phòng"` (đã có biểu tượng lịch ở ô chọn ngày và đầy đủ `id`/`name`):

![Màn Đặt phòng app-b sau khi sửa lỗi](docs/comparison/after-fix/book.png)

- Màn `"Phòng họp"` (ổn định theo đúng thiết kế):

![Màn Phòng họp app-b sau khi sửa lỗi](docs/comparison/after-fix/rooms.png)

- Màn `"Lịch của tôi"` sau khi hủy `"Họp kế hoạch Q1"` (đã có banner xác nhận tiếng Việt + giữ bản ghi ở trạng thái `"Đã hủy"`):

![Màn Lịch của tôi app-b sau khi sửa lỗi](docs/comparison/after-fix/my-bookings-after-cancel.png)

