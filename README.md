# Ứng dụng Đặt phòng họp — Thực nghiệm đánh giá hiệu quả `AGENTS.md`

## 1. Giới thiệu dự án

Dự án **Đặt phòng họp** là ứng dụng web nội bộ hỗ trợ nhân viên:
- Xem danh sách phòng họp, sức chứa và khung giờ đã đặt theo từng ngày (**Phòng họp**).
- Tạo lịch đặt phòng mới kèm kiểm tra hợp lệ và chống trùng khung giờ (**Đặt phòng**).
- Xem danh sách lịch đã đặt của mình và hủy lịch theo quy trình xác nhận, giữ lại lịch sử ở trạng thái **"Đã hủy"** (**Lịch của tôi**).

Repository này (`app-b`) là bản hoàn chỉnh của bài thực nghiệm **Session 06: Cùng một lời giao, trước và sau khi có quy ước**, bao gồm đầy đủ mã nguồn, tệp quy ước [`AGENTS.md`](AGENTS.md), ảnh thiết kế gốc trong [`docs/design/`](docs/design/), ảnh chụp đối chiếu trong [`docs/comparison/`](docs/comparison/) và báo cáo phân tích [`comparison.md`](comparison.md).

---

## 2. Mục tiêu bài thực nghiệm

So sánh trực tiếp kết quả do AI Agent triển khai khi nhận **cùng một yêu cầu ngắn gọn nguyên văn** trên hai phiên bản độc lập từ cùng mã nguồn khởi đầu (`starter-booking-app`):
- **Lượt A (`app-a`):** Không có `AGENTS.md` và không có ảnh thiết kế tham chiếu.
- **Lượt B (`app-b`):** Có `AGENTS.md` (12 quyết định cụ thể, kiểm chứng được từ ghi chú nhóm) và ảnh thiết kế tham chiếu trong `docs/design/`.

Qua đó đo lường mức độ tuân thủ nghiệp vụ, giao diện và chất lượng kỹ thuật khi dự án được chuẩn hóa quy ước cho AI Agent.

---

## 3. Công nghệ sử dụng

- **Frontend:** React 19 (`react`, `react-dom`), Vite 7 (`@vitejs/plugin-react`), CSS thuần responsive.
- **Backend:** Node.js HTTP server (`node:http`).
- **Cơ sở dữ liệu:** SQLite tích hợp trong Node.js (`node:sqlite`, tệp dữ liệu cục bộ `server/data.db`).

---

## 4. Hướng dẫn cài đặt và chạy dự án

### Yêu cầu môi trường
- Node.js phiên bản có hỗ trợ `node:sqlite` (khuyến nghị Node.js 22.5+ hoặc 24+/26+; đã kiểm thử trên Node.js `v26.13.1`).
- npm (`11.x` trở lên).

### Cài đặt thư viện

```bash
npm install
```

### Chạy Backend API (cổng `5191`)

```bash
npm run server
```

API chạy tại `http://localhost:5191` và tự động khởi tạo tệp SQLite `server/data.db` kèm 3 phòng họp mẫu (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`) và 3 lịch đặt mẫu.

### Chạy Frontend (cổng `5190`)

Mở một terminal khác và chạy:

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:5190`. Vite đã cấu hình proxy `/api` trỏ sang `http://localhost:5191`.

### Build kiểm tra production

```bash
npm run build
```

---

## 5. Cấu trúc thư mục

```text
app-b/
├── AGENTS.md                        # Quy ước dự án (12 quyết định kiểm chứng được)
├── comparison.md                    # Báo cáo so sánh chi tiết Lượt A vs Lượt B & kết quả sau sửa lỗi
├── README.md                        # Tài liệu giới thiệu và hướng dẫn chạy dự án
├── index.html                       # Trang HTML gốc (lang="vi")
├── package.json                     # Khai báo scripts và dependencies
├── vite.config.js                   # Cấu hình Vite & proxy /api -> localhost:5191
├── server/
│   ├── db.js                        # Khởi tạo SQLite, migration cột status & dữ liệu mẫu
│   └── index.js                     # REST API: /api/rooms, /api/bookings, /api/bookings/:id/cancel
├── src/
│   ├── main.jsx                     # Điểm khởi chạy React
│   ├── App.jsx                      # Thanh điều hướng 3 tab & đồng bộ lịch sử URL
│   ├── BookingForm.jsx              # Màn "Đặt phòng" (kế thừa & chuẩn hóa từ bản gốc)
│   ├── RoomsPage.jsx                # Màn "Phòng họp" (lọc ngày, lưới thẻ phòng, đặt phòng nhanh)
│   ├── MyBookingsPage.jsx           # Màn "Lịch của tôi" (thẻ lịch, nhãn trạng thái, modal xác nhận hủy)
│   ├── DatePicker.jsx               # Component chọn ngày hiển thị DD/MM/YYYY, giá trị YYYY-MM-DD
│   ├── dateUtils.js                 # Hằng số người dùng mặc định & hàm định dạng ngày
│   └── styles.css                   # Hệ thống giao diện theo màu thương hiệu #b3121b
└── docs/
    ├── design/                      # Ảnh thiết kế gốc của nhóm
    │   ├── rooms.png
    │   └── my-bookings.png
    └── comparison/                  # Bằng chứng ảnh chụp thực tế ở viewport 1440x900
        ├── app-a/                   # Ảnh chụp Lượt A (không có AGENTS.md)
        ├── app-b/                   # Ảnh chụp Lượt B (có AGENTS.md, trước sửa lỗi)
        ├── side-by-side/            # Ảnh ghép ngang so sánh trực quan Lượt A và Lượt B
        └── after-fix/               # Ảnh chụp app-b sau khi sửa các sai lệch ở Giai đoạn 7
```

---

## 6. Tài liệu chính của bài thực nghiệm

- **Quy ước dự án cho AI Agent:** [AGENTS.md](AGENTS.md)
- **Báo cáo so sánh chi tiết & kiểm thử:** [comparison.md](comparison.md)

---

## 7. Hình ảnh minh họa so sánh Lượt A và Lượt B

### Màn hình "Phòng họp"

![So sánh màn hình Phòng họp](docs/comparison/side-by-side/rooms-compare.png)

### Màn hình "Lịch của tôi" sau khi hủy lịch `"Họp kế hoạch Q1"`

![So sánh màn hình Lịch của tôi sau khi hủy lịch](docs/comparison/side-by-side/my-bookings-after-cancel-compare.png)

---

## 8. Kết luận ngắn gọn

- Khi **không có `AGENTS.md`** (Lượt A), AI Agent vẫn dựng được ứng dụng chạy tốt nhưng tự suy diễn sai nhiều quy ước nội bộ (chọn màu xanh `#2563eb` thay vì đỏ `#b3121b`, dùng `DELETE` xóa hẳn lịch thay vì đổi trạng thái `"Đã hủy"`, bỏ tab `"Đặt phòng"` riêng và tự thêm bộ chuyển đổi người dùng), đạt **5/12 (41,7%)** tiêu chí tuyệt đối (**50,0%** có trọng số).
- Khi **có `AGENTS.md` và `docs/design/`** (Lượt B), AI Agent tự phát hiện và tuân thủ sát thiết kế lẫn nghiệp vụ ngay từ lần chạy đầu tiên với **10/12 (83,3%)** tiêu chí đạt trọn vẹn và **0** tiêu chí không đạt (**91,7%** có trọng số).
- Sau bước kiểm thử sâu và sửa 5 điểm sai lệch nhỏ kèm bổ sung quy ước vào `AGENTS.md`, phiên bản cuối cùng của `app-b` đạt **12/12 (100%)** quyết định, build sạch và không còn lỗi console hay cảnh báo Accessibility.
