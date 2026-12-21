(() => {
  const html = document.documentElement;
  const button = document.querySelector('#language');
  const key = 'vsean.language';
  const originalTitle = document.title;
  const months = [
    'JAN',
    'FEB',
    'MAR',
    'APR',
    'MAY',
    'JUN',
    'JUL',
    'AUG',
    'SEP',
    'OCT',
    'NOV',
    'DEC',
  ];
  const attributes = ['aria-label', 'aria-valuetext', 'alt', 'title', 'placeholder'];
  const sources = new WeakMap();
  let selected = 'en';
  let dictionary;
  function translate(source) {
    if (selected !== 'vi' || typeof source !== 'string') return source;
    const text = source.trim().replace(/\s+/g, ' ');
    const lookup = (value) =>
      Object.hasOwn(window.vietnamese, value) ? window.vietnamese[value] : value;
    const direct = lookup(text);
    if (direct !== text) return direct;
    const preview = text.match(/^(.+)\. Illustrative (?:screens|workflow)\. Drag to rotate\.$/);
    if (preview) return translate(preview[1]) + '. Minh họa. Kéo để xoay.';
    const desk = text.match(/^(.+)\. Drag to turn the desk\.$/);
    if (desk) return translate(desk[1]) + '. Kéo để xoay bàn.';
    if (text.startsWith('Theme: '))
      return text.replace(
        /Theme: (\w+) · Switch to (\w+)/,
        (_, a, b) => 'Giao diện ' + lookup(a) + ' · Đổi sang ' + lookup(b),
      );
    return text
      .replace(
        /^Mobile · (.+?) \/ (.+)$/,
        (_, date, app) => 'Di động · ' + lookup(date) + ' / ' + lookup(app),
      )
      .replace(/^ENGINEERING NOTES \//, 'GHI CHÚ KỸ THUẬT /')
      .replace(
        /^FIRST DOCUMENTED WORK · ([A-Z]+) /,
        (_, m) => 'BẮT ĐẦU · ' + (months.indexOf(m) + 1) + '/',
      )
      .replace(/^(\d+) of (\d+) · (.+)$/, (_, a, b, t) => a + ' / ' + b + ' · ' + translate(t))
      .replace(/^(Step|App preview|Example) (\d+ \/ \d+)$/, (_, a, b) => lookup(a) + ' ' + b)
      .replace(/^Switch sync destination to (.+)$/, (_, v) => 'Đổi nơi nhận thành ' + lookup(v))
      .replace(/^Request #(\d+) · (.+)$/, (_, id, t) => 'Yêu cầu #' + id + ' · ' + lookup(t))
      .replace(
        /^No repeat reply\. (.+) already received the return time\.$/,
        'Không gửi lại. $1 đã biết giờ quay lại.',
      )
      .replace(
        /^Auto-reply to (.+) · I will reply at 14:00\.$/,
        'Tự động trả lời $1 · Tôi sẽ trả lời lúc 14:00.',
      )
      .replace(/ · available at /, ' · rảnh lúc ')
      .replace(/^(\d+) h$/, '$1 giờ')
      .split(/( · | — )/)
      .map((v) =>
        v.trim().length === 1 ? v : v.startsWith('From ') ? 'Từ ' + lookup(v.slice(5)) : lookup(v),
      )
      .join('');
  }
  window.localize = translate;
  // Keep original copy for switches without rebuilding forms or losing the active step.
  function update(node, name) {
    const value = name ? node.getAttribute(name) : node.data;
    if (!value?.trim()) return;
    const saved = sources.get(node)?.[name];
    const original = saved?.display === value ? saved.original : value;
    const display =
      selected === 'vi'
        ? original.replace(/\S[\s\S]*\S|\S/, (match) => translate(match))
        : original;
    if (display === value) return;
    if (!sources.has(node)) sources.set(node, {});
    sources.get(node)[name] = { original, display };
    if (name) node.setAttribute(name, display);
    else node.data = display;
  }
  function visit(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement?.matches('option:not([value])'))
        node.parentElement.value = node.parentElement.textContent;
      update(node, '');
      return;
    }
    if (
      node.nodeType !== Node.ELEMENT_NODE ||
      node.matches('script,style,noscript,code,pre,svg,#language')
    )
      return;
    for (const attr of attributes) if (node.hasAttribute(attr)) update(node, attr);
    if (node.matches('textarea')) return;
    for (const child of node.childNodes) visit(child);
  }
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'attributes') update(r.target, r.attributeName);
      else if (r.target !== button) for (const node of r.addedNodes) visit(node);
    }
  });
  async function choose(lang) {
    if (lang === 'vi' && !window.vietnamese) {
      button.disabled = true;
      try {
        dictionary ??= new Promise((resolve, reject) => {
          const file = document.createElement('script');
          file.onload = resolve;
          file.onerror = reject;
          file.src = 'vi.js?v=7';
          document.head.append(file);
        });
        await dictionary;
      } catch {
        dictionary = null;
        button.title = 'Tải không thành công. Thử lại';
        return;
      } finally {
        button.disabled = false;
      }
    }
    observer.disconnect();
    selected = html.lang = lang;
    const vi = lang === 'vi';
    button.textContent = vi ? 'EN' : 'VI';
    button.lang = vi ? 'en' : 'vi';
    button.title = vi ? 'Switch to English' : 'Chuyển sang tiếng Việt';
    button.setAttribute('aria-label', button.textContent + ' · ' + button.title);
    visit(document.body);
    const heading = document.querySelector('article h1');
    document.title = vi
      ? heading
        ? heading.textContent.trim() + ' · VSean'
        : translate(originalTitle)
      : originalTitle;
    if (vi)
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributeFilter: attributes,
      });
    window.dispatchEvent(new Event('portfolio-language'));
    try {
      localStorage.setItem(key, lang);
    } catch {}
  }
  button.onclick = () => choose(selected === 'en' ? 'vi' : 'en');
  function libraryLinks() {
    document.querySelectorAll('[data-library]').forEach((a) => {
      const name = a.getAttribute('href').split('#')[0].replace(/-vi$/, '');
      a.setAttribute('href', name + (selected === 'vi' ? '-vi' : '') + a.hash);
    });
  }
  window.addEventListener('portfolio-language', libraryLinks);
  window.addEventListener('stage', libraryLinks);
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {}
  if (saved === 'vi') choose('vi');
})();
