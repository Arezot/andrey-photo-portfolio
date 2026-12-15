const gallery = document.querySelector('#gallery');
const count = document.querySelector('#count');
const filterButtons = [...document.querySelectorAll('.filter')];
let shown = [];
let active = 0;

const heroCarousel = document.querySelector('#hero-carousel');
const heroImage = document.querySelector('#hero-slide');
const heroCaption = document.querySelector('#hero-caption');
const heroCaptionIndex = document.querySelector('#hero-caption-index');
const heroPagination = document.querySelector('.hero-pagination');
const heroSlides = [
  { src: 'assets/curated-02.jpg', alt: 'Портрет девушки в книжном магазине', title: 'В книжном' },
  { src: 'assets/curated-03.jpg', alt: 'Портрет девушки на берегу моря', title: 'На берегу' },
  { src: 'assets/curated-04.jpg', alt: 'Портрет девушки на крыше в золотой час', title: 'Золотой час' },
  { src: 'assets/curated-08.jpg', alt: 'Портрет девушки в автомобиле вечером', title: 'В пути' }
];
let heroSlideIndex = 0;

heroPagination.innerHTML = heroSlides.map((slide, index) => `
  <button class="hero-dot" type="button" aria-label="Портрет ${index + 1}: ${slide.title}" aria-current="${index === 0}"></button>
`).join('');
const heroDots = [...heroPagination.querySelectorAll('.hero-dot')];

function showHeroSlide(index) {
  heroSlideIndex = (index + heroSlides.length) % heroSlides.length;
  const slide = heroSlides[heroSlideIndex];
  heroImage.classList.add('is-changing');
  heroImage.src = slide.src;
  heroImage.alt = slide.alt;
  heroCaption.textContent = slide.title;
  heroCaptionIndex.textContent = `${String(heroSlideIndex + 1).padStart(2, '0')} / ${String(heroSlides.length).padStart(2, '0')}`;
  heroDots.forEach((dot, dotIndex) => dot.setAttribute('aria-current', String(dotIndex === heroSlideIndex)));
  window.setTimeout(() => heroImage.classList.remove('is-changing'), 180);
}

heroCarousel.querySelector('.hero-arrow-prev').addEventListener('click', () => showHeroSlide(heroSlideIndex - 1));
heroCarousel.querySelector('.hero-arrow-next').addEventListener('click', () => showHeroSlide(heroSlideIndex + 1));
heroDots.forEach((dot, index) => dot.addEventListener('click', () => showHeroSlide(index)));
heroCarousel.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    showHeroSlide(heroSlideIndex - 1);
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    showHeroSlide(heroSlideIndex + 1);
  }
});

let swipeStartX = null;
heroCarousel.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') swipeStartX = event.clientX;
});
heroCarousel.addEventListener('pointerup', event => {
  if (swipeStartX === null) return;
  const distance = event.clientX - swipeStartX;
  swipeStartX = null;
  if (Math.abs(distance) < 45) return;
  showHeroSlide(heroSlideIndex + (distance < 0 ? 1 : -1));
});
heroCarousel.addEventListener('pointercancel', () => { swipeStartX = null; });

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
