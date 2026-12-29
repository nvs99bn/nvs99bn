(() => {
  const apiRoot = 'https://vsean-ask.nvs99bn.workers.dev';
  const hosted = location.origin === 'https://vsean.dev';
  const services =
    document.querySelector('meta[name="portfolio-services"]')?.content.split(' ') || [];
  const lang = () => (document.documentElement.lang === 'vi' ? 'vi' : 'en');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const brand = document.querySelector('#logo img,header>a:first-child img');
  if (brand && !document.querySelector('.portrait')) {
    const apply = () => {
      const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      const src =
        'assets/dawn/' +
        theme +
        (reduced.matches || matchMedia('(pointer: coarse), (max-width: 820px)').matches
          ? '-wordmark.svg'
          : '-signature.gif');
      if (brand.getAttribute('src') !== src) brand.src = src;
    };
    apply();
    addEventListener('portfolio-theme', apply);
    reduced.addEventListener('change', apply);
  }
  const currentPage =
    location.pathname
      .split('/')
      .pop()
      .replace(/\.html$/, '') || 'home';
  if (
    (hosted || services.includes('events')) &&
    !navigator.globalPrivacyControl &&
    navigator.doNotTrack !== '1'
  ) {
    if (hosted) {
      // Defer the Web Vitals beacon until the first render. Share the DNT/GPC guard.
      const loadMetrics = () => {
        const beacon = document.createElement('script');
        beacon.type = 'module';
        beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
        beacon.dataset.cfBeacon = JSON.stringify({ token: '52f33e31f45c4970a525fffea5e85cc5' });
        document.head.append(beacon);
      };
      if (document.readyState === 'complete') loadMetrics();
      else window.addEventListener('load', loadMetrics, { once: true });
    }
    window.countVisit = (event, target) =>
      fetch((hosted ? apiRoot : '') + '/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, target }),
        keepalive: true,
        referrerPolicy: 'no-referrer',
        credentials: 'omit',
        redirect: 'error',
      }).catch(() => {});
    const pageName = () => {
      const name = location.hash.slice(1).split('/')[0];
      return ['employee-app', 'retail-pos', 'retail-manager', 'shop-lite'].includes(name)
        ? 'checkout-retries'
        : name || 'home';
    };
    let previous = document.querySelector('#frame') ? pageName() : currentPage;
    const fromQR =
      currentPage === 'card' && new URLSearchParams(location.search).get('src') === 'qr';
    window.countVisit('view', fromQR ? 'card-qr' : previous);
    if (currentPage === 'card') {
      document.addEventListener('click', (e) => {
        if (e.target.closest('a[download="VSean.vcf"]')) window.countVisit('download', 'vcard');
        if (e.target.closest('a[download="VSean-QR.png"]'))
          window.countVisit('download', 'card-qr');
      });
    }
    addEventListener('stage', () => {
      const name = pageName();
      if (name !== previous) {
        previous = name;
        window.countVisit('view', name);
      }
    });
    document.addEventListener('click', (e) => {
      if (e.target.closest('a[href^="mailto:"]')) window.countVisit('contact', 'mailto');
      if (e.target.closest('a[href^="https://www.linkedin.com/in/"]'))
        window.countVisit('contact', 'linkedin');
      if (e.target.closest('a[href$="VSean-CV.pdf"]')) window.countVisit('download', 'cv');
    });
  }
  if (
    'serviceWorker' in navigator &&
    location.protocol === 'https:' &&
    !document.querySelector('meta[name=local-inbox]')
  ) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let loaded;
  const read = () => (loaded ??= fetch('work.json').then((r) => r.json()));
  if (document.querySelector('article') && !document.body.classList.contains('library')) {
    read()
      .then((rows) => {
        const item = rows.find((x) => x.slug === currentPage);
        if (!item) return;
        const section = document.createElement('section');
        section.className = 'decision';
        const render = () => {
          const values = item[lang()];
          section.replaceChildren();
          for (const [i, label] of ['Problem', 'My decision', 'Outcome'].entries()) {
            const h = document.createElement('b'),
              p = document.createElement('p');
            h.textContent = window.localize(label);
            p.textContent = values[i + 1];
            section.append(h, p);
          }
          const a = document.createElement('a');
          a.href = 'overview#' + item.slug;
          a.textContent = window.localize('Related skills') + ' ↗';
          section.append(a);
        };
        render();
        document.querySelector('article').append(section);
        addEventListener('portfolio-language', render);
      })
      .catch(() => {});
  }
  if (!document.querySelector('#frame')) return;
  let last;
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  // Follow-up questions stay in memory and use the same public evidence as Quick view.
  window.followUp = async (question, source, answer) => {
    const q = clean(question);
    const intent = /\b(outcome|impact|result|benefit|ket qua|tac dong|hieu qua)\b/.test(q)
      ? 3
      : /\b(decision|approach|trade off|tradeoff|how did you solve|giai phap|quyet dinh|cach xu ly)\b/.test(
            q,
          )
        ? 2
        : /\b(problem|challenge|bai toan|kho khan)\b/.test(q)
          ? 1
          : 0;
    if (!intent) return false;
    const rows = await read().catch(() => []);
    const keys = words(q) || [];
    let best = 0,
      match;
    for (const row of rows) {
      const tags = new Set(words(row.keywords + ' ' + row.skills.join(' ')));
      const score = keys.filter((k) => tags.has(k)).length;
      if (score > best) {
        best = score;
        match = row;
      }
    }
    const item = match || (!q.match(/\b(of|for|about|cua|ve)\b/) ? last : null);
    if (!item) return false;
    const set = () => {
      answer.textContent = item[lang()][intent];
      source.href = item.slug;
      source.textContent = window.localize('Read engineering note');
      source.hidden = false;
    };
    set();
    last = item;
    return true;
  };
  const observeSource = new MutationObserver(async () => {
    const src = document.querySelector('#source');
    if (!src || src.hidden) return;
    const slug = src.getAttribute('href')?.split('#')[0];
    if (!slug) return;
    const item = (await read().catch(() => [])).find((x) => x.slug === slug);
    if (!src.isConnected || src.hidden || src.getAttribute('href')?.split('#')[0] !== slug) return;
    last = item;
    const field = document.querySelector('#copy input');
    if (field && item)
      field.placeholder =
        lang() === 'vi' ? 'Hỏi tiếp “Kết quả ra sao?”' : 'Try asking “What was the outcome?”';
  });
  observeSource.observe(document.querySelector('#copy'), {
    subtree: true,
    attributes: true,
    attributeFilter: ['href', 'hidden'],
  });
  const cloud = document.querySelector('meta[name="vsean-cloud"]')?.content === 'enabled';
  const assistant = (cloud ? apiRoot : '') + '/api/assistant';
  if (cloud || services.includes('assistant')) {
    const enhance = () => {
      const form = document.querySelector('#copy form');
      if (!form || form.querySelector('.remote')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'remote';
      button.textContent = 'AI';
      button.title = window.localize(
        cloud ? 'Send this question to Cloudflare AI' : 'Ask the server using public project notes',
      );
      button.setAttribute('aria-label', button.title);
      form.append(button);
      button.onclick = async () => {
        const input = form.querySelector('input'),
          question = input.value.trim();
        if (!question) {
          input.focus();
          return;
        }
        if (cloud && !button.dataset.accepted) {
          if (
            !confirm(
              window.localize(
                'Send this question to Cloudflare AI? Leave out private details. Use the search icon to keep questions on this device.',
              ),
            )
          )
            return;
          button.dataset.accepted = 'yes';
        }
        const id = ++token;
        const out = document.querySelector('#answer'),
          a = document.querySelector('#source');
        out.textContent = window.localize('Searching…');
        a.hidden = true;
        button.disabled = true;
        try {
          const r = await fetch(assistant, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            redirect: 'error',
            body: JSON.stringify({
              question,
              lang: lang(),
              ...(cloud && last ? { context: last.slug } : {}),
            }),
            signal: AbortSignal.timeout(18000),
          });
          if (!r.ok) throw Error();
          const result = await r.json();
          const source = (await read()).find((row) => row.slug === result.sources?.[0]);
          if (token !== id) return;
          if (!source || !result.answer) throw Error();
          out.textContent = result.answer;
          if (source) {
            a.href = source.slug;
            a.textContent = window.localize('Read engineering note');
            a.hidden = false;
          }
        } catch {
          if (token === id) await ask(question);
        } finally {
          button.disabled = false;
        }
      };
    };
    enhance();
    addEventListener('stage', enhance);
  }
})();
