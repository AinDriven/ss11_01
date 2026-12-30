# Nhật ký dùng AI — S11 Bài 12

## Thông tin chung
- Ngày thực hiện: 2026-12-30
- Bài tập: S11 Bài 12 - Test hôm trước xanh, hôm nay đỏ

## Các bước đã làm với AI
1. Chạy toàn bộ test (`npm test`) và từng test riêng (`--test-name-pattern`) để ghi nhận hiện trạng lỗi.
2. Phân tích nguyên nhân gốc: `tests/cancel.test.js` dùng ngày cứng `2026-01-05` (đã qua so với `2026-12-30`) và S2/S3 phụ thuộc dữ liệu từ S1.
3. So sánh 3 phương án sửa và chọn phương án tiêm giờ giả qua biến môi trường `MOCK_NOW` kết hợp viết lại từng test tự lập.
4. Thêm test ranh giới S5 (lịch đúng vào lúc "bây giờ" `2026-01-04 09:00` bị từ chối hủy `409`).
5. Chạy lại cả bộ và từng test riêng, lưu bằng chứng vào `evidence/test-results.txt`.
