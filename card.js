const langButton = document.getElementById('language');
const output = document.querySelector('output');
const root = document.documentElement;
const portrait = document.querySelector('.portrait');
portrait.addEventListener('error', () => (portrait.hidden = true));
if (portrait.complete && !portrait.naturalWidth) portrait.hidden = true;
let lang = navigator.language.startsWith('vi') ? 'vi' : 'en';
try {
  const saved = localStorage.getItem('vsean.language');
  if (['vi', 'en'].includes(saved)) lang = saved;
} catch {}
function renderCard() {
  root.lang = lang;
  langButton.textContent = lang === 'vi' ? 'EN' : 'VI';
  langButton.lang = lang === 'vi' ? 'en' : 'vi';
  langButton.setAttribute('aria-label', lang === 'vi' ? 'English' : 'Tiếng Việt');
  document.querySelectorAll('[data-vi]').forEach((el) => {
    el.dataset.en ??= el.textContent;
    el.textContent = el.dataset[lang];
  });
  output.textContent = '';
}
renderCard();
langButton.onclick = () => {
  lang = lang === 'vi' ? 'en' : 'vi';
  try {
    localStorage.setItem('vsean.language', lang);
  } catch {}
  renderCard();
};
function logo() {
  document.querySelector('header img').src =
    'assets/dawn/' + (root.dataset.theme === 'dark' ? 'dark' : 'light') + '-wordmark.svg';
}
addEventListener('portfolio-theme', logo);
const options = document.getElementById('options');
const photo = document.getElementById('file');
const photoURL = 'https://vsean-card-assets.nvs99bn.workers.dev/VSean-Photo.png';
let file, loading;
function photoLabel() {
  photo.dataset.en = file ? 'Share card with photo' : 'Download card with photo';
  photo.dataset.vi = file ? 'Gửi danh thiếp có ảnh' : 'Tải danh thiếp có ảnh';
  photo.textContent = photo.dataset[lang];
}
async function preparePhoto() {
  if (!navigator.canShare || file || loading) return;
  loading = true;
  try {
    const response = await fetch(photoURL, { credentials: 'omit' });
    if (!response.ok) return;
    const image = await response.blob();
    if (image.type !== 'image/png') return;
    const candidate = new File([image], 'VSean.png', { type: 'image/png' });
    if (navigator.canShare({ files: [candidate] })) file = candidate;
  } catch {
    /* A direct download also works without cross-origin fetch. */
  } finally {
    loading = false;
    photoLabel();
  }
}
document.getElementById('share').onclick = () => {
  photoLabel();
  options.showModal();
  preparePhoto();
};
options.querySelector('.dismiss').onclick = () => options.close();
photo.onclick = async () => {
  if (file) {
    try {
      await navigator.share({ files: [file] });
      window.countVisit?.('share', 'photo');
      options.close();
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = photoURL;
  a.download = 'VSean.png';
  a.click();
  window.countVisit?.('download', 'photo');
  options.close();
};
document.getElementById('link').onclick = async () => {
  options.close();
  const url = document.querySelector('link[rel=canonical]').href;
  try {
    if (navigator.share) {
      await navigator.share({ title: document.title, url });
      window.countVisit?.('share', 'card');
      return;
    }
    await navigator.clipboard.writeText(url);
    window.countVisit?.('share', 'card');
    output.textContent = lang === 'vi' ? 'Đã sao chép liên kết' : 'Profile link copied';
  } catch (e) {
    if (e.name !== 'AbortError') output.textContent = url;
  }
};

const dialog = document.querySelector('dialog');
document.querySelectorAll('aside button').forEach((b) => (b.onclick = () => dialog.showModal()));
document.querySelector('#close').onclick = () => dialog.close();
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
