// Classic script following dawn.js. The same scene order drives touch scrolling and sharing.
(() => {
  const root = document.documentElement;
  const touchScreen = matchMedia('(pointer: coarse)');
  const track = document.createElement('div');
  track.id = 'stops';
  track.setAttribute('aria-hidden', 'true');
  track.append(...routeOrder.map(() => document.createElement('div')));
  document.body.append(track);
  let fromScroll = false;
  let width = innerWidth,
    resizing = false,
    resizeTimer;
  const at = () => Number(journey.getAttribute('aria-valuenow')) - 1;
  const enabled = () => root.classList.contains('snap');
  function align() {
    if (!enabled() || fromScroll) return;
    const next = track.children[at()].offsetTop;
    if (Math.abs(scrollY - next) > 1) scrollTo({ top: next, behavior: 'instant' });
  }
  function enable() {
    root.classList.toggle(
      'snap',
      touchScreen.matches && CSS.supports('scroll-snap-type', 'y mandatory'),
    );
    if (enabled()) history.scrollRestoration = 'manual';
    align();
  }
  function scrollStage() {
    if (!enabled() || document.querySelector('dialog[open],nav.open') || visualViewport?.scale > 1)
      return;
    if (width !== innerWidth) return rotate();
    if (resizing) return;
    const size = track.children[1].offsetTop;
    if (!size) return;
    const pos = Math.min(routeOrder.length - 1, Math.max(0, Math.round(scrollY / size)));
    const previous = at();
    if (pos === previous) return;
    const id = routeOrder[pos],
      step = pos - routeOrder.indexOf(id);
    const dir = pos > previous ? 1 : -1;
    fromScroll = true;
    try {
      if (id === activeDemo && id !== 6 && current !== 3) setStep(step);
      else if (id === 6 || id === 12) {
        year = id === 12 ? 3 : step;
        show(2, current === 2, false, step, dir);
      } else if (projectScenes.includes(id)) {
        project = projectScenes.indexOf(id);
        show(1, current === 1, false, step, dir);
      } else if (id === 7 && current === 3 && activeDemo === 7) setStep(step);
      else show(id === 5 ? 0 : id - 4, false, false, step, dir);
    } finally {
      fromScroll = false;
    }
  }
  // WebKit can report a scroll using the old offset and the new snap interval
  // before it fires resize. Preserve the selected scene across that relayout.
  function rotate() {
    if (width === innerWidth && !resizing) return;
    width = innerWidth;
    resizing = true;
    clearTimeout(resizeTimer);
    align();
    resizeTimer = setTimeout(() => {
      align();
      resizing = false;
    }, 180);
  }
  enable();
  addEventListener('resize', rotate);
  touchScreen.addEventListener('change', enable);
  addEventListener('stage', align);
  addEventListener('pageshow', align);
  addEventListener('scroll', scrollStage, { passive: true });
  new ResizeObserver(align).observe(track.children[0]);
  const feedback = document.createElement('div');
  feedback.id = 'link-status';
  feedback.setAttribute('role', 'status');
  frame.append(feedback);
  let timer;
  $('#share').onclick = async () => {
    const url = new URL(location.pathname, location.origin);
    const preview = current === 3 && activeDemo !== 7;
    let slug =
      current === 1
        ? notes[project]
        : current === 2 && year === 3
          ? 'team'
          : labels[current].toLowerCase();
    if (current === 1 && project === 0) slug = mobileRoutes[sceneStep];
    else if (!preview && (sceneStep || useCatalog))
      slug += '/' + (sceneStep + 1) + (useCatalog ? '/catalog' : '');
    url.hash = slug;
    closeMenu();
    window.countVisit?.('share', slug.split('/')[0]);
    try {
      if (navigator.share && touchScreen.matches)
        await navigator.share({ url: url.href, title: document.title });
      else {
        await navigator.clipboard.writeText(url.href);
        feedback.textContent = 'Link copied';
        clearTimeout(timer);
        timer = setTimeout(() => (feedback.textContent = ''), 2400);
      }
    } catch (error) {
      if (error.name !== 'AbortError') prompt(window.localize('Copy step link'), url.href);
    }
  };
})();
