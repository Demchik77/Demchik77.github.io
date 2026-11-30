const frames = [...document.querySelectorAll('.gallery-card')].map(card => ({
  src: card.querySelector('img').getAttribute('src'),
  caption: card.dataset.caption
}));
const heroPictures = [...document.querySelectorAll('.hero-pics img')];
const gallery = document.querySelector('#gallery-dialog');
const contact = document.querySelector('#contact-dialog');
const menu = document.querySelector('#mobile-links');
const hamburger = document.querySelector('.hamburger');
let heroIndex = 0;
let viewerIndex = 0;
const format = index => String(index + 1).padStart(2, '0');
const wrap = (index, length) => (index + length) % length;

function changeHero(step) {
  heroIndex = wrap(heroIndex + step, heroPictures.length);
  heroPictures.forEach((img, index) => img.classList.toggle('selected', index === heroIndex));
  document.querySelector('.counter b').textContent = format(heroIndex);
  document.querySelector('.hero-credit').textContent = frames[heroIndex].caption;
}
function showFrame(index) {
  viewerIndex = wrap(index, frames.length);
  const frame = frames[viewerIndex];
  const image = document.querySelector('#viewer-image');
  image.src = frame.src;
  image.alt = frame.caption;
  image.classList.remove('swap-in');
  requestAnimationFrame(() => requestAnimationFrame(() => image.classList.add('swap-in')));
  document.querySelector('#viewer-caption').textContent = frame.caption;
  document.querySelector('#viewer-count').textContent = format(viewerIndex) + ' / ' + String(frames.length).padStart(2, '0');
}
function setMenu(open) {
  menu.hidden = !open;
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
function openDialog(dialog) {
  setMenu(false);
  dialog.showModal();
  document.body.classList.add('lock');
}
document.querySelectorAll('[data-dir]').forEach(button => button.addEventListener('click', () => changeHero(Number(button.dataset.dir))));
document.querySelectorAll('[data-gallery]').forEach(button => button.addEventListener('click', () => {
  showFrame(Number(button.dataset.gallery));
  openDialog(gallery);
}));
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => showFrame(viewerIndex + Number(button.dataset.view))));
document.querySelectorAll('[data-contact]').forEach(button => button.addEventListener('click', () => openDialog(contact)));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('lock');
    if (menu.contains(document.activeElement) || document.activeElement === document.body && hamburger.offsetWidth) hamburger.focus({preventScroll:true});
  });
});
hamburger.addEventListener('click', () => setMenu(menu.hidden));
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', event => {
  if (!menu.hidden && !menu.contains(event.target) && !hamburger.contains(event.target)) setMenu(false);
});
matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) { setMenu(false); hamburger.focus(); }
  if (!gallery.open) return;
  if (event.key === 'ArrowRight') showFrame(viewerIndex + 1);
  if (event.key === 'ArrowLeft') showFrame(viewerIndex - 1);
});
function swipe(element, action) {
  let x, y;
  element.addEventListener('touchstart', event => { x = event.touches[0].clientX; y = event.touches[0].clientY; }, { passive: true });
  element.addEventListener('touchend', event => {
    const dx = event.changedTouches[0].clientX - x;
    const dy = event.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) action(dx < 0 ? 1 : -1);
  }, { passive: true });
}
swipe(document.querySelector('.hero'), changeHero);
swipe(document.querySelector('.viewer-frame'), step => showFrame(viewerIndex + step));

const motion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window) {
  const groups = document.querySelectorAll('.hero-title, .about-copy, .interior, .architecture h2, .building-photo, .material-copy > div, .flat-layout > *, .gallery-section .section-heading, .gallery-card, .district-head, .questions > div:first-child, .qa-list details, .contacts > div');
  let initialPass = true;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const target = entry.target;
      if (!entry.isIntersecting) {
        target.classList.remove('motion-in', 'from-below');
        continue;
      }
      if (motion.matches || initialPass) continue;
      target.classList.toggle('from-below', entry.boundingClientRect.top < innerHeight / 2);
      target.classList.add('motion-in');
    }
    initialPass = false;
  }, {threshold: 0});
  groups.forEach(element => observer.observe(element));
  document.querySelectorAll('.gallery-card').forEach((card, i) => card.style.setProperty('--delay', ((i % 3) * 65) + 'ms'));
}
