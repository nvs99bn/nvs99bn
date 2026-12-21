(() => {
  const $ = (id) => document.getElementById(id);
  const vi = document.documentElement.lang === 'vi';
  const language = $('language');
  try {
    localStorage.setItem('vsean.language', vi ? 'vi' : 'en');
  } catch {}
  language.addEventListener('click', () => {
    try {
      localStorage.setItem('vsean.language', vi ? 'en' : 'vi');
    } catch {}
  });
  for (const a of document.querySelectorAll('nav a')) {
    const path = location.pathname
      .split('/')
      .pop()
      .replace(/\.html$/, '');
    if (a.getAttribute('href') === path) a.setAttribute('aria-current', 'page');
  }
  if (!$('flow-data')) return;
  const flows = JSON.parse($('flow-data').textContent);
  const paths = {
    phone: 'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM10 5h4m-3 14h2',
    gate: 'M12 2 3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6',
    receipt: 'M5 3h14v18l-4-2-3 2-3-2-4 2ZM9 8h6m-6 4h4',
    store: 'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
    layers: 'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  };
  let current;
  const nodes = Array.from({ length: 4 }, (_, i) => {
    const btn = document.createElement('button');
    btn.innerHTML =
      '<span class="tile"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></span><span class="node-text"></span>';
    btn.onclick = () => set(current.flow, i, current.failed);
    $('nodes').append(btn);
    return btn;
  });
  function set(flow, step, failed) {
    const hash = '#' + flow.id + '/' + (step + 1) + (failed ? '/fault' : '');
    history.replaceState(null, '', hash);
    draw();
  }
  function draw() {
    const [slug, n, mode] = location.hash.slice(1).split('/');
    const flow = flows.find((f) => f.id === slug) || flows[0];
    const step = /^[1-4]$/.test(n) ? Number(n) - 1 : 0;
    const failed = mode === 'fault';
    current = { flow, step, failed };
    language.hash = location.hash;
    for (const a of $('topics').children) {
      if (a.hash === '#' + flow.id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
    $('scenario').textContent = flow.prompt;
    $('normal').setAttribute('aria-pressed', !failed);
    $('fault').textContent = flow.fault;
    $('fault').setAttribute('aria-pressed', failed);
    $('diagram').classList.toggle('failed', failed);
    nodes.forEach((node, i) => {
      const [icon, name] = flow.steps[i];
      node.querySelector('path').setAttribute('d', paths[icon]);
      node.querySelector('.node-text').textContent = name;
      node.setAttribute('aria-pressed', i === step);
      node.classList.toggle('passed', i < step);
    });
    $('position').textContent = (vi ? 'Bước ' : 'Step ') + '0' + (step + 1) + ' / 04';
    $('step').textContent = flow.steps[step][1];
    $('explanation').textContent = flow.steps[step][failed ? 3 : 2];
    $('back').disabled = !step;
    $('next').textContent =
      step === 3 ? (vi ? 'Xem lại ↺' : 'Restart ↺') : vi ? 'Bước tiếp →' : 'Next step →';
    $('note').href = flow.note;
    $('essay').hidden = !flow.article;
    if (flow.article) $('essay').href = flow.article;
  }
  $('normal').onclick = () => set(current.flow, current.step, false);
  $('fault').onclick = () => set(current.flow, current.step, true);
  $('back').onclick = () => set(current.flow, Math.max(0, current.step - 1), current.failed);
  $('next').onclick = () => set(current.flow, (current.step + 1) % 4, current.failed);
  $('copy-link').onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $('copy-link').textContent = vi ? 'Đã sao chép' : 'Copied';
      setTimeout(() => ($('copy-link').textContent = vi ? 'Sao chép liên kết' : 'Copy link'), 1600);
    } catch {
      window.prompt(vi ? 'Sao chép liên kết' : 'Copy link', location.href);
    }
  };
  addEventListener('hashchange', draw);
  draw();
})();
