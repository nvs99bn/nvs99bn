---
{
  "title": "Tám giờ làm việc, tính vào tháng nào?",
  "summary": "AI có thể viết kiểm thử đạt cho cả hai cách chia ca. Một ví dụ cụ thể giúp người duyệt biết quy tắc nào đã được thống nhất.",
  "topic": "ai",
  "date": "2026-12-21",
  "updated": "2026-12-22",
  "status": "published",
  "flow": "ticket",
  "note": "ticket-workflow"
}
---

Tôi trực tiếp nhận yêu cầu nhân sự từ khách hàng và thiết kế quy trình dùng AI hỗ trợ xử lý ticket cho web, API và ứng dụng di động. Có một câu hỏi nối hai công việc này với nhau. Khi nào yêu cầu đã đủ rõ để bắt đầu viết mã?

Thử một yêu cầu giả định về ca đêm cuối tháng. Nhân viên vào ca lúc 22 giờ ngày 30/4, ra ca lúc 6 giờ ngày 1/5 theo giờ Việt Nam. Tạm bỏ qua giờ nghỉ và đơn giá. Dù chọn cách nào bên dưới, tổng thời gian vẫn là tám giờ.

{{demo}}

## Một phép kiểm tra chưa đủ để duyệt

```python
assert april_hours + may_hours == 8
```

Phép kiểm tra này bắt được lỗi thiếu giờ. Nhưng nếu chương trình dồn cả tám giờ sang tháng 5, kiểm thử vẫn đạt. Bộ phận nhân sự có thể đồng ý với tổng số giờ mà vẫn từ chối bảng xuất.

Đến đây tôi muốn AI dừng lại và đặt câu hỏi ngay trên ticket. Khách hàng có thể trả lời mà không cần đọc mã nguồn.

> Với ca này, tháng 4 ghi tám giờ và tháng 5 ghi không giờ, hay tháng 4 ghi hai giờ và tháng 5 ghi sáu giờ? Khi kiểm tra kết quả, mình đối chiếu với báo cáo nào?

Tôi sẽ giữ cả câu hỏi cuối. Lịch phân ca có thể nhóm theo ngày bắt đầu, trong khi bảng xuất tính lương cần tách theo ngày thực tế. Sửa một hàm dùng chung có thể vô tình làm thay đổi cả hai.

## Từ câu trả lời đến bảng nghiệm thu

Giả sử khách hàng xác nhận bảng xuất này chia ca lúc nửa đêm theo múi giờ UTC+7. Ba dòng dưới đây chỉ minh họa quy ước vừa chọn.

| Giờ vào và ra | Tháng 4 | Tháng 5 |
| --- | --- | --- |
| 22:00 ngày 30/4 đến 06:00 ngày 1/5 | 2 giờ | 6 giờ |
| 22:00 ngày 30/4 đến 00:00 ngày 1/5 | 2 giờ | 0 giờ |
| 00:00 ngày 1/5 đến 06:00 ngày 1/5 | 0 giờ | 6 giờ |

Hai dòng cuối tách ca ban đầu thành hai khoảng liền kề. Cộng từng cột phải ra đúng dòng đầu. Nếu chương trình tính trùng phần thời gian ở mốc nửa đêm, phép đối chiếu này sẽ giúp phát hiện.

## Khi ticket quay lại để duyệt

Trong quy trình tôi xây dựng, người phụ trách duyệt hành vi mong đợi trước khi AI triển khai. Sau đó AI có thể mở pull request và đính kèm kết quả kiểm thử gắn với một commit cụ thể.

Với thay đổi trên, tôi muốn thấy hai cột báo cáo, giá trị thực tế và phiên bản mã đã tạo ra các giá trị đó. Nếu có người sửa quy tắc chia ca sau khi chạy kiểm thử, kết quả cũ chỉ còn giá trị cho phiên bản cũ. Khi ấy tôi sẽ yêu cầu chạy lại đúng ba dòng trên trước khi nghiệm thu.
