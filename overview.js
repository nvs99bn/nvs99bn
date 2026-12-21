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
