const menu = document.querySelector('#toggle');
const links = document.querySelector('#route');
function openMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('shown', open);
}
menu.hidden = false;
links.classList.add('collapsible');
menu.onclick = () => openMenu(!links.classList.contains('shown'));
links.onclick = () => openMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('shown')) {
    openMenu(false);
    menu.focus();
  }
});

const share = document.querySelector('#share');
if (share) {
  share.hidden = false;
  const url = new URL('./play/', location.href).href;
  const manual = document.querySelector('#manual');
  let timer;
  share.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      share.querySelector('span').textContent = '已复制链接';
      clearTimeout(timer);
      timer = setTimeout(() => share.querySelector('span').textContent = '分享给朋友', 2600);
    } catch {
      manual.hidden = false;
      manual.value = url;
      manual.select();
    }
  };
}
const gallery = document.querySelector('#gallery');
if (gallery) {
  const shot = gallery.querySelector('img');
  const thumbs = gallery.querySelectorAll('button');
  for (const b of thumbs) {
    b.onclick = () => {
      shot.src = b.dataset.src;
      shot.alt = b.dataset.alt;
      for (const btn of thumbs) btn.setAttribute('aria-pressed', String(b === btn));
      gallery.querySelector('figcaption').textContent = b.dataset.alt;
    };
  }
}
