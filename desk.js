(() => {
  const frame = document.querySelector('#frame'),
    toggle = document.querySelector('#world-toggle');
  // Sample a detached path so reading the curve never flushes page layout.
  const flight = document.querySelector('#flight').cloneNode(false),
    plane = document.querySelector('#plane');
  const length = flight.getTotalLength();
  let position = 0,
    animation = 0,
    section = 0;
  function setCompact(compact) {
    frame.classList.toggle('compact', compact);
    toggle.setAttribute('aria-pressed', String(!compact));
  }
  try {
    setCompact(localStorage.getItem('vsean.desk') === 'compact');
  } catch {}
  function draw(t, bank = 0) {
    position = t;
    const point = flight.getPointAtLength(length * t),
      next = flight.getPointAtLength(length * t + 1);
    const yaw = Math.atan2(
      ((next.y - point.y) * innerHeight) / 900,
      ((next.x - point.x) * innerWidth) / 1440,
    );
    plane.style.transform = `translate(${point.x / 14.4}vw, ${point.y / 9}vh)`;
    plane.style.setProperty('--yaw', yaw + 'rad');
    plane.style.setProperty('--roll', 25 + bank + 'deg');
  }
  window.movePlane = (i, immediate) => {
    const dest = [0.91, 0.22, 0.52, 0.73, 0.97][i],
      start = position;
    section = i;
    cancelAnimationFrame(animation);
    if (immediate || window.still || !plane.offsetParent || start === dest) {
      plane.classList.remove('flying');
      draw(dest);
      return;
    }
    plane.classList.add('flying');
    const begin = performance.now();
    function travel(now) {
      const p = Math.min(1, Math.max(0, (now - begin) / 1050));
      draw(start + (dest - start) * p * p * (3 - 2 * p), Math.sin(p * Math.PI * 2) * 25);
      if (p < 1) animation = requestAnimationFrame(travel);
      else plane.classList.remove('flying');
    }
    animation = requestAnimationFrame(travel);
  };
  toggle.onclick = () => {
    const compact = !frame.classList.contains('compact');
    setCompact(compact);
    window.movePlane(section, true);
    try {
      localStorage.setItem('vsean.desk', compact ? 'compact' : 'full');
    } catch {}
  };
  addEventListener('resize', () => window.movePlane(section, true));
})();
