(() => {
  const bar = document.querySelector('.topics-bar');
  const lang = document.getElementById('language');
  function syncLink() {
    lang.hash = location.hash;
  }
  addEventListener('hashchange', syncLink);
  syncLink();
  if (bar) {
    bar.hidden = false;
    const chips = [...bar.querySelectorAll('button')];
    const cards = document.querySelectorAll('[data-category]');
    function filter() {
      const topic =
        chips.find((c) => '#' + c.dataset.topic === location.hash)?.dataset.topic || 'all';
      chips.forEach((b) => b.setAttribute('aria-pressed', b.dataset.topic === topic));
      for (const card of cards) card.hidden = topic !== 'all' && card.dataset.category !== topic;
      syncLink();
    }
    for (const chip of chips)
      chip.onclick = () => {
        const key = chip.dataset.topic;
        history.replaceState(
          null,
          '',
          location.pathname + location.search + (key === 'all' ? '' : '#' + key),
        );
        filter();
      };
    filter();
    addEventListener('hashchange', filter);
    return;
  }
  const article = document.querySelector('.journal-text');
  if (!article) return;
  document.querySelector('body>nav a[href^="blog"]')?.setAttribute('aria-current', 'page');
  const prog = document.getElementById('read-progress');
  const toc = document.querySelector('.contents details');
  const narrow = matchMedia('(max-width: 860px)');
  function adapt() {
    toc.open = !narrow.matches;
  }
  adapt();
  narrow.addEventListener('change', adapt);
  const links = [...toc.querySelectorAll('a')];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  let pending = false,
    last = -1;
  function paint() {
    pending = false;
    const end = Math.max(1, scrollY + article.getBoundingClientRect().bottom - innerHeight);
    prog.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / end)) + ')';
    const current =
      sections.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.35).length - 1;
    if (current !== last) {
      links.forEach((link, i) => {
        if (i === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      last = current;
    }
  }
  function refresh() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(paint);
    }
  }
  addEventListener('scroll', refresh, { passive: true });
  addEventListener('resize', refresh);
  new ResizeObserver(refresh).observe(article);
  refresh();
})();
