---
{
  "title": "Đăng xuất ERP rồi, trợ lý MCP còn đọc được bảng lương không?",
  "summary": "Một nhân viên vừa xem báo cáo lương rồi đăng xuất ERP. Thử gọi lại công cụ trong ba trạng thái phiên làm việc.",
  "topic": "ai",
  "date": "2026-12-22",
  "status": "published",
  "note": "mcp-permissions"
}
---

Ở OneXAPIs, tôi xây dựng các công cụ tra cứu qua MCP, kiểm thử phiên chỉ đọc và gắn quyền truy cập của trợ lý với việc thu hồi phiên ERP. Khi review, tôi thường đặt câu hỏi nếu người dùng đã đăng xuất mà cửa sổ chat vẫn mở thì chuyện gì xảy ra.

Trong ví dụ giả lập này, nhân viên phụ trách lương hỏi chi nhánh B còn bao nhiêu khoản cần đối soát. Báo cáo trả về **bốn khoản**. Người đó đăng xuất ERP ở một tab khác rồi hỏi lại trong cuộc trò chuyện cũ.

## Câu trả lời thứ hai chứng minh được gì?

Trợ lý có thể nhắc lại “bốn khoản” từ lịch sử chat. Chỉ đọc câu trả lời thì tôi chưa biết hệ thống có cho phép truy vấn mới hay không. Tôi cần kiểm tra quyết định phân quyền của lần gọi thứ hai và xem yêu cầu có tới dịch vụ tính lương không.

{{demo}}

## Tách yêu cầu tra cứu khỏi quyền truy cập

Trong bài thử, người dùng được xem số liệu tổng hợp của chi nhánh B. Họ không có quyền xem lương từng người hay duyệt bảng lương. Trợ lý cung cấp chi nhánh và kỳ lương. Máy chủ xác định người gọi từ kết nối đã xác thực rồi kiểm tra phiên ERP hiện tại.

| Yêu cầu | Quyết định | Điều cần kiểm tra |
| --- | --- | --- |
| Đếm khoản chưa đối soát ở B | Cho phép | Một truy vấn tổng hợp trong phạm vi B |
| Liệt kê người liên quan | Từ chối | Không truy vấn hồ sơ nhân viên |
| Đếm khoản chưa đối soát ở C | Từ chối | Không truy vấn chi nhánh C |
| Đếm lại ở B sau khi thu hồi phiên | Từ chối | Không đọc lại dữ liệu lương |

Số 0 có nghĩa là đã đối soát xong. Nếu trả về 0 khi người dùng thiếu quyền, họ có thể tưởng bảng lương đã sẵn sàng. Tôi sẽ trả về lỗi phiên riêng để trợ lý hướng dẫn người dùng đăng nhập lại.

## Cách phát hiện câu trả lời cũ

Tôi giữ nguyên cửa sổ chat và dùng một tài khoản thử nghiệm khác để tăng số khoản từ bốn lên năm. Sau đó tôi thu hồi phiên đầu tiên, chờ xác nhận rồi gọi lại công cụ. Có ba điểm cần kiểm tra.

1. Lần gọi mới có mã yêu cầu riêng và nhận lỗi truy cập.
2. Dịch vụ tính lương không nhận truy vấn nào cho mã đó. Nếu có bản lưu tạm, hệ thống vẫn phải kiểm tra quyền trước khi trả kết quả.
3. Sau khi người dùng đăng nhập lại với quyền ban đầu, truy vấn trả về năm khoản.

Thu hồi phiên chỉ ngăn các lần đọc tiếp theo. Dữ liệu đã hiện trong cuộc trò chuyện vẫn còn đó. Vì vậy, khi người dùng chỉ hỏi số lượng, tôi sẽ chỉ trả về con số.
