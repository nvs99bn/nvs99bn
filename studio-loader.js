// Keep the portfolio readable while the renderer and GPU initialize.
(() => {
  const host = document.querySelector('#visual');
  const canvas = host.querySelector('canvas');
  const poster = host.querySelector('.studio-poster');
  poster.onload = () => {
    host.classList.remove('poster-failed');
    host.classList.add('poster-loaded');
  };
  poster.onerror = () => host.classList.add('poster-failed');
  if (poster.complete) {
    if (poster.naturalWidth) poster.onload();
    else poster.onerror();
  }
  setTimeout(() => {
    if (!poster.complete) host.classList.add('poster-failed');
  }, 15000);
  let pending = false;
  function start() {
    if (pending) return;
    pending = true;
    const script = document.createElement('script');
    script.src = 'sculpture.js';
    setTimeout(() => {
      if (!host.classList.contains('ready')) host.classList.add('loading-timeout');
    }, 15000);
    script.onerror = () => {
      canvas.hidden = true;
      document.querySelector('#pause').hidden = true;
    };
    document.body.append(script);
  }
  if (window.currentStage.id !== 5) {
    start();
    return;
  }
  // Prepare the first interactive frame while the visitor reads the introduction.
  if (matchMedia('(pointer: coarse)').matches && !window.still && !navigator.connection?.saveData) {
    const warm = () => {
      if (document.hidden || pending) return;
      if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1200 });
      else start();
    };
    setTimeout(warm, 1800);
  }
  window.addEventListener('stage', start, { once: true });
  canvas.addEventListener('pointermove', start, { once: true });
  canvas.addEventListener('pointerdown', start, { once: true });
  document.querySelector('#pause').addEventListener('click', start, { once: true });
  let origin;
  canvas.addEventListener('pointerdown', (event) => {
    if (canvas.onpointerdown) return;
    origin = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (origin === undefined || canvas.onpointerdown) return;
    canvas.dataset.initialTurn = String(event.clientX - origin);
  });
  canvas.addEventListener('lostpointercapture', () => {
    origin = undefined;
  });
})();
