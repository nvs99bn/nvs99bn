// Set the canvas color before the body paints, including deep links and restored tabs.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme:dark)');
  const palettes = {
    light: ['#fffaf3', '#fff3de', '#fce5d3', '#fff4e9', '#fff1d7'],
    dark: ['#191715', '#211919', '#2a1c16', '#201a22', '#221b15'],
    color: ['#ffe9c9', '#ffdcac', '#ffcfab', '#ffdccd', '#ffe2bb'],
  };
  const modes = Object.keys(palettes);
  const key = 'vsean.theme';
  const read = () => {
    try {
      const saved = localStorage.getItem(key);
      if (modes.includes(saved)) return saved;
    } catch {}
    return system.matches ? 'dark' : 'light';
  };
  let mode = read(),
    section = 0;
  if (document.currentScript.hasAttribute('data-stage')) {
    const name = location.hash.slice(1).split('/')[0];
    section =
      !name || name === 'home'
        ? 0
        : ['experience', 'team'].includes(name)
          ? 2
          : name === 'ask'
            ? 3
            : name === 'contact'
              ? 4
              : 1;
  }
  function paint() {
    const tone = palettes[mode][section];
    root.dataset.theme = mode;
    root.style.colorScheme = mode === 'dark' ? 'dark' : 'light';
    root.style.setProperty('--tone', tone);
    document.querySelector('meta[name=theme-color]').content = tone;
    const frame = document.querySelector('#frame');
    if (frame) {
      frame.dataset.theme = mode;
      frame.style.setProperty('--ink', mode === 'dark' ? '#fffaf3' : '#382720');
    }
  }
  function render() {
    paint();
    const button = document.querySelector('#theme');
    if (!button) return;
    document.querySelector('link[rel=icon]').href = 'assets/dawn/' + mode + '-favicon.svg';
    button.querySelector('.glyph').className =
      'glyph glyph-' + { light: 'sun', dark: 'moon', color: 'dusk' }[mode];
    button.title = 'Theme: ' + mode + ' · Switch to ' + modes[(modes.indexOf(mode) + 1) % 3];
    button.setAttribute('aria-label', button.title);
    window.dispatchEvent(new Event('portfolio-theme'));
  }
  paint();
  window.paintPortfolioSection = (index) => {
    section = index;
    paint();
  };
  document.addEventListener('DOMContentLoaded', () => {
    render();
    document.querySelector('#theme').addEventListener('click', () => {
      mode = modes[(modes.indexOf(mode) + 1) % 3];
      try {
        localStorage.setItem(key, mode);
      } catch {}
      render();
    });
  });
  const sync = () => {
    const next = read();
    if (next !== mode) {
      mode = next;
      render();
    }
  };
  addEventListener('storage', sync);
  addEventListener('pageshow', sync);
  system.addEventListener('change', sync);
})();
