---
{
  "title": "Khi thu ngân nhấn thanh toán lần thứ hai",
  "summary": "Máy thu ngân mất phản hồi rồi phải mở lại ứng dụng. Điện thoại cần nhớ gì để xử lý lần nhấn tiếp theo?",
  "topic": "lessons",
  "date": "2026-12-21",
  "updated": "2026-12-22",
  "status": "published",
  "flow": "checkout",
  "note": "checkout-retries"
}
---

Tôi làm ứng dụng Flutter và rà soát mã nguồn cho các dự án tại OneXAPIs. Để minh họa cách tôi xem xét một thay đổi ở màn hình thanh toán, tôi viết một ví dụ Python nhỏ có thể chạy ngay trên máy cá nhân. Tôi có thể chủ động bỏ phản hồi đầu tiên để xem lần sau hệ thống xử lý ra sao.

Trong ví dụ dưới đây, đơn 42 có giá 120.000 đồng. Điện thoại lưu mã lần thanh toán A42 trước khi gửi yêu cầu. Thu ngân chỉ thấy màn hình chờ. Hãy gửi lại yêu cầu rồi thử đổi số tiền thành 125.000 đồng.

{{demo}}

## Thu ngân cần thấy gì?

Khóa nút thanh toán giúp tránh nhấn liên tiếp khi màn hình còn mở. Đóng ứng dụng là mất lớp bảo vệ đó. Khi thu ngân mở lại đơn 42, tôi muốn ứng dụng tìm lại A42 và hỏi máy chủ kết quả của lần thanh toán này.

| Thông tin máy chủ đang có | Thao tác trên ứng dụng |
| --- | --- |
| Đã có biên lai R17 cho A42, đúng đơn và số tiền | Xem hoặc in lại R17 |
| Đối tác thanh toán chưa xác nhận kết quả | Hiển thị trạng thái chờ và cho phép kiểm tra lại |
| A42 đã ghi nhận số tiền khác | Hiển thị chênh lệch để thu ngân đối chiếu đơn |

Trường hợp sửa số tiền cần được chú ý riêng. Đơn hàng thay đổi không cho biết lần thu tiền ban đầu đã thành công hay chưa. Tôi sẽ làm rõ kết quả đó trước khi cho phép thu tiếp.

## Chặn ghi trùng ở đâu?

Trong [ví dụ Python](https://github.com/nvs99bn/nvs99bn/blob/main/examples/checkout.py), cơ sở dữ liệu yêu cầu cặp mã cửa hàng và mã lần thanh toán phải duy nhất. Khi hai tác vụ cùng ghi vào một thời điểm, câu lệnh sau xử lý trường hợp trùng khóa.

```sql
INSERT INTO receipts (store, attempt, sale, amount)
VALUES (?, ?, ?, ?)
ON CONFLICT (store, attempt) DO NOTHING
```

Phần ngay sau câu lệnh này cũng quan trọng. Chương trình đọc lại mã đơn và số tiền đã lưu, so sánh cả hai với yêu cầu vừa nhận và báo xung đột nếu có khác biệt. Nếu cứ trả biên lai cũ, màn hình có thể khiến thu ngân tưởng đơn đã sửa được thanh toán đủ.

## Tự thử bỏ phản hồi đầu tiên

Ở thư mục gốc của kho mã portfolio công khai, chạy lệnh dưới đây. Chương trình tạo một cơ sở dữ liệu SQLite tạm, bỏ kết quả đầu tiên rồi kết nối lại.

```bash
python examples/checkout.py
```

Hãy tìm dòng `created again = False` ở lần gửi thứ hai. Chương trình dùng bộ mã mẫu riêng, thử đổi giá thành 130.000 đồng và chỉ kiểm chứng việc ghi biên lai nội bộ. Khi tích hợp thanh toán thật, còn cần mã giao dịch của đối tác và cách đối soát kết quả chưa rõ trước khi cho thu ngân thử lại.

## Kiểm thử khởi động lại Flutter trên iOS và Android

Tôi sẽ chạy cùng một kịch bản trên cả hai nền tảng với API thanh toán giả lập. Cho máy chủ ghi biên lai R17, giữ lại phản hồi rồi tắt hẳn tiến trình ứng dụng. Nếu chỉ dựng lại widget, dữ liệu trong bộ nhớ có thể vẫn còn và bài thử sẽ bỏ sót lỗi.

Khi khởi động lại, ứng dụng cần tìm được A42 trong bộ nhớ lưu bền theo cửa hàng và đơn hàng. Tôi sẽ mở đơn 42 khi máy chưa có mạng. Màn hình cần báo đang chờ xác nhận và ngăn thu ngân thu tiền lần nữa. Khi có mạng, ứng dụng tra cứu A42 rồi hiển thị R17.

Còn một tình huống dễ bỏ sót. Hãy chuyển sang đơn 43 trước khi tra cứu xong rồi mới cho phản hồi về. Ứng dụng có thể cập nhật bản ghi của đơn 42, nhưng đơn 43 trên màn hình vẫn phải ở trạng thái chưa thanh toán. Tôi sẽ kiểm tra cả dữ liệu đã lưu lẫn số đơn đang hiển thị vì sổ giao dịch đúng vẫn có thể đi kèm một màn hình gây hiểu nhầm.
