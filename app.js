const gallery = document.querySelector('#gallery');
const count = document.querySelector('#count');
const filterButtons = [...document.querySelectorAll('.filter')];
let shown = [];
let active = 0;

function render(filter = 'Все') {
  shown = window.GALLERY.filter(item => filter === 'Все' || item.category === filter);
  gallery.innerHTML = shown.map((item, index) => `
    <button class="tile" data-index="${index}" aria-label="Открыть фото: ${item.alt}">
      <img loading="lazy" src="${item.src}" alt="${item.alt}">
      <span class="tile-meta"><small>${item.category}</small><b>${item.album}</b></span>
    </button>
  `).join('');
  count.textContent = `${shown.length} фотографий`;
  gallery.querySelectorAll('.tile').forEach(button => {
    button.onclick = () => openPhoto(Number(button.dataset.index));
  });
}

filterButtons.forEach(button => button.addEventListener('click', () => {
  filterButtons.forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-selected', String(item === button));
  });
  render(button.dataset.filter);
}));

const box = document.querySelector('#lightbox');
const photo = box.querySelector('img');
const caption = box.querySelector('figcaption');

function openPhoto(index) {
  active = index;
  updatePhoto();
  box.classList.add('open');
  box.setAttribute('aria-hidden', 'false');
  document.body.classList.add('locked');
}

function updatePhoto() {
  const item = shown[active];
  photo.src = item.src;
  photo.alt = item.alt;
  caption.textContent = `${item.album} · ${item.category}`;
}

function closePhoto() {
  box.classList.remove('open');
  box.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('locked');
}

function movePhoto(direction) {
  active = (active + direction + shown.length) % shown.length;
  updatePhoto();
}

box.querySelector('.close').onclick = closePhoto;
box.querySelector('.prev').onclick = () => movePhoto(-1);
box.querySelector('.next').onclick = () => movePhoto(1);
box.onclick = event => {
  if (event.target === box) closePhoto();
};
document.addEventListener('keydown', event => {
  if (!box.classList.contains('open')) return;
  if (event.key === 'Escape') closePhoto();
  if (event.key === 'ArrowRight') movePhoto(1);
  if (event.key === 'ArrowLeft') movePhoto(-1);
});

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.topbar nav');
menuButton.onclick = () => {
  const isOpen = nav.classList.toggle('show');
  menuButton.setAttribute('aria-expanded', String(isOpen));
};
nav.querySelectorAll('a').forEach(link => link.onclick = () => {
  nav.classList.remove('show');
  menuButton.setAttribute('aria-expanded', 'false');
});

render();
