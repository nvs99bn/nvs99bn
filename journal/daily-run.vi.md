---
{
  "title": "Đổi tên miền Daily Run mà vẫn giữ tiến độ đọc",
  "summary": "Tên miền mới hiển thị đúng bản tin nhưng lại chào người đọc cũ bằng con số 0 XP. Tôi đã kiểm tra quá trình chuyển dữ liệu ra sao?",
  "topic": "building",
  "date": "2026-12-22",
  "status": "published",
  "flow": "",
  "note": "project-daily-run"
}
---

Khi chuyển [Daily Run](https://run.vsean.dev/) sang run.vsean.dev, tôi giữ nguyên Cloudflare Worker và kho bản tin. Cả hai địa chỉ đều mở được bản tin mới nhất. Đến đây tôi mới kiểm tra xong phần máy chủ.

Với phần còn lại, tôi thử một lượt đọc ngắn. Chọn VI + EN, đọc xong một tin để nhận 5 XP, rồi mở địa chỉ mới trên cùng trình duyệt. Bạn có thể xem ba trạng thái với dữ liệu mẫu bên dưới.

{{demo}}

## Bản tin còn nguyên, điểm đi đâu mất?

Daily Run lưu bản tin trong Workers KV. Khi cần bản tin mới nhất, Worker đọc khóa `brief:latest`. Khi mở bản tin cũ, Worker tra theo ngày. Cả hai tên miền đều truy cập được những bản ghi này.

Tiến độ đọc nằm trong trình duyệt. Mỗi địa chỉ ở đây có vùng `localStorage` riêng. Kể cả khi mở hai tab cạnh nhau, địa chỉ mới vẫn bắt đầu với vùng lưu trữ trống. Người đọc thấy 0 XP ở tab mới có thể vẫn còn đầy đủ lịch sử ở tab cũ.

Vì vậy, tôi giữ địa chỉ cũ hoạt động, thêm liên kết hướng dẫn chuyển dữ liệu và khai báo tên miền mới là địa chỉ chính cho công cụ tìm kiếm. Nếu chuyển hướng ngay mọi lượt truy cập, người dùng sẽ khó quay lại nơi còn lưu tiến độ để xuất tệp.

## Bản sao lưu suýt bỏ sót lựa chọn ngôn ngữ

Chức năng sao lưu sẵn có lấy các khóa bắt đầu bằng `gt-`. Điểm và giao diện đều theo quy ước ấy. Riêng bộ chọn ngôn ngữ dùng khóa `brief-mode`. Nếu chỉ đối chiếu XP sau khi nhập tệp, tôi sẽ bỏ sót lỗi này.

Đây là ba giá trị có thể kiểm tra trong trình duyệt. Cả ba đều được lưu dưới dạng chuỗi.

```js
localStorage.getItem('gt-xp')
localStorage.getItem('gt-skin')
localStorage.getItem('brief-mode')
```

Tôi sửa cả phần xuất và nhập tệp. Khi nhập, ứng dụng kiểm tra giá trị ngôn ngữ và hỏi trước khi thay dữ liệu trùng. Một khóa có thể chứa lịch sử nhiều ngày. Nếu đã chơi ở cả hai địa chỉ, tôi sẽ sao lưu riêng từng bên trước khi chọn dữ liệu cần giữ.

## Cách chuyển tiến độ của bạn

1. Dùng đúng trình duyệt và hồ sơ đã chơi trước đây. Mở [mục sao lưu ở địa chỉ cũ](https://daily-run.nvs99bn.workers.dev/growth#transfer) rồi chọn **Export JSON**.
2. Mở [mục sao lưu ở địa chỉ mới](https://run.vsean.dev/growth#transfer) và chọn **Import JSON**. Chỉ nhập tệp bạn tự xuất.
3. Tải lại trang chủ, đối chiếu XP, ngôn ngữ và giao diện. Mở thêm một trang để kiểm tra các lựa chọn vẫn được giữ.

Tệp chỉ ghi lại dữ liệu tại thời điểm xuất. Nếu đọc thêm một tin bên địa chỉ cũ, điểm bên địa chỉ mới sẽ không tự tăng. Hãy giữ tệp riêng tư, nhất là khi bạn có ghi mục tiêu cá nhân trong Growth.
