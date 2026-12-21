// All example state is local to the article. No API calls or access to reader data.
(() => {
  const vi = document.documentElement.lang === 'vi';
  const t = (en, vn) => (vi ? vn : en);
  const glyphs = {
    box: 'M3 7 12 2l9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
    sheet: 'M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6M9 12h4',
    code: 'M3 5v14M7 5v9M10 5v14M14 5v9M18 5v14M21 5v9',
    layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    coin: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 9h8M8 15h8M13 6l-2 12',
    loop: 'M20 11a8 8 0 0 0-14-5l-3 3m0-5v5h5m-4 4a8 8 0 0 0 14 5l3-3m0 5v-5h-5',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-5 4-5 16 0 20 5-4 5-16 0-20',
    file: 'M14 2H5v20h14V7zM14 2v5h5M7 11l-2 2 2 2m9-4 2 2-2 2M13 10l-2 6',
    xp: 'M12 2 15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9z',
    lang: 'M2 5h12M8 2v3m3 0C10 11 7 14 2 16M5 9l6 6m1 6 5-12 5 12m-8-4h6',
    check: 'M3 13l6 6L21 5',
    question: 'M7 8a5 5 0 1 1 7 4q-2 1-2 4m0 4v.1',
    block: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l14 14',
  };
  const icon = (id) =>
    '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    glyphs[id] +
    '"/></svg>';
  const steps = (items) =>
    '<div class="jd-steps">' +
    items
      .map(
        ([symbol, label, value]) =>
          '<div class="jd-node">' +
          icon(symbol) +
          '<span>' +
          label +
          '</span><b>' +
          value +
          '</b></div>',
      )
      .join('') +
    '</div>';
  const demos = {
    'mcp-payroll': {
      title: t('Can this call reach payroll?', 'Yêu cầu có đến được dịch vụ tính lương?'),
      context: t(
        'The same chat stays open. Try another request.',
        'Giữ nguyên cửa sổ chat và thử một yêu cầu khác.',
      ),
      options: [
        t('Read count', 'Đếm số khoản'),
        t('Approve payroll', 'Duyệt lương'),
        t('Read after sign-out', 'Đọc sau đăng xuất'),
      ],
      draw(i) {
        const active = i !== 2;
        return [
          steps([
            ['sheet', t('Request', 'Yêu cầu'), i === 1 ? t('Approve', 'Duyệt') : t('Count', 'Đếm')],
            [
              'layers',
              t('ERP session', 'Phiên ERP'),
              active ? t('Read only', 'Chỉ đọc') : t('Revoked', 'Đã thu hồi'),
            ],
            [i ? 'block' : 'check', t('Payroll calls', 'Số lần gọi'), i ? '0' : '1'],
          ]),
          [
            t(
              'Four entries need review in branch B. No salary details were returned.',
              'Chi nhánh B còn bốn khoản. Kết quả không chứa mức lương từng người.',
            ),
            t(
              'The session allows summaries only. No approval was recorded.',
              'Phiên chỉ cho xem số tổng hợp. Bảng lương chưa được duyệt.',
            ),
            t(
              'Sign in again to refresh the count. Four was the previous result.',
              'Đăng nhập lại để cập nhật. Bốn là số liệu của lần xem trước.',
            ),
          ][i],
        ];
      },
    },
    'trace-a-repair': {
      title: t('Which unit needs an inspection?', 'Máy nào cần kiểm tra?'),
      context: t(
        'The supplier flagged motor lot L07.',
        'Nhà cung cấp yêu cầu kiểm tra lô động cơ L07.',
      ),
      options: [
        t('Unit U18', 'Máy U18'),
        t('Unit U19', 'Máy U19'),
        t('Missing serial', 'Thiếu sê-ri'),
      ],
      draw(i) {
        const [unit, order, motor, lot] = [
          ['U18', 'MO-42', 'M-103', 'L07'],
          ['U19', 'MO-43', 'M-112', 'L09'],
          ['U18', 'MO-42'],
        ][i];
        return [
          steps([
            ['box', t('Unit', 'Thành phẩm'), unit],
            ['sheet', t('Work order', 'Phiếu sản xuất'), order],
            ['code', t('Motor', 'Động cơ'), motor || t('Missing', 'Chưa ghi')],
            [lot ? 'layers' : 'question', t('Lot', 'Lô'), lot || t('Unknown', 'Chưa rõ')],
          ]),
          !motor
            ? t(
                'Keep U18 under review. Check the assembly log for MO-42 before clearing it.',
                'Chưa thể loại U18 khỏi đợt kiểm tra. Hãy đối chiếu phiếu MO-42 với nhật ký lắp ráp.',
              )
            : lot === 'L07'
              ? t(
                  'Inspect U18. Its motor came from L07. Compare U19, built to the same specification.',
                  'Cần kiểm tra U18 vì động cơ thuộc lô L07. Hãy đối chiếu với U19 có cùng định mức.',
                )
              : t(
                  'U19 has a motor from L09. This inspection only covers L07.',
                  'Động cơ của U19 thuộc lô L09, nằm ngoài phạm vi kiểm tra lô L07.',
                ),
        ];
      },
    },
    'retry-receipt': {
      title: t('Will a second tap charge twice?', 'Nhấn lần nữa có thu tiền hai lần?'),
      context: t('Order 42 · Attempt A42 · 120,000 VND', 'Đơn 42 · Lần thanh toán A42 · 120.000 đ'),
      options: [
        t('Lost reply', 'Mất phản hồi'),
        t('Retry', 'Gửi lại'),
        t('Change amount', 'Đổi số tiền'),
      ],
      draw(i) {
        const amount = i === 2 ? 125000 : 120000;
        const conflict = amount !== 120000;
        return [
          steps([
            [
              'coin',
              t('Request', 'Yêu cầu'),
              amount.toLocaleString(vi ? 'vi-VN' : 'en-US') + t(' ₫', ' đ'),
            ],
            ['sheet', t('On server', 'Máy chủ'), 'R17'],
            [
              conflict ? 'block' : i ? 'check' : 'question',
              t('On phone', 'Điện thoại'),
              conflict ? t('Rejected', 'Từ chối') : i ? 'R17' : t('Unknown', 'Chưa rõ'),
            ],
            ['layers', t('Payments', 'Khoản thu'), '1'],
          ]),
          [
            t(
              'The server saved R17, but the phone timed out. Retry with the saved A42.',
              'Máy chủ đã lưu R17. Điện thoại hết thời gian chờ nên chưa biết kết quả. Hãy gửi lại A42.',
            ),
            t(
              'The same order and amount match A42. Return R17 without creating a second payment.',
              'Đơn hàng và số tiền khớp với A42. Trả lại R17 và giữ nguyên một khoản thu.',
            ),
            t(
              'A42 already belongs to the original amount. Reject the new request and ask the cashier to check the order.',
              'A42 đã gắn với số tiền ban đầu. Từ chối yêu cầu mới và đề nghị thu ngân kiểm tra đơn.',
            ),
          ][i],
        ];
      },
    },
    'aws-recovery': {
      title: t('What does the next worker see?', 'Lần xử lý sau thấy gì?'),
      context: t(
        'Stock starts at 10. Event E7 adds 3 units.',
        'Tồn đầu kỳ là 10. Sự kiện E7 cộng thêm 3 đơn vị.',
      ),
      options: [
        t('Failure before write', 'Lỗi trước khi ghi'),
        t('Lost acknowledgment', 'Mất xác nhận'),
        t('Duplicate delivery', 'Giao trùng'),
      ],
      draw(i) {
        const committed = i > 0;
        const stock = committed ? 13 : 10;
        const delta = committed ? 0 : 3;
        return [
          steps([
            ['box', t('Stock', 'Tồn kho'), stock],
            [
              'sheet',
              t('Event E7', 'Sự kiện E7'),
              committed ? t('Saved', 'Đã ghi') : t('Missing', 'Chưa ghi'),
            ],
            ['loop', t('Redelivery', 'Nhận lại'), '+' + delta],
            ['layers', t('Final stock', 'Tồn cuối'), stock + delta],
          ]),
          [
            t(
              'The transaction failed before commit. Apply +3 and record E7 together when the message returns.',
              'Giao dịch chưa hoàn tất. Khi nhận lại, cộng 3 và lưu dấu E7 trong cùng giao dịch.',
            ),
            t(
              'The write succeeded before the timeout. The worker finds E7 and acknowledges the message without adding 3 again.',
              'Dữ liệu đã được ghi trước khi quá hạn. Tác vụ tìm thấy E7, xác nhận thông điệp và bỏ qua bước cộng tồn.',
            ),
            t(
              'A second copy of E7 arrives. The recorded event ID keeps stock at 13. A new delivery ID must not turn E7 into a new stock change.',
              'Một bản sao khác của E7 đến hàng đợi. Dù mã lần giao thay đổi, mã sự kiện vẫn là E7 nên tồn kho giữ nguyên ở 13.',
            ),
          ][i],
        ];
      },
    },
    'daily-run': {
      title: t('Where did my XP go?', 'Điểm XP của tôi đâu rồi?'),
      context: t(
        'One browser, two sites. Switch between the three snapshots.',
        'Cùng trình duyệt, hai địa chỉ. Chọn từng thời điểm để đối chiếu.',
      ),
      options: [
        t('Old site', 'Trang cũ'),
        t('New site', 'Trang mới'),
        t('After import', 'Đã nhập tệp'),
      ],
      draw(i) {
        return [
          '<div class="jd-site">' +
            icon('globe') +
            (i ? 'run.vsean.dev' : 'daily-run.nvs99bn.workers.dev') +
            '</div>' +
            steps([
              [
                i === 2 ? 'file' : 'globe',
                t('Data source', 'Nguồn dữ liệu'),
                i === 2 ? 'JSON' : t('Browser', 'Trình duyệt'),
              ],
              ['xp', t('Progress', 'Tiến độ'), i === 1 ? '0 XP' : '5 XP'],
              ['lang', t('Reading mode', 'Chế độ đọc'), i === 1 ? 'VI' : 'VI + EN'],
            ]),
          [
            t(
              'The old site has saved progress. Export the backup from Growth before leaving.',
              'Địa chỉ cũ đang lưu tiến độ. Xuất bản sao lưu từ Growth trước khi chuyển.',
            ),
            t(
              'A new origin starts with its own storage. Reopening the old site in the same browser profile still shows 5 XP.',
              'Địa chỉ mới dùng vùng lưu trữ riêng. Mở lại trang cũ trong cùng hồ sơ trình duyệt vẫn thấy 5 XP.',
            ),
            t(
              'Importing the backup restores XP and language here. Future changes stay on the site where you make them.',
              'Nhập tệp khôi phục cả điểm và ngôn ngữ. Thay đổi sau đó chỉ lưu ở trang bạn đang dùng.',
            ),
          ][i],
        ];
      },
    },
    'overnight-ticket': {
      title: t('Which month gets the hours?', 'Chấm công vào tháng nào?'),
      context: t(
        '30 Apr, 22:00 to 1 May, 06:00 · UTC+7 · No breaks',
        '22:00 ngày 30/4 đến 06:00 ngày 1/5 · UTC+7 · Không nghỉ',
      ),
      options: [
        t('Unspecified', 'Chưa chốt'),
        t('Start date', 'Theo ngày bắt đầu'),
        t('Split at midnight', 'Tách lúc 0 giờ'),
      ],
      draw(i) {
        const april = [null, 8, 2][i];
        const hours = (n) => n + t(' h', ' giờ');
        return [
          '<div class="jd-time"><div class="jd-axis"><span>22:00</span><span>00:00</span><span>06:00</span></div><div class="jd-strip" aria-hidden="true">' +
            Array.from(
              { length: 8 },
              (_, h) =>
                '<i class="' + (!i ? 'jd-empty' : h < april ? 'jd-apr' : 'jd-may') + '"></i>',
            ).join('') +
            '</div><div class="jd-balance"><span>' +
            t('April', 'Tháng 4') +
            ' <b>' +
            (i ? hours(april) : '?') +
            '</b></span><span>' +
            t('May', 'Tháng 5') +
            ' <b>' +
            (i ? hours(8 - april) : '?') +
            '</b></span></div></div>',
          [
            t(
              'Eight hours worked. The ticket leaves the split open. Ask the policy owner before writing the test.',
              'Ca làm đủ 8 giờ. Ticket chưa nêu cách chia giờ. Hỏi người phụ trách quy định trước khi viết kiểm thử.',
            ),
            t(
              'Under this rule, the shift starts in April, so all eight hours go to April. Compare the midnight rule.',
              'Theo cách này, ca bắt đầu trong tháng 4 nên cả 8 giờ thuộc tháng 4. Thử tách ca lúc nửa đêm.',
            ),
            t(
              'Two hours before midnight, six after. The total stays at eight, but the monthly totals change.',
              'Hai giờ trước nửa đêm thuộc tháng 4, sáu giờ sau thuộc tháng 5. Tổng ca vẫn là 8 giờ nhưng số giờ theo tháng đã khác.',
            ),
          ][i],
        ];
      },
    },
  };
  for (const box of document.querySelectorAll('.journal-demo[data-demo]')) {
    const demo = demos[box.dataset.demo];
    if (!demo) continue;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', demo.title);
    box.innerHTML =
      '<div class="jd-kicker">' +
      t('Interactive example', 'Ví dụ tương tác') +
      '</div><div class="jd-title">' +
      demo.title +
      '</div><div class="jd-context">' +
      demo.context +
      '</div><div class="jd-options"></div><div class="jd-output" role="status" aria-atomic="true"></div>';
    const options = box.querySelector('.jd-options'),
      output = box.querySelector('.jd-output');
    function refresh(i) {
      Array.from(options.children).forEach((el, index) =>
        el.setAttribute('aria-pressed', index === i),
      );
      const [diagram, note] = demo.draw(i);
      output.innerHTML = diagram + '<div class="jd-result">' + note + '</div>';
    }
    demo.options.forEach((label, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = () => refresh(i);
      options.appendChild(button);
    });
    refresh(0);
  }
})();
