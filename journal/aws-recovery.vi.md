---
{
  "title": "Tồn kho đã tăng, tác vụ lại báo quá hạn",
  "summary": "Thông điệp SQS xuất hiện lần nữa. Tác vụ tiếp theo cần cộng thêm ba sản phẩm hay giữ nguyên số tồn?",
  "topic": "engineering",
  "date": "2026-12-22",
  "status": "published",
  "flow": "aws",
  "note": "eventbridge-billing"
}
---

Ở OneXAPIs, tôi đã nối DynamoDB Streams với SQS, cấu hình xử lý theo lô và hàng đợi riêng cho thông điệp lỗi trong luồng lập chỉ mục và truy xuất. Khi xem xét một lần chạy lại, tôi thường hỏi tác vụ trước đã dừng ở đâu.

Lấy một ví dụ tồn kho đơn giản để tách riêng vấn đề này. Bộ đếm ở hệ thống nhận đang là 10. Sự kiện E7 báo nhập thêm ba sản phẩm. Dù tác vụ hỏng trước khi ghi hay quá hạn sau khi ghi, E7 đều có thể xuất hiện lại trong hàng đợi.

{{demo}}

## Thấy tồn kho là 13 vẫn chưa đủ

Khi chỉ có một sự kiện trên màn hình, ta dễ đoán ra kết quả đúng. Nhưng kho có thể nhận nhiều phiếu cùng lúc. Con số 13 có thể do E7 đã được xử lý, cũng có thể do một phiếu khác vừa nhập đúng ba sản phẩm. Cần bằng chứng gắn với **chính sự kiện E7**.

Tôi sẽ giữ mã sự kiện gốc qua các lần gửi. Nếu cùng một thay đổi được đưa lại vào hàng đợi dưới dạng thông điệp mới, mã thông điệp có thể khác. Nghiệp vụ nhập kho vẫn là một.

## Đổi thứ tự hai lần ghi vẫn có thể sai

Thử cho tác vụ dừng giữa hai thao tác ở mỗi dòng dưới đây.

| Ghi lần đầu | Ghi lần sau | Khi chạy lại |
| --- | --- | --- |
| Cộng ba | Đánh dấu E7 đã xử lý | Thiếu dấu xác nhận. Số tồn có thể lên 16. |
| Đánh dấu E7 đã xử lý | Cộng ba | Đã có dấu xác nhận. Số tồn có thể vẫn là 10. |

Nếu cả bộ đếm và bản ghi sự kiện đều ở DynamoDB, tôi sẽ đưa hai thao tác vào cùng một giao dịch. Chỉ được tạo dấu xác nhận khi khóa đó chưa tồn tại. Khóa còn chứa tên bộ xử lý để một bộ xử lý khác vẫn có thể dùng E7 cho công việc riêng.

Nếu giao dịch quá hạn, kết quả vẫn chưa rõ. Dấu xác nhận đã ghi với đúng nội dung cho biết tác vụ này đã áp dụng E7. Cùng mã nhưng khác nội dung thì cần kiểm tra. Khi chưa thấy dấu xác nhận, có thể thử lại giao dịch với điều kiện cũ. Điều kiện này vẫn có tác dụng nếu hai lần chạy diễn ra đồng thời.

## Trước khi chạy lại hàng đợi lỗi

Hàng đợi lỗi cho tôi thời gian điều tra. Điều đó cũng có nghĩa là một sự kiện có thể quay lại rất muộn. Nếu dấu xác nhận đã hết hạn trước khi chạy lại, hệ thống có thể cộng trùng.

Tôi sẽ giữ một ca kiểm thử gửi E7 hai lần rồi gửi E8, một phiếu nhập khác cũng có ba sản phẩm. Số tồn mong đợi lần lượt là **13, 13, 16**. Bước cuối giúp phát hiện một lỗi dễ mắc khi lọc trùng. Hai phiếu nhập hợp lệ hoàn toàn có thể có cùng số lượng.

## AWS Lambda cần thử lại phần tử nào?

Ở lần thử thứ hai, tôi đưa ba sự kiện kho độc lập vào cùng một lô SQS. E7 đã được ghi nhận, E8 có số lượng sai định dạng, E9 là một lần nhập mới. Trong ví dụ này, tôi dùng hàng đợi tiêu chuẩn và bật trả kết quả lỗi từng phần trên cấu hình kết nối SQS với Lambda.

| Sự kiện | Kết quả kiểm tra | Xử lý mong đợi |
| --- | --- | --- |
| E7 | Trùng mã và nội dung | Xác nhận, giữ nguyên tồn kho |
| E8 | Số lượng không hợp lệ | Báo lỗi bằng mã tin nhắn SQS của E8 |
| E9 | Mã mới | Cộng kho một lần rồi xác nhận |

Hai loại mã đảm nhiệm hai việc khác nhau. Mã sự kiện nghiệp vụ giúp quyết định có cộng kho hay không. **Mã tin nhắn SQS** cho Lambda biết lần giao nào thất bại. Nếu hàm dừng đột ngột và cả lô được gửi lại, bản ghi sự kiện vẫn phải ngăn E7 và E9 bị cộng hai lần.

Với hàng đợi FIFO cần giữ thứ tự, tôi sẽ dừng ngay ở lỗi đầu tiên và báo lại cả phần tử lỗi lẫn các phần tử chưa xử lý. Chạy E9 quá sớm có thể khiến một phiếu điều chỉnh được áp dụng trước phiếu gốc.

[Tài liệu AWS về xử lý lỗi từng phần trong lô SQS](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html)
