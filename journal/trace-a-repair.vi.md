---
{
  "title": "Máy U18 dùng động cơ nào?",
  "summary": "Hai máy cùng định mức vật tư. Nhà cung cấp báo lô động cơ L07 cần kiểm tra. Xưởng có phải gọi lại cả hai máy?",
  "topic": "product",
  "date": "2026-12-21",
  "updated": "2026-12-22",
  "status": "published",
  "flow": "factory",
  "note": "manufacturing"
}
---

Khi làm phần sản xuất ở OneXAPIs, tôi trực tiếp nhận yêu cầu từ khách hàng. Tôi đã triển khai việc liên kết số sê-ri linh kiện với thành phẩm qua lệnh sản xuất. Đến lúc một chiếc máy quay về xưởng sửa chữa, liên kết này mới cho thấy giá trị của nó.

Thử một tình huống giả định. Nhãn trên thân máy còn đọc được mã U18, nhưng tem động cơ đã trầy hết chữ. Nhà cung cấp yêu cầu kiểm tra động cơ thuộc lô L07. Hãy tra cả hai máy bên dưới, rồi thử bỏ số sê-ri trong hồ sơ.

{{demo}}

## Kho khớp số lượng, xưởng vẫn chưa có câu trả lời

Định mức vật tư (BOM) quy định mỗi máy cần một động cơ loại M. Cả hai máy đều đạt yêu cầu. Kho xuất hai động cơ, xưởng nhập hai thành phẩm. Số lượng khớp hoàn toàn.

Giờ thử gộp hai máy vào một lệnh sản xuất. Phiếu xuất ghi đủ hai động cơ M-103 và M-112. Vậy chiếc nào đã lắp vào U18? Nếu chỉ nối dữ liệu theo mã lệnh sản xuất, ta có **bốn dòng kết quả cho hai lần lắp thực tế**. Ghi đủ sê-ri mà thiếu cặp tương ứng thì kỹ thuật viên vẫn phải đoán.

Lúc người thợ lắp động cơ là thời điểm thuận tiện để quét cả hai mã. Đợi đến cuối chuyền, có khi phải tháo vỏ máy mới đọc lại được tem.

## Thêm một lần quét mã có đáng không?

Mỗi trường bắt buộc là một thao tác người đứng chuyền phải lặp lại trên từng sản phẩm. Tôi sẽ hỏi người dùng cần tra gì về sau trước khi quyết định ghi chi tiết đến đâu.

| Vật tư | Dữ liệu cần ghi | Có thể tra được gì? |
| --- | --- | --- |
| Động cơ | Sê-ri linh kiện và mã thành phẩm | Máy nào đã lắp M-103? |
| Keo dán | Lô, lượng dùng, đơn vị tính và lệnh sản xuất | Lô keo đã dùng cho những lệnh nào? |

Nếu một lô keo dùng chung cho nhiều máy, cách ghi thứ hai chỉ giúp khoanh vùng. Muốn truy đến từng máy, xưởng sẽ phải ghi chi tiết hơn. Đây là lúc cần trao đổi với cả người nhập dữ liệu lẫn người tra cứu.

## Thử tìm theo chiều ngược lại

Bỏ liên kết với M-103 trong ví dụ rồi tìm theo lô L07. Nếu truy vấn chỉ lấy những bản ghi có đủ liên kết, kết quả có thể trống. Kỹ thuật viên nhìn thấy “Không có máy bị ảnh hưởng” rất dễ kết thúc việc kiểm tra quá sớm.

Tôi sẽ bắt đầu từ hai máy trong phạm vi cần kiểm tra và giữ cả hai trong kết quả, kể cả khi thiếu dữ liệu. Tôi muốn màn hình báo rõ kết quả sau đây.

> Đã đối chiếu 1/2 máy. U19 dùng lô L09. U18 còn thiếu sê-ri động cơ. Hãy kiểm tra phiếu MO-42.

Tôi còn làm phần hoàn tác chuyển đổi sê-ri. Với thao tác này, tôi sẽ kiểm tra lại cả hai chiều sau khi sửa một cặp mã ghi nhầm. Động cơ đã gỡ khỏi hồ sơ U18 cũng phải mất khỏi danh sách linh kiện đang lắp trên máy khi tra ngược từ mã động cơ.
