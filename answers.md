# S11 Bài 12 - Test hôm trước xanh, hôm nay đỏ

## 1. Bảng kết quả chạy test trước khi sửa

Ngày chạy kiểm tra: `2026-12-30`

| Test | Chạy cả bộ (`npm test`) | Chạy riêng (`--test-name-pattern`) |
| --- | --- | --- |
| S1: đặt lịch cho buổi họp sắp tới | PASS (201) | PASS (201) |
| S2: hủy được lịch chưa bắt đầu | FAIL (`409 !== 200`) | FAIL (`TypeError: Cannot read properties of undefined (reading 'id')`) |
| S3: khung giờ đã hủy đặt lại được | FAIL (`409 !== 201`) | PASS (201) |
| S4: hủy lịch đã qua bị từ chối | PASS (409) | PASS (409) |

## 2. Giải thích từng test đỏ

- **S2 (`hủy được lịch chưa bắt đầu`) — Nguyên nhân gốc kép:**
  1. **Phụ thuộc ngày giờ cứng (`2026-01-05`):** Bộ test được viết từ trước với ngày cố định `2026-01-05`. Khi chạy vào ngày `2026-12-30`, server dùng `new Date()` nên coi `2026-01-05` là lịch đã qua, trả về `409` khi hủy.
  2. **Phụ thuộc thứ tự chạy:** S2 không tự tạo booking mà đi tìm `'Buổi sắp tới'` do S1 tạo ra. Khi chạy riêng S2, không có S1 chạy trước nên `find(...)` trả về `undefined` và văng `TypeError`.
- **S3 (`khung giờ đã hủy đặt lại được`) — Đỏ lây + phụ thuộc thứ tự:**
  - Khi chạy cả bộ, S3 chỉ **đỏ lây** từ S2: vì S2 không hủy được lịch ngày `2026-01-05` nên khung giờ đó vẫn bị chiếm, khiến S3 đặt lại bị `409`.
  - Khi chạy riêng S3, không có S1 tạo lịch trước đó nên khung giờ `2026-01-05` trống, S3 lại PASS ngẫu nhiên dù không hề kiểm tra được kịch bản "hủy xong rồi đặt lại".

## 3. So sánh các cách chữa

| Cách chữa | Cái được | Cái mất |
| --- | --- | --- |
| **1. Dùng ngày thật xa trong tương lai (vd: `2099-03-02`)** | Nhanh, không cần sửa code server. | Vẫn phụ thuộc đồng hồ thật (nếu máy test đổi giờ hoặc đến năm 2099 lại hỏng); khó test các ca ranh giới quanh "bây giờ" (như đúng giờ bắt đầu). |
| **2. Tính ngày động theo "hôm nay" (vd: `today + 1 ngày`)** | Không hết hạn theo năm. | Nếu test chạy lúc `23:59` qua `00:00` vẫn có thể lệch ngày; vẫn khó kiểm soát chính xác giờ/phút để test ranh giới "đúng lúc bây giờ". |
| **3. Cho máy chủ nhận giờ giả qua biến môi trường khi test (`MOCK_NOW`) + mỗi test tự lập** | Kết quả lặp lại 100% ở mọi thời điểm (hôm nay, năm sau, 2099); kiểm soát chính xác từng phút để test ranh giới; chạy riêng từng test luôn đúng. | Cần thêm 1 hàm nhỏ đọc `process.env.MOCK_NOW` ở server (chỉ kích hoạt khi có biến môi trường). |

## 4. Cách đã chọn & Kết quả sau khi sửa

- **Đã chọn:** Cách 3 — thêm `MOCK_NOW` ở `server/index.js` (`getNow()`), cấu hình `startTestServer({MOCK_NOW: '2026-01-04T09:00:00'})` trong `tests/cancel.test.js`, làm cho mỗi test tự lập dữ liệu, và bổ sung **S5** kiểm tra ranh giới: hủy lịch đúng vào lúc "bây giờ" (`2026-01-04 09:00`) bị từ chối (`409`).
- **Kết quả sau khi sửa** (chi tiết trong `evidence/test-results.txt`):

| Test | Chạy cả bộ (`npm test`) | Chạy riêng (`--test-name-pattern`) |
| --- | --- | --- |
| S1: đặt lịch cho buổi họp sắp tới | PASS | PASS |
| S2: hủy được lịch chưa bắt đầu | PASS | PASS |
| S3: khung giờ đã hủy đặt lại được | PASS | PASS |
| S4: hủy lịch đã qua bị từ chối | PASS | PASS |
| S5: hủy lịch đúng vào lúc "bây giờ" bị từ chối (ranh giới) | PASS | PASS |
