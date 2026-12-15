const photos = window.albumPhotos || [];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pad2 = value => String(value).padStart(2, '0');
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* --------------------------------------------------------------------------
 * 1. Live Countdown to Saturday, December 19, 2026 at 9:00 AM Philippine Time
 * -------------------------------------------------------------------------- */
const CEREMONY_START_MS = Date.parse('2026-12-19T09:00:00+08:00');
const EVENT_DAY_END_MS = Date.parse('2026-12-20T00:00:00+08:00');

const cdHeading = document.querySelector('#countdown-heading');
const cdTimer = document.querySelector('#countdown-timer');
const cdStatus = document.querySelector('#countdown-status');
const cdStatusTitle = document.querySelector('#countdown-status-title');
const cdStatusNote = document.querySelector('#countdown-status-note');
const cdMeta = document.querySelector('#countdown-meta');
const cdDays = document.querySelector('#cd-days');
const cdHours = document.querySelector('#cd-hours');
const cdMinutes = document.querySelector('#cd-minutes');
const cdSeconds = document.querySelector('#cd-seconds');

const nowOverrideParam = new URLSearchParams(location.search).get('now');
const parsedOverride = nowOverrideParam ? Date.parse(nowOverrideParam) : NaN;
const clockOffsetMs = Number.isFinite(parsedOverride) ? parsedOverride - Date.now() : 0;

function getNowMs() {
  return Date.now() + clockOffsetMs;
}

function renderCountdown(nowMs = getNowMs()) {
  if (!cdTimer || !cdStatus) return 'done';

  if (nowMs < CEREMONY_START_MS) {
    const remainingSeconds = Math.max(0, Math.floor((CEREMONY_START_MS - nowMs) / 1000));
    const days = Math.floor(remainingSeconds / 86400);
    const hours = Math.floor((remainingSeconds % 86400) / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;

    cdTimer.hidden = false;
    cdStatus.hidden = true;
    cdHeading.textContent = 'Counting down to Brent Raven’s big day';
    cdMeta.textContent = 'Saturday, December 19, 2026 · 9:00 AM Philippine Time (UTC+8)';
    cdDays.textContent = pad2(days);
    cdHours.textContent = pad2(hours);
    cdMinutes.textContent = pad2(minutes);
    cdSeconds.textContent = pad2(seconds);
    return 'countdown';
  }

  cdTimer.hidden = true;
  cdStatus.hidden = false;

  if (nowMs < EVENT_DAY_END_MS) {
    cdHeading.textContent = 'It’s time to celebrate!';
    cdStatusTitle.textContent = 'Today is Brent’s big day!';
    cdStatusNote.textContent = 'Holy Christening at 9:00 AM at St. Isidore Parish, Lucena City, followed by our 11:00 AM reception at Coffee Press.';
    cdMeta.textContent = 'Saturday, December 19, 2026 · Philippine Time (UTC+8)';
    return 'today';
  }

  cdHeading.textContent = 'With grateful hearts';
  cdStatusTitle.textContent = 'Thank you for celebrating with our family.';
  cdStatusNote.textContent = 'We are deeply grateful for the love, prayers, and joyful memories you shared for Brent Raven’s Holy Christening and first birthday.';
  cdMeta.textContent = 'Saturday, December 19, 2026 · Forever in our hearts';
  return 'after';
}

let countdownInterval = null;
function startCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);
  const state = renderCountdown();
  if (state !== 'after') {
    countdownInterval = setInterval(() => {
      if (renderCountdown() === 'after') {
        clearInterval(countdownInterval);
        countdownInterval = null;
      }
    }, 1000);
  }
}

window.brentCountdown = {
  CEREMONY_START_MS,
  EVENT_DAY_END_MS,
  renderAt: renderCountdown,
};

startCountdown();

/* --------------------------------------------------------------------------
 * 2. One-Time Scroll Entrances & Scroll-Drawn Two-Stop Timeline Connector
 * -------------------------------------------------------------------------- */
const timeline = document.querySelector('#event-timeline');
const timelineTrack = document.querySelector('.timeline-track');
const timelineFill = document.querySelector('#timeline-fill');
const timelineDots = [...document.querySelectorAll('.stop-dot')];
const revealGroups = [...document.querySelectorAll('[data-reveal-group]')];
const revealSingles = [...document.querySelectorAll('[data-reveal-once], [data-stop]')];

let revealObserver = null;
let timelineQueued = false;

function positionTimelineTrack() {
  if (!timeline || !timelineTrack || timelineDots.length < 2) return;
  const tlRect = timeline.getBoundingClientRect();
  const first = timelineDots[0].getBoundingClientRect();
  const last = timelineDots[timelineDots.length - 1].getBoundingClientRect();
  const top = (first.top + first.height / 2) - tlRect.top;
  const bottom = (last.top + last.height / 2) - tlRect.top;
  timelineTrack.style.top = `${Math.round(top)}px`;
  timelineTrack.style.height = `${Math.max(0, Math.round(bottom - top))}px`;
}

function updateTimelineLine() {
  timelineQueued = false;
  if (!timeline || !timelineFill) return;
  if (reducedMotion.matches) {
    timelineFill.style.transform = 'scaleY(1)';
    return;
  }
  const rect = timelineTrack ? timelineTrack.getBoundingClientRect() : timeline.getBoundingClientRect();
  const vh = window.innerHeight || 800;
  const startY = vh * 0.72;
  const span = Math.max(120, rect.height);
  const progress = clamp((startY - rect.top) / span, 0, 1);
  timelineFill.style.transform = `scaleY(${progress.toFixed(4)})`;
}

function scheduleTimelineUpdate() {
  if (!timelineQueued && !reducedMotion.matches) {
    timelineQueued = true;
    requestAnimationFrame(updateTimelineLine);
  }
}

function handleTimelineResize() {
  positionTimelineTrack();
  updateTimelineLine();
}

function setupScrollChoreography() {
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('has-reveal');
    for (const el of document.querySelectorAll('[data-reveal-item], [data-reveal-once], [data-stop]')) {
      el.classList.add('is-visible');
    }
    updateTimelineLine();
    return;
  }

  document.documentElement.classList.add('has-reveal');
  revealObserver = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target;
        if (target.hasAttribute('data-reveal-group')) {
          for (const item of target.querySelectorAll('[data-reveal-item]')) {
            item.classList.add('is-visible');
          }
        } else {
          target.classList.add('is-visible');
        }
        revealObserver.unobserve(target);
      }
    },
    { threshold: 0.18, rootMargin: '0px 0px -6% 0px' }
  );

  for (const group of revealGroups) revealObserver.observe(group);
  for (const el of revealSingles) revealObserver.observe(el);
  positionTimelineTrack();
  updateTimelineLine();
}

window.addEventListener('scroll', scheduleTimelineUpdate, { passive: true });
window.addEventListener('resize', handleTimelineResize, { passive: true });
window.addEventListener('load', handleTimelineResize, { passive: true });
reducedMotion.addEventListener('change', setupScrollChoreography);
setupScrollChoreography();

/* --------------------------------------------------------------------------
 * 3. Controlled 39-Photo Family Album Gallery (Crossfade on Next / Previous)
 * -------------------------------------------------------------------------- */
const galleryViewer = document.querySelector('#gallery-viewer');
const galleryLayers = [
  document.querySelector('#gallery-img-a'),
  document.querySelector('#gallery-img-b'),
];
const galleryPrev = document.querySelector('#gallery-prev');
const galleryNext = document.querySelector('#gallery-next');
const galleryCurrent = document.querySelector('#gallery-current');
const galleryTotal = document.querySelector('#gallery-total');
const galleryCaption = document.querySelector('#gallery-caption');
const galleryThumbs = document.querySelector('#gallery-thumbs');

let currentIndex = 0;
let activeLayer = 0;
let transitionSeq = 0;
const thumbButtons = [];

function applyPhotoToImage(img, photo) {
  img.alt = photo.alt;
  img.width = photo.portrait ? 1280 : 1920;
  img.height = photo.portrait ? 1920 : 1280;
  img.srcset = photo.portrait
    ? `${photo.small} 533w, ${photo.src} 1280w`
    : `${photo.small} 800w, ${photo.src} 1920w`;
  img.sizes = '(max-width: 720px) 92vw, 76vw';
  img.style.objectPosition = photo.position || '50% 50%';
  img.src = photo.src;
}

function preloadIndex(index) {
  const photo = photos[(index + photos.length) % photos.length];
  if (!photo) return;
  const img = new Image();
  img.srcset = photo.portrait
    ? `${photo.small} 533w, ${photo.src} 1280w`
    : `${photo.small} 800w, ${photo.src} 1920w`;
  img.sizes = '(max-width: 720px) 92vw, 76vw';
  img.src = photo.src;
}

function syncGalleryMeta(index, scrollThumb) {
  const photo = photos[index];
  if (!photo) return;
  galleryCurrent.textContent = pad2(index + 1);
  if (photo.caption) {
    galleryCaption.textContent = photo.caption;
    galleryCaption.hidden = false;
  } else {
    galleryCaption.textContent = '';
    galleryCaption.hidden = true;
  }
  for (let i = 0; i < thumbButtons.length; i++) {
    const active = i === index;
    thumbButtons[i].setAttribute('aria-current', active ? 'true' : 'false');
    if (active && scrollThumb) {
      thumbButtons[i].scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    }
  }
}

async function showPhoto(nextIndex, { animate = true, scrollThumb = true } = {}) {
  if (!photos.length) return;
  const targetIndex = (nextIndex + photos.length) % photos.length;
  if (targetIndex === currentIndex && galleryLayers[activeLayer].getAttribute('src')) {
    syncGalleryMeta(targetIndex, scrollThumb);
    return;
  }

  const seq = ++transitionSeq;
  const photo = photos[targetIndex];
  const incomingLayer = animate ? 1 - activeLayer : activeLayer;
  const incomingImg = galleryLayers[incomingLayer];
  const outgoingImg = galleryLayers[activeLayer];

  applyPhotoToImage(incomingImg, photo);

  if (animate) {
    try {
      await incomingImg.decode();
    } catch {
      // Proceed even if decode rejects on a cached image
    }
    if (seq !== transitionSeq) return;
    incomingImg.setAttribute('aria-hidden', 'false');
    outgoingImg.setAttribute('aria-hidden', 'true');
    incomingImg.classList.add('is-active');
    outgoingImg.classList.remove('is-active');
    activeLayer = incomingLayer;
  } else {
    incomingImg.setAttribute('aria-hidden', 'false');
    incomingImg.classList.add('is-active');
  }

  currentIndex = targetIndex;
  syncGalleryMeta(targetIndex, scrollThumb);
  preloadIndex(targetIndex + 1);
  preloadIndex(targetIndex - 1);
}

function initGallery() {
  if (!photos.length || !galleryTotal || !galleryThumbs) return;
  galleryTotal.textContent = pad2(photos.length);

  const frag = document.createDocumentFragment();
  photos.forEach((photo, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'thumb-btn';
    btn.setAttribute('role', 'listitem');
    btn.setAttribute('aria-label', `View photo ${pad2(index + 1)} of ${pad2(photos.length)}: ${photo.alt}`);
    btn.setAttribute('aria-current', index === 0 ? 'true' : 'false');

    const img = new Image();
    img.src = photo.small;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.objectPosition = photo.position || '50% 50%';
    btn.append(img);

    btn.addEventListener('click', () => showPhoto(index, { animate: true, scrollThumb: true }));
    thumbButtons.push(btn);
    frag.append(btn);
  });
  galleryThumbs.append(frag);

  applyPhotoToImage(galleryLayers[0], photos[0]);
  galleryLayers[0].classList.add('is-active');
  galleryLayers[0].setAttribute('aria-hidden', 'false');
  syncGalleryMeta(0, false);
  preloadIndex(1);

  galleryPrev.addEventListener('click', () => showPhoto(currentIndex - 1));
  galleryNext.addEventListener('click', () => showPhoto(currentIndex + 1));

  galleryViewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showPhoto(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(currentIndex + 1);
    }
  });
}

initGallery();
