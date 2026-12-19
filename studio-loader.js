// Keep the portfolio readable while the renderer and GPU initialize.
(() => {
  let pending = false;
  function start() {
    if (pending) return;
    pending = true;
    const script = document.createElement('script');
    script.src = 'sculpture.js';
    script.onerror = () => {
      document.querySelector('#pause').hidden = true;
    };
    document.body.append(script);
  }
  if (window.currentStage.id !== 5) {
    start();
    return;
  }
  // The home page starts with a frame rendered from the same scene. Load the
  // interactive renderer on first engagement, or immediately on any project.
  const canvas = document.querySelector('#visual canvas');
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
