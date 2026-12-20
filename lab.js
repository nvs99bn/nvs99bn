// Offline examples. All state lives for one dialog session.
(() => {
  const dialog = document.querySelector('#lab');
  const select = (s) => dialog.querySelector(s);
  const form = select('#controls');
  const output = select('output');
  const hint = select('#explanation');
  const examples = [
    {
      title: 'Will a retry create a second receipt?',
      description:
        'Payment 42 was recorded, but the cashier lost the response. Retry it or create a separate sale.',
      controls: '<button value="retry">Retry #42</button><button value="new">New sale</button>',
      start() {
        const ledger = new Set([42]);
        let attempts = 1;
        return (action) => {
          const id = action === 'new' ? 42 + ledger.size : 42;
          const duplicate = ledger.has(id);
          ledger.add(id);
          if (action) attempts++;
          return [
            'Request #' +
              id +
              '  ·  ' +
              (action ? (duplicate ? 'Matched' : 'Created') : 'Response lost'),
            ['Requests sent', attempts],
            ['Payments recorded', ledger.size],
            ['Latest receipt', '#' + id],
            !action
              ? 'The client kept the original key.'
              : duplicate
                ? 'The API returns receipt #42 without recording another payment.'
                : 'A different key creates a separate payment.',
          ];
        };
      },
    },
    {
      title: 'Why did the product image disappear?',
      description:
        'The ERP and catalog accept different fields. Switch destinations to see what happens to the same product image.',
      controls:
        '<label>SKU<input name="sku" value="07" maxlength="12" required></label><label>Price (₫)<input type="number" name="price" value="120000" min="0" max="999999999" required></label><label>Destination<select name="dest"><option>ERP</option><option>Catalog</option></select></label>',
      start() {
        return (_, values) => {
          const catalog = values.dest === 'Catalog';
          const valid = values.sku.trim() && values.price !== '' && form.matches(':valid');
          if (!valid)
            return [
              'Record rejected',
              ['Status', 'Not sent'],
              'Enter a SKU and a whole price from 0 to 999,999,999.',
            ];
          return [
            values.dest + ' payload',
            ['itemCode', values.sku.trim()],
            ['unitPrice', Number(values.price).toLocaleString('en-US') + ' ₫'],
            [catalog ? 'thumbnail' : 'image', catalog ? '07.png' : 'Omitted'],
            catalog
              ? 'The image maps to thumbnail. All three fields are accepted.'
              : 'This ERP accepts two fields. The source image stays unchanged.',
          ];
        };
      },
    },
    {
      title: 'Which HR document comes first?',
      description:
        'Compare “apply for overtime” with “overtime report”. This English example uses three sample titles and hand-coded vectors.',
      controls:
        '<label>Search query<input name="query" value="apply for overtime" type="search" maxlength="60"></label><label>Ranking<select name="match"><option>Hybrid</option><option>Keywords only</option><option value="Exact phrase">Exact phrase</option></select></label>',
      start() {
        // Dimensions represent overtime, a request and a report. The production
        // search used embeddings. These small example vectors are inspectable.
        const docs = [
          ['Overtime report', [1, 0, 1]],
          ['Overtime request', [1, 1, 0]],
          ['Extra hours policy', [1, 0, 0]],
        ];
        const clean = (s, exact = false) => {
          const raw = s
            .toLowerCase()
            .normalize('NFC')
            .replace(/[^\p{L}\p{N}]+/gu, ' ')
            .trim();
          return exact
            ? raw
            : raw
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/đ/g, 'd');
        };
        const rank = (score) =>
          docs
            .map(([title, v], i) => ({ i, score: score(title, v, i) }))
            .filter((x) => x.score > 0)
            .sort((a, b) => b.score - a.score || a.i - b.i)
            .map((x) => x.i);
        return (_, values) => {
          const exact = values.match === 'Exact phrase',
            hybrid = values.match === 'Hybrid';
          const q = clean(values.query, exact)
            .replace(/\bdon xin tang ca\b/g, 'overtime request')
            .replace(/\bdang ky lam them\b/g, 'request extra hours')
            .replace(/\b(xin|de nghi)\b/g, 'apply for')
            .replace(/\bdang ky tang ca\b/g, 'overtime request')
            .replace(/\bbao cao tang ca\b/g, 'overtime report')
            .replace(/\b(tang ca|lam them gio)\b/g, 'overtime');
          const terms = [...new Set(q.split(' ').filter(Boolean))];
          const keyword = rank((title) => {
            if (exact)
              return Number(
                Boolean(q) &&
                  (clean(title, true).includes(q) ||
                    clean(window.localize(title), true).includes(clean(values.query, true))),
              );
            const tokens = clean(title, exact).split(' ');
            return terms.filter((t) => tokens.includes(t)).length;
          });
          const vector = [
            /\b(overtime|extra hours|ot)\b/,
            /\b(apply|request|form)\b/,
            /\b(report|summary)\b/,
          ].map((r) => Number(r.test(q)));
          const length = Math.hypot(...vector);
          const semantic =
            hybrid && length
              ? rank(
                  (_, v) =>
                    v.reduce((n, k, i) => n + k * vector[i], 0) / (Math.hypot(...v) * length),
                )
              : [];
          const weight = (list, i) => (list.includes(i) ? 1 / (61 + list.indexOf(i)) : 0);
          const hits = hybrid
            ? rank((_, v, i) => weight(keyword, i) + weight(semantic, i))
            : keyword;
          if (!hits.length)
            return [
              '0 / 3 documents',
              q
                ? 'Try Hybrid, or enter “overtime request”.'
                : 'Enter a query to compare the three titles.',
            ];
          const best = hits[0];
          const position = (list) => (list.includes(best) ? '#' + (list.indexOf(best) + 1) : '—');
          return [
            hybrid ? 'Top result · reciprocal rank fusion' : 'Top result · keyword overlap',
            ['#1', docs[best][0]],
            ['Keyword rank', position(keyword)],
            ...(hybrid ? [['Vector rank', position(semantic)]] : []),
            ...(hits.length > 1 ? [['Runner-up', docs[hits[1]][0]]] : []),
            hybrid
              ? semantic.length
                ? 'Each list contributes 1 / (60 + rank). Try Keywords only to see what changed.'
                : 'No concept matched. The keyword list decides this result.'
              : 'Tied titles keep their sample order. Try Hybrid to include intent.',
          ];
        };
      },
    },
    {
      title: 'When should a reminder fire?',
      description:
        'One invoice is due Friday. Change its due date or mark it paid before the reminder runs.',
      controls:
        '<label>Payment due<select name="day"><option>Friday</option><option>Monday</option></select></label><label>Invoice status<select name="state"><option>Open</option><option>Paid</option></select></label>',
      start() {
        return (_, v) => {
          const paid = v.state === 'Paid';
          return [
            'Invoice #1042',
            ['Friday', !paid && v.day === 'Friday' ? 'Scheduled' : 'No reminder'],
            ['Monday', !paid && v.day === 'Monday' ? 'Scheduled' : 'No reminder'],
            ['Active schedules', paid ? 0 : 1],
            paid
              ? 'Payment cancels the outstanding reminder.'
              : 'Changing the due date replaces the previous schedule.',
          ];
        };
      },
    },
    {
      title: 'Can the assistant edit an ERP record?',
      description:
        'Give a sample session permission to read or edit. Attempt a change, then inspect the saved record.',
      controls:
        '<label>Session scope<select name="scope"><option>Read only</option><option>Read and edit</option></select></label><button value="edit">Rename record</button>',
      start() {
        let revision = 0;
        return (action, v) => {
          const allowed = v.scope === 'Read and edit';
          if (action === 'edit' && allowed) revision++;
          return [
            action === 'edit' ? (allowed ? '200 · Saved' : '403 · Blocked') : '200 · Read',
            ['Record name', revision ? 'Summer ' + revision : 'Spring'],
            ['Revisions', revision],
            allowed
              ? 'The simulated editor can save a new revision.'
              : 'The permission check keeps the stored title unchanged.',
          ];
        };
      },
    },
    {
      title: 'Which part went into this unit?',
      description:
        'A supplier flagged part P07. Compare two units built from the same parts list and decide which one needs inspection.',
      controls:
        '<label>Finished serial<select name="unit"><option>F42</option><option>F43</option><option>F99</option></select></label><label>Status<select name="status"><option>Released</option><option>In repair</option></select></label>',
      start() {
        const ledger = { F42: 'P07', F43: 'P09' };
        return (_, v) =>
          ledger[v.unit]
            ? [
                'Serial history',
                ['Finished unit', v.unit],
                ['Source part', ledger[v.unit]],
                ['Production order', v.unit === 'F42' ? 'MO-17' : 'MO-18'],
                [
                  'Next action',
                  ledger[v.unit] !== 'P07'
                    ? 'No recall match'
                    : v.status === 'In repair'
                      ? 'Inspect P07'
                      : 'Flag for inspection',
                ],
                ledger[v.unit] === 'P07'
                  ? 'This unit contains the flagged part. Its production order identifies the exact component.'
                  : 'This unit used P09. A shared parts list alone would have flagged both units.',
              ]
            : [
                'No serial match',
                ['Unit', v.unit],
                'Check the serial before opening a repair order.',
              ];
      },
    },
    {
      title: 'What changed after confirmation?',
      description:
        'A confirmed shift runs from 08:00 to 16:00. Add overtime and check whether it needs approval.',
      controls:
        '<label>Extra hours<select name="hours"><option>0</option><option>1</option><option>2</option></select></label><button value="approve">Approve</button>',
      start() {
        return (action, v) => {
          const h = Number(v.hours),
            pending = h > 0 && action !== 'approve';
          return [
            pending ? 'Review required' : 'Confirmed',
            ['Scheduled', '8 h'],
            ['Hours worked', 8 + h + ' h'],
            ['Approved hours', (pending ? 8 : 8 + h) + ' h'],
            ['Awaiting approval', (pending ? h : 0) + ' h'],
            pending
              ? 'The new hours need approval before payroll.'
              : 'The approved total reflects this sample shift.',
          ];
        };
      },
    },
    {
      title: 'Shift handover in OneXEOS',
      description:
        'A teammate is away until 14:00. Send the shift report twice, then switch senders to see who gets an automatic reply.',
      controls:
        '<label>Send at<select name="when"><option>13:30</option><option>14:00</option><option>14:30</option></select></label><label>Sender<select name="sender"><option>Minh</option><option>Lan</option></select></label><button value="send">Send report</button>',
      start() {
        const notified = new Set();
        return (action, v) => {
          const away = v.when < '14:00';
          const repeated = notified.has(v.sender);
          if (action && away) notified.add(v.sender);
          return [
            away ? 'Away until 14:00' : 'Available',
            ['File', 'shift.csv'],
            ['Preview', '3 rows'],
            ['08:00 – 12:00', 'Minh'],
            ['12:00 – 16:00', 'Lan'],
            ['16:00 – 20:00', 'An'],
            ['Message', action ? 'Delivered' : 'Draft'],
            action && away
              ? repeated
                ? 'No repeat reply. ' + v.sender + ' already received the return time.'
                : 'Auto-reply to ' + v.sender + ' · I will reply at 14:00.'
              : action
                ? 'No automatic reply after the return time.'
                : 'Preview the file before sending.',
          ];
        };
      },
    },

    {
      title: 'Did higher sales improve profit?',
      description:
        'A manager sees higher sales this month. Include returns and costs before comparing the two periods.',
      controls:
        '<label>Period<select name="period"><option>This month</option><option>Last month</option></select></label><label>Report<select name="basis"><option>After returns</option><option>Before returns</option></select></label>',
      start() {
        return (_, v) => {
          const recent = v.period === 'This month';
          const sales = recent ? 6820000 : 6000000,
            returns = v.basis === 'After returns' ? (recent ? 620000 : 100000) : 0;
          const cost = recent ? 5000000 : 4400000,
            net = sales - returns,
            profit = net - cost;
          const money = (n) => n.toLocaleString('en-US') + ' ₫';
          return [
            v.period + ' · sample store',
            ['Sales', money(sales)],
            ['Returns deducted', money(returns)],
            ['Cost of goods', money(cost)],
            ['Gross profit', money(profit)],
            ['Gross margin', ((profit / net) * 100).toFixed(1) + '%'],
            v.basis === 'After returns'
              ? 'After returns, gross profit fell from 1,500,000 ₫ to 1,200,000 ₫ even as sales rose.'
              : 'Excluding returns makes this month look more profitable. Include them to check the difference.',
          ];
        };
      },
    },
    {
      title: 'Is it safe to issue a receipt?',
      description:
        'The customer shows a transfer screen for order 42. Check whether the payment matches the order before issuing a receipt.',
      controls:
        '<label>Payment status<select name="bank"><option>Pending</option><option>Confirmed</option></select></label><label>Transfer amount<select name="amount"><option value="120000">120,000 ₫</option><option value="100000">100,000 ₫</option></select></label><button value="issue">Issue receipt</button>',
      start() {
        return (action, v) => {
          const confirmed = v.bank === 'Confirmed',
            full = v.amount === '120000',
            ready = confirmed && full;
          return [
            action && ready ? 'Receipt #42 issued' : action ? 'Receipt blocked' : 'Order #42',
            ['Order total', '120,000 ₫'],
            [
              'Confirmed amount',
              confirmed ? Number(v.amount).toLocaleString('en-US') + ' ₫' : '0 ₫',
            ],
            ['Order status', !confirmed ? 'Awaiting payment' : full ? 'Paid' : 'Short by 20,000 ₫'],
            !confirmed
              ? 'Wait for confirmation before completing this sale.'
              : !full
                ? 'The confirmed amount is below the order total. Reconcile the difference.'
                : 'The payment matches the order. The cashier can share the receipt.',
          ];
        };
      },
    },
    {
      title: 'Why is a stored file missing from search?',
      description:
        'A purchase order is missing from the file index. Check the stored object before rebuilding its metadata.',
      controls:
        '<label>Storage check<select name="object"><option>File found in S3</option><option>File missing</option></select></label><button value="rebuild">Rebuild index entry</button>',
      start() {
        return (action, v) => {
          const exists = v.object === 'File found in S3',
            found = exists && action === 'rebuild';
          return [
            'Purchase order · PO-42.pdf',
            ['S3 object', exists ? 'Present' : 'Missing'],
            ['DynamoDB entry', found ? 'Restored' : 'Missing'],
            ['Search result', found ? 'PO-42.pdf' : 'No match'],
            !exists
              ? 'The source file is missing. Restore the file before recreating its index entry.'
              : found
                ? 'Search can find the existing file again without uploading a second copy.'
                : 'The file is intact. Rebuild its missing metadata to make it discoverable.',
          ];
        };
      },
    },
    {
      title: 'What happens to a failed indexing job?',
      description:
        'Two files were indexed. A third could not be read. Try replaying the failed job before and after fixing its source.',
      controls:
        '<label>Source file<select name="source"><option>Unreadable</option><option>Repaired</option></select></label><button value="replay">Replay failed job</button>',
      start() {
        let done = false;
        return (action, v) => {
          if (v.source === 'Unreadable') done = false;
          if (action === 'replay' && v.source === 'Repaired') done = true;
          return [
            'SQS · sample batch',
            ['Indexed files', done ? '3 / 3' : '2 / 3'],
            ['Dead-letter queue', done ? 'Empty' : '1 failed job'],
            ['Already indexed files', 'Unchanged'],
            done
              ? 'Only the failed file needed another attempt.'
              : v.source === 'Repaired'
                ? 'Replay the isolated job to finish the batch.'
                : action
                  ? 'Replaying cannot repair the file. Fix the source before retrying.'
                  : 'The failed job is isolated so other files can finish.',
          ];
        };
      },
    },
    {
      title: 'Shift handover · Who covers the gap?',
      description:
        'Minh needs to leave at 14:00. Check a teammate’s availability, coordinate in chat and submit a shift change for approval.',
      controls:
        '<label>Proposed cover<select name="cover"><option value="Lan">Lan · from 14:00</option><option value="An">An · from 15:00</option></select></label><button value="ask">Ask in chat</button><button value="submit">Submit request</button>',
      start() {
        let confirmed = false,
          submitted = false;
        return (action, v) => {
          const full = v.cover === 'Lan';
          if (!action) {
            confirmed = false;
            submitted = false;
          }
          if (action === 'ask') confirmed = true;
          if (action === 'submit' && confirmed && full) submitted = true;
          return [
            'Shift handover · 14:00 – 16:00',
            [
              'Team chat',
              confirmed
                ? v.cover + ' · available at ' + (full ? '14:00' : '15:00')
                : 'No reply yet',
            ],
            ['Uncovered time', confirmed ? (full ? 'None' : '14:00 – 15:00') : '2 h'],
            [
              'HR request',
              submitted ? 'Pending approval' : action === 'submit' ? 'Blocked' : 'Draft',
            ],
            ['Current assignee', 'Minh'],
            submitted
              ? 'The shift stays with Minh until the request is approved.'
              : !confirmed
                ? 'Ask for coverage in chat before submitting the request.'
                : full
                  ? 'The full shift is covered. Submit the request for approval.'
                  : 'An cannot cover the first hour. Check whether Lan is available earlier.',
          ];
        };
      },
    },
  ];
  const appStore = 'https://apps.apple.com/vn/app/onexeos/id6826167643';
  const productPages = {
    0: ['OneXEOS POS', 'diem-ban-pos'],
    2: ['OneXEOS AI', 'nhan-vien-ao-ai'],
    5: ['OneXEOS manufacturing', 'san-xuat'],
    6: ['OneXEOS HR', 'nhan-su-tien-luong'],
    7: ['OneXEOS on the App Store', appStore],
    12: ['OneXEOS on the App Store', appStore],
  };
  function open(index) {
    const product = select('#lab-product'),
      page = productPages[index];
    product.hidden = !page;
    if (page) {
      product.href =
        page[1] === appStore ? appStore : 'https://onexeos.com/vi/he-sinh-thai/' + page[1];
      product.textContent = page[0];
    } else product.removeAttribute('href');
    const example = examples[index],
      run = example.start();
    select('h2').textContent = example.title;
    select('#intro').textContent = example.description;
    select('#lab-note').href = document.querySelector('#copy .stack a').getAttribute('href');
    form.innerHTML = example.controls;
    if (form.elements.query) form.elements.query.value = window.localize(form.elements.query.value);
    if (+index === 1 && useCatalog) form.elements.dest.value = 'Catalog';
    function render(action) {
      const result = run(action, Object.fromEntries(new FormData(form)));
      hint.textContent = result.pop();
      output.replaceChildren();
      for (const entry of result) {
        const row = document.createElement('span');
        if (Array.isArray(entry)) {
          const value = document.createElement('b');
          value.textContent = entry[1];
          row.append(entry[0], value);
        } else row.textContent = entry;
        output.append(row);
      }
    }
    form.oninput = () => render();
    form.onsubmit = (e) => {
      e.preventDefault();
      render(e.submitter?.value);
    };
    render();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lab]');
    if (trigger && !dialog.open) open(+trigger.dataset.lab);
  });
  select('#dismiss').onclick = () => dialog.close();
  select('#restart').onclick = () => {
    const id = document.querySelector('#copy [data-lab]').dataset.lab;
    open(+id);
  };
})();
