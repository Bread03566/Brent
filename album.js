const photos = window.albumPhotos;
const album = document.querySelector('#album');
const stage = document.querySelector('.stage');
const corridor = document.querySelector('.corridor');
const ribs = [...document.querySelectorAll('.corridor-rib')];
const coverType = document.querySelector('.cover-type');
const coverSlot = document.querySelector('.cover-slot');
const coverPrint = document.querySelector('.print-wrap');
const coverTape = document.querySelector('.tape');
const coverSeal = document.querySelector('.seal');
const frames = document.querySelector('.frames');
const sequence = document.querySelector('#photographs');
const descriptions = document.querySelector('.photo-descriptions');
const digits = [...document.querySelectorAll('.digits span')];
const progressLine = document.querySelector('.line i');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const mounted = new Map();

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (start, end, amount) => start + (end - start) * amount;
const smoothstep = value => {
  const c = clamp(value, 0, 1);
  return c * c * (3 - 2 * c);
};
const number = value => String(value).padStart(2, '0');

let step = 1;
let introStep = 1;
let windowW = 1;
let windowH = 1;
let isMobile = false;
let coverDx = 0;
let coverDy = 0;
let coverHeroScale = 1;
let queued = false;
let animated = false;

document.querySelector('#total').textContent = number(photos.length);
for (const photo of photos) {
  const item = document.createElement('li');
  item.textContent = photo.caption ? `${photo.alt} — ${photo.caption}` : photo.alt;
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
    ? `${photo.small} 533w, ${photo.src} 1280w`
    : `${photo.small} 800w, ${photo.src} 1920w`;
  image.sizes = '(max-width: 720px) 90vw, 56vw';
  image.style.objectPosition = photo.position;
  image.src = photo.src;
  return image;
}

function sizeSlide(slide, photo) {
  const frame = slide.firstElementChild;
  const image = frame.firstElementChild;
  const mat = isMobile ? 16 : Math.round(clamp(windowW * 0.016, 16, 30));
  const useTightMobileCrop = isMobile && !photo.portrait && photo.fit !== 'contain';
  const aspect = photo.portrait ? 2 / 3 : useTightMobileCrop ? 1.12 : 3 / 2;

  const maxW = (isMobile ? windowW * 0.90 : windowW * (photo.portrait ? 0.39 : 0.49)) - mat;
  const maxH = (isMobile ? windowH * (windowH < 480 ? 0.80 : 0.74) : windowH * (photo.portrait ? 0.80 : 0.76)) - mat;

  let imgW = Math.max(120, maxW);
  let imgH = imgW / aspect;
  if (imgH > maxH) {
    imgH = Math.max(100, maxH);
    imgW = imgH * aspect;
  }
  imgW = Math.round(imgW);
  imgH = Math.round(imgH);

  image.style.width = `${imgW}px`;
  image.style.height = `${imgH}px`;
  image.style.objectFit = useTightMobileCrop ? 'cover' : 'contain';
  image.style.objectPosition = photo.position;
  frame.style.maxWidth = `${imgW + mat}px`;
}

function createSlide(index) {
  const photo = photos[index];
  const slide = document.createElement('figure');
  slide.className = 'slide';

  const frame = document.createElement('div');
  frame.className = 'slide-frame';
  frame.append(makeImage(index, false));
  slide.append(frame);

  if (photo.caption) {
    const caption = document.createElement('figcaption');
    caption.className = 'slide-caption';
    caption.textContent = photo.caption;
    frame.append(caption);
  }

  sizeSlide(slide, photo);
  return slide;
}

function renderCounter(index, fraction) {
  digits[0].textContent = number(index + 1);
  digits[1].textContent = number(Math.min(index + 2, photos.length));
  const shift = `translate3d(0, ${-100 * fraction}%, 0)`;
  digits[0].style.transform = shift;
  digits[1].style.transform = shift;
  progressLine.style.transform = `scaleX(${(index + 1 + fraction) / photos.length})`;
}

function renderCorridor(progress, reveal) {
  if (isMobile || reveal <= 0.001) {
    corridor.style.opacity = '0';
    return;
  }
  corridor.style.opacity = String(reveal);
  const count = ribs.length;
  for (let i = 0; i < count; i++) {
    const u = (((progress * 0.45 + i / count) % 1) + 1) % 1;
    const scale = 0.17 * Math.pow(1.06 / 0.17, u);
    const fadeIn = smoothstep(u / 0.22);
    const fadeOut = 1 - smoothstep((u - 0.82) / 0.18);
    ribs[i].style.transform = `scale(${scale.toFixed(4)})`;
    ribs[i].style.opacity = (fadeIn * fadeOut * 0.56).toFixed(3);
  }
}

function evalDesktopPose(d, index, reveal) {
  const side = index % 2 === 1 ? 1 : -1;
  const nextSide = (index + 1) % 2 === 1 ? 1 : -1;
  const dEff = d > 0 ? d + (1 - reveal) * 1.25 : d;

  if (dEff <= -1 || dEff >= 3) {
    return { visible: false, x: 0, y: 0, scale: 0.14, rotY: 0, opacity: 0, z: 0 };
  }

  if (dEff <= 0) {
    const u = -dEff;
    return {
      visible: true,
      x: -nextSide * 0.055 * windowW * u,
      y: -0.042 * windowH * u,
      scale: lerp(1, 0.84, u),
      rotY: nextSide * 9 * u,
      opacity: 1 - Math.pow(u, 1.35),
      z: 30,
    };
  }

  if (dEff <= 1) {
    const u = dEff;
    const edgeOpacity = u <= 0.62 ? 1 : lerp(1, 0.88, (u - 0.62) / 0.38);
    return {
      visible: true,
      x: side * 0.376 * windowW * u,
      y: 0.042 * windowH * u,
      scale: lerp(1, 0.43, u),
      rotY: -side * 34 * u,
      opacity: edgeOpacity * reveal,
      z: 40,
    };
  }

  if (dEff <= 2) {
    const u = dEff - 1;
    return {
      visible: true,
      x: side * lerp(0.376, 0.348, u) * windowW,
      y: lerp(0.042, 0.072, u) * windowH,
      scale: lerp(0.43, 0.28, u),
      rotY: -side * lerp(34, 44, u),
      opacity: lerp(0.88, 0.58, u) * reveal,
      z: 20,
    };
  }

  const u = dEff - 2;
  return {
    visible: true,
    x: side * lerp(0.348, 0.16, u) * windowW,
    y: lerp(0.072, 0.092, u) * windowH,
    scale: lerp(0.28, 0.14, u),
    rotY: -side * lerp(44, 52, u),
    opacity: lerp(0.58, 0, u) * reveal,
    z: 10,
  };
}

function evalMobilePose(d) {
  if (d <= -1 || d >= 1) {
    return { visible: false, x: 0, y: 0, scale: 0.91, rotY: 0, opacity: 0, z: 0 };
  }
  if (d <= 0) {
    const u = -d;
    return {
      visible: true,
      x: 0,
      y: -0.065 * windowH * u,
      scale: lerp(1, 0.925, u),
      rotY: 0,
      opacity: 1 - Math.pow(u, 1.25),
      z: 30,
    };
  }
  const u = d;
  return {
    visible: true,
    x: 0,
    y: 0.34 * windowH * u,
    scale: lerp(1, 0.915, u),
    rotY: 0,
    opacity: smoothstep((1 - u) / 0.28),
    z: 40,
  };
}

function applyTransform(element, x, y, scale, rotY, rotZ, opacity, z) {
  element.style.visibility = opacity > 0.002 ? 'visible' : 'hidden';
  element.style.opacity = opacity.toFixed(3);
  element.style.zIndex = String(z);
  const rotPart = rotY !== 0 ? ` rotateY(${rotY.toFixed(2)}deg)` : '';
  const tiltPart = rotZ !== 0 ? ` rotate(${rotZ.toFixed(2)}deg)` : '';
  element.style.transform =
    `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0)` +
    `${rotPart}${tiltPart} scale(${scale.toFixed(4)})`;
}

function render() {
  queued = false;
  if (!animated) return;

  const rawScroll = Math.max(0, -album.getBoundingClientRect().top);
  const introRaw = clamp(rawScroll / introStep, 0, 1);
  const intro = smoothstep(introRaw);
  const corridorReveal = smoothstep(clamp((introRaw - 0.16) / 0.78, 0, 1));
  const typeFade = smoothstep(clamp(introRaw / 0.68, 0, 1));
  const ornamentFade = smoothstep(clamp(introRaw / 0.56, 0, 1));

  const galleryScroll = Math.max(0, rawScroll - introStep);
  const position = clamp(galleryScroll / step, 0, photos.length - 1);
  const current = Math.floor(position);
  const local = position - current;
  // Hold each photograph still for the first 40% of its scroll interval; hand off over the remaining 60%.
  const t = clamp((local - 0.4) / 0.6, 0, 1);
  const blend = smoothstep(t);
  const counterBlend = smoothstep(clamp((t - 0.18) / 0.68, 0, 1));
  const effective = current + blend;

  // Move the opening title gently out of view on the first scroll.
  const typeX = isMobile ? 0 : -36 * typeFade;
  const typeY = (isMobile ? -28 : -14) * typeFade;
  coverType.style.transform = `translate3d(${typeX.toFixed(1)}px, ${typeY.toFixed(1)}px, 0)`;
  coverType.style.opacity = (1 - typeFade).toFixed(3);
  coverType.style.visibility = typeFade < 0.995 ? 'visible' : 'hidden';
  coverType.inert = typeFade >= 0.5;

  // Update the warm ivory hallway depth backdrop on desktop.
  renderCorridor(effective, corridorReveal);

  // Keep the opening favorite portrait mounted only while near the start of the album.
  if (current <= 1) {
    if (coverPrint.parentNode !== frames) frames.prepend(coverPrint);
    coverTape.style.opacity = (0.85 * (1 - ornamentFade)).toFixed(3);
    coverSeal.style.opacity = (1 - ornamentFade).toFixed(3);
    coverSeal.style.transform = `rotate(7deg) scale(${(1 - 0.08 * ornamentFade).toFixed(3)})`;

    if (introRaw < 1) {
      const x = lerp(coverDx, 0, intro);
      const y = lerp(coverDy, 0, intro);
      const scale = lerp(1, coverHeroScale, intro);
      const rotZ = lerp(3, 0, intro);
      applyTransform(coverPrint, x, y, scale, 0, rotZ, 1, 35);
    } else {
      const d0 = -effective;
      const pose0 = isMobile ? evalMobilePose(d0) : evalDesktopPose(d0, 0, 1);
      if (pose0.visible) {
        applyTransform(coverPrint, pose0.x, pose0.y, pose0.scale * coverHeroScale, pose0.rotY, 0, pose0.opacity, pose0.z);
      } else {
        coverPrint.style.visibility = 'hidden';
        coverPrint.style.opacity = '0';
      }
    }
  } else if (coverPrint.parentNode === frames) {
    coverPrint.remove();
  }

  // Mount only nearby slides (current - 1 through current + lookAhead).
  const lookAhead = isMobile ? 2 : 3;
  const minIndex = Math.max(1, current - 1);
  const maxIndex = Math.min(photos.length - 1, current + lookAhead);

  for (const [index, element] of mounted) {
    if (index < minIndex || index > maxIndex) {
      element.remove();
      mounted.delete(index);
    }
  }

  for (let index = minIndex; index <= maxIndex; index++) {
    let slide = mounted.get(index);
    if (!slide) {
      slide = createSlide(index);
      frames.append(slide);
      mounted.set(index, slide);
    }
    const d = index - effective;
    const pose = isMobile ? evalMobilePose(d) : evalDesktopPose(d, index, corridorReveal);
    if (pose.visible && (isMobile ? true : corridorReveal > 0.002)) {
      applyTransform(slide, pose.x, pose.y, pose.scale, pose.rotY, 0, pose.opacity, pose.z);
    } else {
      slide.style.visibility = 'hidden';
      slide.style.opacity = '0';
    }
  }

  renderCounter(current, counterBlend);
}

function scheduleRender() {
  if (!queued && animated) {
    queued = true;
    requestAnimationFrame(render);
  }
}

function measure() {
  if (!animated) return;
  const stageW = stage.offsetWidth;
  const stageH = stage.offsetHeight;
  isMobile = stageW < 768 || stageW / Math.max(1, stageH) < 0.9;
  album.classList.toggle('is-mobile', isMobile);

  windowW = frames.offsetWidth || stageW;
  windowH = frames.offsetHeight || stageH;

  // Measure the cover print in its exact opening slot so the first scroll is seamless.
  coverSlot.style.height = '';
  const slotW = coverSlot.offsetWidth;
  const wasDetached = coverPrint.parentNode !== frames;
  if (wasDetached) {
    coverPrint.style.visibility = 'hidden';
    frames.prepend(coverPrint);
  }
  coverPrint.style.width = `${slotW}px`;
  coverPrint.style.transform = 'none';
  const printH = coverPrint.offsetHeight;
  coverSlot.style.height = `${printH}px`;

  const framesRect = frames.getBoundingClientRect();
  const slotRect = coverSlot.getBoundingClientRect();
  coverDx = (slotRect.left + slotRect.width / 2) - (framesRect.left + framesRect.width / 2);
  coverDy = (slotRect.top + slotRect.height / 2) - (framesRect.top + framesRect.height / 2);

  const targetW = windowW * (isMobile ? 0.88 : 0.44);
  const targetH = windowH * (isMobile ? 0.74 : 0.76);
  const rawScale = Math.min(targetW / Math.max(1, slotRect.width), targetH / Math.max(1, slotRect.height));
  coverHeroScale = isMobile ? clamp(rawScale, 0.94, 1.24) : clamp(rawScale, 0.90, 1.14);

  step = Math.max(340, Math.round(stageH * (isMobile ? 0.68 : 0.78)));
  introStep = Math.max(220, Math.round(step * 0.64));
  const finalHold = Math.round(step * 0.45);
  album.style.height = `${stageH + introStep + step * (photos.length - 1) + finalHold}px`;
  album.style.setProperty('--step', `${step}px`);
  album.style.setProperty('--intro', `${introStep}px`);

  for (const [index, slide] of mounted) {
    sizeSlide(slide, photos[index]);
  }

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
    album.classList.remove('is-mobile');
    mounted.clear();
    frames.replaceChildren();
    coverSlot.style.height = '';
    coverPrint.style.cssText = '';
    coverTape.style.opacity = '';
    coverSeal.style.cssText = '';
    if (coverPrint.parentNode !== coverSlot) coverSlot.append(coverPrint);
    coverType.style.transform = '';
    coverType.style.opacity = '';
    coverType.style.visibility = '';
    coverType.inert = false;
    corridor.style.opacity = '';
    album.style.height = '';
    renderCounter(0, 0);

    photos.slice(1).forEach((photo, offset) => {
      const figure = document.createElement('figure');
      figure.className = 'sequence-photo';
      const wrap = document.createElement('div');
      wrap.className = 'sequence-frame';
      wrap.append(makeImage(offset + 1, true));
      if (photo.caption) {
        const caption = document.createElement('figcaption');
        caption.textContent = photo.caption;
        wrap.append(caption);
      }
      figure.append(wrap);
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
