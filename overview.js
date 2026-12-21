(async () => {
  const $ = (selector) => document.querySelector(selector);
  const vi = () => document.documentElement.lang === 'vi';
  const t = (en, vn) => (vi() ? vn : en);
  const make = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const response = await fetch('work.json');
  if (!response.ok) return;
  const work = await response.json();
  const skills = ['All', ...new Set(work.flatMap((row) => row.skills))];
  let selected = work.find((row) => row.slug === location.hash.slice(1)) || work[0],
    skill = 'All',
    step = 1;
  const stages = ['Problem', 'My decision', 'Outcome'];
  const translated = {
    Question: 'Câu hỏi',
    Component: 'Linh kiện',
    Assembly: 'Lắp ráp',
    Repair: 'Sửa chữa',
    Clock: 'Chấm công',
    'Shift review': 'Duyệt ca',
    Payroll: 'Tính lương',
    Receipt: 'Hóa đơn',
    Assistant: 'Trợ lý',
    'ERP session': 'Phiên ERP',
    Channel: 'Kênh chat',
    Handover: 'Bàn giao',
    Specification: 'Đặc tả',
    'Agent + tests': 'AI + kiểm thử',
    Review: 'Nghiệm thu',
    Mapping: 'Ánh xạ',
    'Partner API': 'API đối tác',
    'Keyword + vector': 'Từ khóa + vector',
  };
  function detail() {
    const row = selected[vi() ? 'vi' : 'en'];
    $('#focus').textContent = row[0];
    $('#detail b').textContent = window.localize(stages[step]);
    $('#detail p').textContent = row[step + 1];
    $('#read').href = selected.slug;
    const route =
      selected.slug === 'ticket-workflow'
        ? 'team'
        : selected.slug === 'checkout-retries'
          ? 'retail-pos'
          : selected.slug;
    $('#explore').href = './#' + route + (route === 'retail-pos' ? '' : '/' + (step + 1));
    [...$('#layers').children].forEach((el, i) => el.setAttribute('aria-pressed', step === i));
  }
  function system() {
    $('#system').hidden = false;
    $('#layers').replaceChildren(
      ...selected.flow.map((name, i) => {
        const btn = make('button', vi() ? translated[name] || name : name);
        btn.dataset.number = '0' + (i + 1);
        btn.setAttribute('aria-label', btn.textContent + ' · ' + window.localize(stages[i]));
        btn.onclick = () => {
          step = i;
          detail();
        };
        return btn;
      }),
    );
    detail();
  }
  function render() {
    $('#filters').replaceChildren(
      ...skills.map((key) => {
        const btn = make('button', window.localize(key));
        btn.setAttribute('aria-pressed', skill === key);
        btn.onclick = () => {
          skill = key;
          const rows = work.filter((x) => key === 'All' || x.skills.includes(key));
          if (!rows.includes(selected)) selected = rows[0];
          step = 1;
          render();
          $('#filters').children[skills.indexOf(key)].focus({ preventScroll: true });
          selectLink();
        };
        return btn;
      }),
    );
    const list = $('#projects');
    list.replaceChildren(
      ...work
        .filter((r) => skill === 'All' || r.skills.includes(skill))
        .map((r) => {
          const values = r[vi() ? 'vi' : 'en'];
          const item = make('button', '');
          item.className = 'pick';
          item.setAttribute('aria-pressed', r === selected);
          item.append(
            make(
              'time',
              r.date ? r.date.slice(5) + ' / ' + r.date.slice(0, 4) : t('Team', 'Đội ngũ'),
            ),
            make('strong', values[0]),
            make('span', values[3]),
            make('em', r.skills.map(window.localize).join(' · ')),
          );
          item.onclick = () => {
            selected = r;
            step = 1;
            for (const card of list.children) card.setAttribute('aria-pressed', item === card);
            system();
            selectLink();
            if (list.scrollWidth > list.clientWidth)
              list.scrollLeft = item.offsetLeft - list.firstElementChild.offsetLeft;
          };
          return item;
        }),
    );
    const card = list.querySelector('[aria-pressed=true]');
    list.scrollLeft = card.offsetLeft - list.firstElementChild.offsetLeft;
    system();
  }
  function selectLink() {
    history.replaceState(null, '', '#' + selected.slug);
    window.countVisit?.('case', selected.slug);
  }
  render();
  if (location.hash === '#' + selected.slug)
    requestAnimationFrame(() => $('#work').scrollIntoView());
  addEventListener('portfolio-language', render);
  const field = $('#jd'),
    results = $('#matches');
  const skillsByNote = {
    'eventbridge-billing': [
      'AWS',
      'Lambda',
      'S3',
      'SQS',
      'DynamoDB',
      'EventBridge',
      'Step Functions',
      'Cognito',
      'IAM',
      'API Gateway',
      'CloudFormation',
      'STS',
    ],
    'platform-sync': ['React', 'TypeScript', 'ERP', 'Webhook', 'Webhooks'],
    'vietnamese-search': ['RAG', 'Chatbot', 'Elasticsearch', 'Embeddings'],
    manufacturing: ['Manufacturing', 'BOM', 'Sản xuất'],
    'hr-payroll': ['Payroll', 'HR', 'Chấm công', 'Nhân sự'],
    'checkout-retries': ['Flutter', 'iOS', 'Android', 'POS'],
    'mcp-permissions': ['MCP', 'Model Context Protocol'],
    'internal-chat': ['Chat', 'MongoDB', 'Redis'],
    'ticket-workflow': ['Code review', 'Leadership', 'AI agents'],
  };
  const normalize = (s) =>
    ' ' +
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9+#]+/g, ' ')
      .trim() +
    ' ';
  function compare() {
    const text = normalize(field.value);
    const found = (s) => text.includes(normalize(s));
    const hits = work
      .map((row) => ({
        row,
        matched: [
          ...new Set([
            ...(skillsByNote[row.slug] || []),
            ...row.skills.filter((x) => !['Product', 'Data'].includes(x)),
          ]),
        ].filter(found),
      }))
      .filter((x) => x.matched.length)
      .sort((a, b) => b.matched.length - a.matched.length);
    const gaps = [
      'Java',
      'Kotlin',
      'Spring Boot',
      'C#',
      '.NET',
      'Azure',
      'GCP',
      'Kubernetes',
      'Ruby',
      'Rust',
      'Swift',
      'PHP',
      'Angular',
      'Vue',
      'Terraform',
    ].filter(found);
    results.replaceChildren();
    if (!hits.length)
      results.append(
        make('p', t('No matching project keywords found.', 'Chưa tìm thấy từ khóa dự án phù hợp.')),
      );
    for (const { row, matched } of hits) {
      const a = make('a', row[vi() ? 'vi' : 'en'][0] + ' ↗');
      a.href = row.slug;
      const p = make('p', '');
      p.append(a, make('span', ' · ' + matched.join(', ')));
      results.append(p);
    }
    if (gaps.length)
      results.append(
        make(
          'p',
          t('Ask about skills missing from these notes — ', 'Kỹ năng cần xác nhận thêm — ') +
            gaps.join(', '),
        ),
      );
  }
  $('#compare').onclick = compare;
  field.oninput = () => results.replaceChildren();
  $('#clear-jd').onclick = () => {
    field.value = '';
    results.replaceChildren();
    field.focus();
  };
  addEventListener('portfolio-language', () => {
    if (results.childElementCount) compare();
  });
  $('#activity').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const r = await fetch('https://api.github.com/repos/nvs99bn/nvs99bn/commits?per_page=3', {
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw Error();
      const commits = await r.json();
      $('#commits').replaceChildren(
        ...commits.map((c) => {
          const li = make('li', c.commit.author.date.slice(0, 10) + ' · '),
            a = make('a', c.commit.message.split('\n')[0]);
          a.href = 'https://github.com/nvs99bn/nvs99bn/commit/' + encodeURIComponent(c.sha);
          li.append(a);
          return li;
        }),
      );
      btn.hidden = true;
    } catch {
      btn.disabled = false;
      btn.textContent = window.localize('Retry loading commits');
    }
  };
})();
