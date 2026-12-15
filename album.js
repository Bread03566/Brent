const photos = window.albumPhotos;
const album = document.querySelector('#album');
const stage = document.querySelector('.stage');
const cover = document.querySelector('.cover');
const frames = document.querySelector('.frames');
const sequence = document.querySelector('#photographs');
const descriptions = document.querySelector('.photo-descriptions');
const digits = [...document.querySelectorAll('.digits span')];
const progressLine = document.querySelector('.line i');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const mounted = new Map();
const number = value => String(value).padStart(2, '0');
let step = 1;
let queued = false;
let animated = false;

document.querySelector('#total').textContent = number(photos.length);
for (const photo of photos) {
  const item = document.createElement('li');
  item.textContent = photo.alt;
  descriptions.append(item);
}

function makeImage(index, lazy) {
  const photo = photos[index];
  const image = new Image();
  image.alt = photo.alt;
  image.width = photo.portrait ? 1280 : 1920;
  image.height = photo.portrait ? 1920 : 1280;
  image.loading = lazy ? 'lazy' : 'eager';
  image.decoding = 'async';
  image.srcset = photo.portrait
    ? photo.small + ' 533w, ' + photo.src + ' 1280w'
    : photo.small + ' 800w, ' + photo.src + ' 1920w';
  image.sizes = '100vw';
  image.style.objectPosition = photo.position;
  image.src = photo.src;
  return image;
}

function renderCounter(index, fraction) {
  digits[0].textContent = number(index + 1);
  digits[1].textContent = number(Math.min(index + 2, photos.length));
  for (const digit of digits) digit.style.transform = 'translateY(' + (-100 * fraction) + '%)';
  progressLine.style.transform = 'scaleX(' + ((index + 1 + fraction) / photos.length) + ')';
}

function render() {
  queued = false;
  if (!animated) return;
  const position = Math.min(photos.length - 1, Math.max(0, -album.getBoundingClientRect().top / step));
  const current = Math.floor(position);
  // Hold the print still for the first 40% of its scroll interval.
  const t = Math.max(0, (position - current - 0.4) / 0.6);
  const blend = t * t * (3 - 2 * t);
  for (const [index, element] of mounted) {
    if (index < current - 1 || index > current + 2) {
      element.remove();
      mounted.delete(index);
    }
  }
  for (let index = Math.max(1, current - 1); index <= Math.min(photos.length - 1, current + 2); index++) {
    let frame = mounted.get(index);
    if (!frame) {
      frame = document.createElement('figure');
      frame.className = 'slide';
      frame.style.zIndex = index;
      const image = makeImage(index, false);
      image.style.objectFit = photos[index].fit;
      frame.append(image);
      frames.append(frame);
      mounted.set(index, frame);
    }
    frame.style.visibility = index === current || index === current + 1 ? 'visible' : 'hidden';
    frame.setAttribute('aria-hidden', String(index !== current + (blend >= 0.5 ? 1 : 0)));
    frame.style.transform = index === current
      ? 'translateY(' + (-4 * blend) + '%) scale(' + (1 - 0.085 * blend) + ')'
      : 'translateY(' + (index === current + 1 ? 100 * (1 - blend) : 100) + '%)';
  }
  cover.style.visibility = current === 0 ? 'visible' : 'hidden';
  cover.inert = current > 0 || blend >= 0.5;
  cover.style.transform = 'scale(' + (current === 0 ? 1 - 0.085 * blend : 1) + ')';
  renderCounter(current, blend);
}

function scheduleRender() {
  if (!queued && animated) {
    queued = true;
    requestAnimationFrame(render);
  }
}

function measure() {
  if (!animated) return;
  // A stable viewport unit also keeps mobile browser chrome from shifting each photo.
  step = Math.max(320, Math.round(stage.offsetHeight * 0.78));
  album.style.height = (stage.offsetHeight + step * (photos.length - 0.6)) + 'px';
  album.style.setProperty('--step', step + 'px');
  render();
}

function layout() {
  animated = !motion.matches && photos.length > 1 && stage.offsetHeight <= innerHeight + 1;
  album.classList.toggle('scrub', animated);
  descriptions.hidden = !animated;
  sequence.replaceChildren();
  if (animated) {
    measure();
  } else {
    mounted.clear();
    frames.replaceChildren();
    cover.style.visibility = '';
    cover.style.transform = '';
    cover.inert = false;
    album.style.height = '';
    renderCounter(0, 0);
    photos.slice(1).forEach((photo, offset) => {
      const figure = document.createElement('figure');
      figure.className = 'sequence-photo';
      figure.append(makeImage(offset + 1, true));
      sequence.append(figure);
    });
  }
  if (location.hash === '#party') document.querySelector('#party').scrollIntoView();
}

window.addEventListener('scroll', scheduleRender, { passive: true });
new ResizeObserver(() => {
  const shouldAnimate = !motion.matches && photos.length > 1 && stage.offsetHeight <= innerHeight + 1;
  if (shouldAnimate !== animated) layout();
  else measure();
}).observe(stage);
motion.addEventListener('change', layout);
layout();
