(() => {
  'use strict';

  const photos = window.albumPhotos || [];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pad2 = value => String(value).padStart(2, '0');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (start, end, amount) => start + (end - start) * amount;
  const smoothstep = value => {
    const c = clamp(value, 0, 1);
    return c * c * (3 - 2 * c);
  };

  /* ------------------------------------------------------------------------
   * 1. Live Countdown to Saturday, December 19, 2026 at 9:00 AM PHT (UTC+8)
   * ------------------------------------------------------------------------ */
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

  /* ------------------------------------------------------------------------
   * 1.5. Looping Background Music (YouTube IFrame API: Hand To Hold)
   * ------------------------------------------------------------------------ */
  const YT_VIDEO_ID = 'qNOYiAHiWAk';
  const YT_WATCH_URL = `https://www.youtube.com/watch?v=${YT_VIDEO_ID}`;
  const MUSIC_TITLE = 'JJ Heller — Hand To Hold (Instrumental)';
  const MUSIC_VOLUME = 42;

  const musicToggle = document.querySelector('#music-toggle');
  const musicHost = document.querySelector('#music-player-host');

  let ytPlayer = null;
  let ytApiRequested = false;
  let ytReady = false;
  let ytApiFailed = false;
  let ytEmbedBlocked = false;
  let musicPlaying = false;
  let musicLoading = false;
  let musicUserMuted = false;
  let musicWantPlay = false;
  let musicPausedByHidden = false;
  let musicLoopCount = 0;

  function syncMusicButton() {
    if (!musicToggle) return;
    const unavailable = ytApiFailed || ytEmbedBlocked;
    musicToggle.classList.toggle('is-playing', musicPlaying);
    musicToggle.classList.toggle('is-loading', musicLoading && !musicPlaying);
    musicToggle.setAttribute('aria-pressed', musicPlaying ? 'true' : 'false');

    if (unavailable) {
      musicToggle.setAttribute('aria-label', `Open background music on YouTube: ${MUSIC_TITLE}`);
      musicToggle.title = `Open on YouTube · ${MUSIC_TITLE}`;
    } else if (musicPlaying) {
      musicToggle.setAttribute('aria-label', `Pause background music: ${MUSIC_TITLE}`);
      musicToggle.title = `Pause background music · ${MUSIC_TITLE}`;
    } else {
      musicToggle.setAttribute('aria-label', `Play background music: ${MUSIC_TITLE}`);
      musicToggle.title = `Play background music · ${MUSIC_TITLE}`;
    }
  }

  function startPlaybackNow() {
    if (!ytReady || !ytPlayer || musicUserMuted || ytEmbedBlocked) return;
    try {
      if (typeof ytPlayer.unMute === 'function') ytPlayer.unMute();
      if (typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(MUSIC_VOLUME);
      if (typeof ytPlayer.playVideo === 'function') ytPlayer.playVideo();
    } catch {
      // Ignore transient player state errors; next interaction retries cleanly.
    }
  }

  function pausePlaybackNow() {
    musicPlaying = false;
    musicLoading = false;
    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      try {
        ytPlayer.pauseVideo();
      } catch {
        // Ignore transient pause errors.
      }
    }
    syncMusicButton();
  }

  function detachGestureStarters() {
    document.removeEventListener('click', handleFirstGesture, true);
    document.removeEventListener('touchend', handleFirstGesture, true);
    document.removeEventListener('keydown', handleFirstGesture, true);
  }

  function handleFirstGesture(event) {
    if (musicUserMuted || musicPlaying || ytApiFailed || ytEmbedBlocked) {
      if (musicUserMuted || musicPlaying) detachGestureStarters();
      return;
    }
    if (event.type === 'keydown' && (event.metaKey || event.ctrlKey || event.altKey || event.key === 'Tab')) {
      return;
    }
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('#music-toggle')) return;
    if (target?.closest('a[href="rsvp/"], a[href="/rsvp"], a[target="_blank"]')) return;

    musicWantPlay = true;
    ensureYouTubeApi();
    if (ytReady) {
      startPlaybackNow();
    }
  }

  function createYouTubePlayer() {
    if (ytPlayer || !musicHost || !window.YT || typeof window.YT.Player !== 'function') return;
    const playerVars = {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      loop: 1,
      playlist: YT_VIDEO_ID,
      playsinline: 1,
      rel: 0,
    };
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      playerVars.origin = location.origin;
    }

    ytPlayer = new window.YT.Player('yt-music-player', {
      width: '200',
      height: '200',
      videoId: YT_VIDEO_ID,
      playerVars,
      events: {
        onReady(event) {
          ytReady = true;
          const iframe = typeof event.target.getIframe === 'function' ? event.target.getIframe() : null;
          if (iframe) {
            iframe.setAttribute('tabindex', '-1');
            iframe.setAttribute('aria-hidden', 'true');
            iframe.setAttribute('title', MUSIC_TITLE);
          }
          try {
            event.target.setVolume(MUSIC_VOLUME);
            event.target.unMute();
          } catch {
            // Safe fallback if browser restricts audio controls pre-gesture.
          }
          if (!musicUserMuted) {
            // Attempt quiet auto-start (succeeds when browser permits autoplay or user already interacted).
            startPlaybackNow();
          }
          syncMusicButton();
        },
        onStateChange(event) {
          const states = window.YT?.PlayerState;
          if (!states) return;
          if (event.data === states.PLAYING) {
            musicPlaying = true;
            musicLoading = false;
            musicWantPlay = false;
            detachGestureStarters();
            syncMusicButton();
          } else if (event.data === states.BUFFERING) {
            if (!musicUserMuted && musicWantPlay) {
              musicLoading = true;
              syncMusicButton();
            }
          } else if (event.data === states.PAUSED || event.data === states.CUED) {
            musicPlaying = false;
            musicLoading = false;
            syncMusicButton();
          } else if (event.data === states.ENDED) {
            if (!musicUserMuted) {
              musicLoopCount += 1;
              try {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } catch {
                // Loop fallback handled safely.
              }
            } else {
              musicPlaying = false;
              musicLoading = false;
              syncMusicButton();
            }
          }
        },
        onError(event) {
          // 100: removed/private, 101/150: embed disabled by owner
          if (event.data === 100 || event.data === 101 || event.data === 150) {
            ytEmbedBlocked = true;
          }
          musicPlaying = false;
          musicLoading = false;
          detachGestureStarters();
          syncMusicButton();
        },
      },
    });
  }

  function ensureYouTubeApi() {
    if (ytPlayer || ytApiFailed) return;
    if (window.YT && typeof window.YT.Player === 'function') {
      createYouTubePlayer();
      return;
    }
    if (ytApiRequested) return;
    ytApiRequested = true;

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') {
        try { prevReady(); } catch { /* ignore external callback errors */ }
      }
      createYouTubePlayer();
    };

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => {
      ytApiFailed = true;
      musicLoading = false;
      detachGestureStarters();
      syncMusicButton();
    };
    document.head.append(script);
  }

  function toggleMusic() {
    if (ytApiFailed || ytEmbedBlocked) {
      window.open(YT_WATCH_URL, '_blank', 'noopener,noreferrer');
      return;
    }
    if (musicPlaying || musicLoading) {
      musicUserMuted = true;
      musicWantPlay = false;
      detachGestureStarters();
      pausePlaybackNow();
      return;
    }
    musicUserMuted = false;
    musicWantPlay = true;
    musicLoading = true;
    syncMusicButton();
    ensureYouTubeApi();
    if (ytReady) {
      startPlaybackNow();
    }
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', toggleMusic);
    syncMusicButton();
    ensureYouTubeApi();
    document.addEventListener('click', handleFirstGesture, true);
    document.addEventListener('touchend', handleFirstGesture, { capture: true, passive: true });
    document.addEventListener('keydown', handleFirstGesture, true);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (musicPlaying) {
          musicPausedByHidden = true;
          pausePlaybackNow();
        }
      } else if (musicPausedByHidden && !musicUserMuted) {
        musicPausedByHidden = false;
        startPlaybackNow();
      }
    });
  }

  window.brentMusic = {
    getState() {
      return {
        videoId: YT_VIDEO_ID,
        title: MUSIC_TITLE,
        playerReady: ytReady,
        isPlaying: musicPlaying,
        isLoading: musicLoading,
        userMuted: musicUserMuted,
        wantPlay: musicWantPlay,
        apiFailed: ytApiFailed,
        embedBlocked: ytEmbedBlocked,
        loopCount: musicLoopCount,
      };
    },
    toggle: toggleMusic,
  };

  /* ------------------------------------------------------------------------
   * 2. Multi-Movement Gallery Choreography (Exact 39-Photo Order 0..38)
   * ------------------------------------------------------------------------ */
  const SPREAD_LEFT_IDX = 18;   // brent-18: raising one arm high
  const SPREAD_RIGHT_IDX = 19;  // brent-19: standing and reaching forward
  const TRIPTYCH_INDICES = [24, 25, 26]; // three consecutive vertical full-length portraits
  const FEATURE_IDX = 36;       // brent-37: favorite close-up laughing in cap
  const FEATURE_CAPTION = 'One little year of bright eyes, big laughs, and tiny hands learning the world.';

  const CHAPTERS = [
    {
      id: 'chapter-1',
      kicker: 'Chapter I',
      title: 'Little Smiles',
      sub: 'In his little white chair',
      folio: 'I · Little Smiles',
      start: 1.25,
      peak: 1.85,
      end: 2.50,
    },
    {
      id: 'chapter-2',
      kicker: 'Chapter II',
      title: 'Tiny Hands',
      sub: 'Standing tall & reaching high',
      folio: 'II · Tiny Hands',
      start: 18.25,
      peak: 18.90,
      end: 19.60,
    },
    {
      id: 'chapter-3',
      kicker: 'Chapter III',
      title: 'Turning One',
      sub: 'Backwards cap & brightest grins',
      folio: 'III · Turning One',
      start: 36.15,
      peak: 36.80,
      end: 37.50,
    },
  ];

  // Segment bounds
  const FILMSTRIP_START = 7.75;
  const FILMSTRIP_END = 13.05;

  const STACK_START = 13.20;
  const STACK_EXIT_START = 17.50;
  const STACK_EXIT_END = 18.25;
  const STACK_ANGLES = [-3.4, 2.7, -2.0, 2.9, -0.5];
  const STACK_OFFSETS = [
    [-14, 6],
    [15, -5],
    [-9, -8],
    [11, 7],
    [0, 0],
  ];

  const SPREAD_ENTER = 20.85;
  const SPREAD_HOLD_START = 21.55;
  const SPREAD_HOLD_END = 22.35;
  const SPREAD_EXIT = 23.10;

  const TRIPTYCH_ENTER = 26.85;
  const TRIPTYCH_HOLD_START = 27.95;
  const TRIPTYCH_HOLD_END = 28.90;
  const TRIPTYCH_EXIT = 29.70;

  const FEATURE_ENTER = 39.35;
  const FEATURE_HOLD_START = 40.10;
  const FEATURE_HOLD_END = 41.65;
  const FEATURE_EXIT = 42.45;

  const DEST_START = 43.90;
  const DEST_PEAK = 45.55;
  const DEST_END = 46.45;
  const CD_REVEAL_START = 46.15;
  const CD_REVEAL_END = 47.05;
  const TOTAL_Z = 47.80;

  // Build world-Z timeline preserving exact photo order 0..38.
  const photoTrack = [];
  photoTrack[0] = { index: 0, type: 'opening', z: 0, side: -1 };

  // Corridor A: alternating gallery walls (1..6)
  for (let i = 1; i <= 6; i++) {
    photoTrack[i] = {
      index: i,
      type: 'wall',
      z: 2.85 + (i - 1) * 0.85,
      side: i % 2 === 1 ? 1 : -1,
    };
  }

  // Horizontal Filmstrip Wall Glide (7..11)
  for (let i = 7; i <= 11; i++) {
    photoTrack[i] = {
      index: i,
      type: 'filmstrip',
      z: 8.60 + (i - 7) * 0.90,
      side: 0,
    };
  }

  // Stacked Keepsake Print Table (12..16)
  for (let i = 12; i <= 16; i++) {
    photoTrack[i] = {
      index: i,
      type: 'stack',
      rank: i - 12,
      z: 13.90 + (i - 12) * 0.80,
      side: 0,
    };
  }

  // Chapter II lead-in wall (17) + Family-Album Spread (18 & 19)
  photoTrack[17] = { index: 17, type: 'wall', z: 20.15, side: 1 };
  photoTrack[SPREAD_LEFT_IDX] = { index: SPREAD_LEFT_IDX, type: 'spread-left', z: 21.75, side: -1 };
  photoTrack[SPREAD_RIGHT_IDX] = { index: SPREAD_RIGHT_IDX, type: 'spread-right', z: 22.15, side: 1 };

  // Corridor B: alternating gallery walls (20..23)
  for (let i = 20; i <= 23; i++) {
    photoTrack[i] = {
      index: i,
      type: 'wall',
      z: 23.55 + (i - 20) * 0.85,
      side: i % 2 === 0 ? -1 : 1,
    };
  }

  // Standing Portrait Triptych (24, 25, 26)
  photoTrack[24] = { index: 24, type: 'triptych', slot: -1, z: 27.60, side: -1 };
  photoTrack[25] = { index: 25, type: 'triptych', slot: 0, z: 28.20, side: 0 };
  photoTrack[26] = { index: 26, type: 'triptych', slot: 1, z: 28.80, side: 1 };

  // Editorial Diagonal Rise (27..33)
  for (let i = 27; i <= 33; i++) {
    photoTrack[i] = {
      index: i,
      type: 'diagonal',
      z: 30.30 + (i - 27) * 0.85,
      side: i % 2 === 1 ? 1 : -1,
    };
  }

  // Chapter III cap corridor (34, 35) + Stationary Full-Width Favorite (36) + Closing corridor (37, 38)
  photoTrack[34] = { index: 34, type: 'wall', z: 37.95, side: -1 };
  photoTrack[35] = { index: 35, type: 'wall', z: 38.80, side: 1 };
  photoTrack[FEATURE_IDX] = { index: FEATURE_IDX, type: 'feature', z: 40.85, side: 0 };
  photoTrack[37] = { index: 37, type: 'wall', z: 42.85, side: 1 };
  photoTrack[38] = { index: 38, type: 'wall', z: 43.70, side: -1 };

  /* ------------------------------------------------------------------------
   * 3. DOM References
   * ------------------------------------------------------------------------ */
  const passage = document.querySelector('#gallery-passage');
  const stage = document.querySelector('#gallery-stage');
  const stageWindow = document.querySelector('#stage-window');
  const skyBackdrop = document.querySelector('#sky-backdrop');
  const skyPaperTrack = document.querySelector('#sky-paper-track');
  const skyPaperTiles = [...document.querySelectorAll('.sky-paper-tile')];
  const skyActorsLayer = document.querySelector('#sky-actors');
  const corridor = document.querySelector('#corridor');
  const corridorRibs = [...document.querySelectorAll('.corridor-rib')];
  const chapterCard = document.querySelector('#chapter-card');
  const chapterKicker = document.querySelector('#chapter-kicker');
  const chapterTitle = document.querySelector('#chapter-title');
  const chapterSub = document.querySelector('#chapter-sub');
  const railBackdrop = document.querySelector('#rail-backdrop');
  const stackBackdrop = document.querySelector('#stack-backdrop');
  const spreadBackdrop = document.querySelector('#spread-backdrop');
  const spreadSheet = spreadBackdrop?.querySelector('.spread-sheet');
  const triptychBackdrop = document.querySelector('#triptych-backdrop');
  const coverCopy = document.querySelector('#cover-copy');
  const coverSlot = document.querySelector('#cover-slot');
  const coverPrint = document.querySelector('#cover-print');
  const coverTape = document.querySelector('#cover-tape');
  const coverSeal = document.querySelector('#cover-seal');
  const frames = document.querySelector('#gallery-frames');
  const featureCaptionCard = document.querySelector('#feature-caption-card');
  const destinationCard = document.querySelector('#destination-card');
  const countdownPanel = document.querySelector('#countdown-section');
  const staticAlbum = document.querySelector('#static-album');
  const photoDescriptions = document.querySelector('#photo-descriptions');
  const galleryWalkAnchor = document.querySelector('#gallery-walk');

  const folio = document.querySelector('#gallery-folio');
  const folioChapter = document.querySelector('#folio-chapter');
  const folioProgress = document.querySelector('#folio-progress');
  const folioDigits = [...document.querySelectorAll('#folio-digits span')];
  const folioTotal = document.querySelector('#folio-total');

  const timeline = document.querySelector('#event-timeline');
  const timelineTrack = document.querySelector('#timeline-track');
  const timelineFill = document.querySelector('#timeline-fill');
  const stopDot0 = document.querySelector('#stop-dot-0');
  const stopDot1 = document.querySelector('#stop-dot-1');
  const replyCard = document.querySelector('#reply-card');
  const replyPortrait = document.querySelector('#reply-portrait');

  if (folioTotal && photos.length) folioTotal.textContent = pad2(photos.length);
  if (photoDescriptions && photos.length) {
    const descFrag = document.createDocumentFragment();
    photos.forEach((photo, idx) => {
      const li = document.createElement('li');
      li.textContent = `Photo ${pad2(idx + 1)} of ${pad2(photos.length)}: ${photo.alt}`;
      descFrag.append(li);
    });
    photoDescriptions.append(descFrag);
  }

  /* ------------------------------------------------------------------------
   * 4. Accessible Closer-View Photo Lightbox (Exact Scroll Return)
   * ------------------------------------------------------------------------ */
  const lightbox = document.querySelector('#photo-lightbox');
  const lightboxImg = document.querySelector('#lightbox-img');
  const lightboxCaption = document.querySelector('#lightbox-caption');
  const lightboxCounter = document.querySelector('#lightbox-counter');
  const lightboxCloseBtn = document.querySelector('#lightbox-close');
  const lightboxPrevBtn = document.querySelector('#lightbox-prev');
  const lightboxNextBtn = document.querySelector('#lightbox-next');
  const lightboxStage = document.querySelector('#lightbox-stage');

  let lightboxIndex = 0;
  let lightboxOpen = false;
  let lightboxClosing = false;
  let savedScrollY = 0;
  let savedOpener = null;
  let touchStartX = 0;
  let touchStartY = 0;

  function renderLightboxPhoto(index) {
    if (!photos.length || !lightboxImg) return;
    lightboxIndex = (index + photos.length) % photos.length;
    const photo = photos[lightboxIndex];
    lightboxImg.src = photo.src;
    lightboxImg.srcset = photo.portrait
      ? `${photo.small} 533w, ${photo.src} 1280w`
      : `${photo.small} 800w, ${photo.src} 1920w`;
    lightboxImg.sizes = '(max-width: 820px) 92vw, 82vw';
    lightboxImg.alt = photo.alt;
    lightboxCounter.textContent = `${pad2(lightboxIndex + 1)} / ${pad2(photos.length)}`;
    lightboxCaption.textContent = lightboxIndex === FEATURE_IDX ? FEATURE_CAPTION : photo.alt;

    for (const delta of [-1, 1]) {
      const neighbor = photos[(lightboxIndex + delta + photos.length) % photos.length];
      if (neighbor) {
        const pre = new Image();
        pre.src = neighbor.src;
      }
    }
  }

  function openLightbox(index, opener = null) {
    if (!lightbox || !photos.length || lightboxOpen) return;
    savedScrollY = window.scrollY;
    savedOpener = opener || document.activeElement;
    lightboxOpen = true;
    lightboxClosing = false;

    renderLightboxPhoto(index);
    const scrollbarW = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    if (scrollbarW > 0) {
      document.body.style.paddingRight = `${scrollbarW}px`;
      const masthead = document.querySelector('.masthead');
      if (masthead) masthead.style.paddingRight = `${scrollbarW}px`;
    }
    document.documentElement.classList.add('is-lightbox-open');
    lightbox.classList.remove('is-closing', 'is-open');
    if (typeof lightbox.showModal === 'function') {
      lightbox.showModal();
    } else {
      lightbox.setAttribute('open', '');
    }

    requestAnimationFrame(() => {
      lightbox.classList.add('is-open');
      lightboxCloseBtn?.focus({ preventScroll: true });
    });
  }

  function finishLightboxClose() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open', 'is-closing');
    if (lightbox.open) lightbox.close();
    document.documentElement.classList.remove('is-lightbox-open');
    document.body.style.paddingRight = '';
    const masthead = document.querySelector('.masthead');
    if (masthead) masthead.style.paddingRight = '';
    lightboxOpen = false;
    lightboxClosing = false;

    if (Math.abs(window.scrollY - savedScrollY) > 0.5) {
      window.scrollTo({ top: savedScrollY, behavior: 'instant' });
    }
    renderAll();

    if (savedOpener && typeof savedOpener.focus === 'function' && savedOpener.isConnected) {
      savedOpener.focus({ preventScroll: true });
    }
    savedOpener = null;
  }

  function closeLightbox() {
    if (!lightboxOpen || lightboxClosing) return;
    if (reducedMotion.matches) {
      finishLightboxClose();
      return;
    }
    lightboxClosing = true;
    lightbox.classList.remove('is-open');
    lightbox.classList.add('is-closing');
    window.setTimeout(finishLightboxClose, 170);
  }

  if (lightbox) {
    lightboxCloseBtn?.addEventListener('click', closeLightbox);
    lightboxPrevBtn?.addEventListener('click', () => renderLightboxPhoto(lightboxIndex - 1));
    lightboxNextBtn?.addEventListener('click', () => renderLightboxPhoto(lightboxIndex + 1));

    lightbox.addEventListener('cancel', event => {
      event.preventDefault();
      closeLightbox();
    });

    lightbox.addEventListener('click', event => {
      if (event.target === lightbox || event.target === lightboxStage || event.target.id === 'lightbox-shell') {
        closeLightbox();
      }
    });

    lightbox.addEventListener('keydown', event => {
      if (!lightboxOpen) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderLightboxPhoto(lightboxIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderLightboxPhoto(lightboxIndex + 1);
      }
    });

    lightboxStage?.addEventListener('touchstart', event => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    lightboxStage?.addEventListener('touchend', event => {
      if (event.changedTouches.length !== 1) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        renderLightboxPhoto(lightboxIndex + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('.photo-trigger[data-photo-index]');
    if (!trigger) return;
    const index = Number(trigger.dataset.photoIndex);
    if (Number.isInteger(index)) {
      event.preventDefault();
      openLightbox(index, trigger);
    }
  });

  /* ------------------------------------------------------------------------
   * 5. Scroll-Driven Multi-Movement Gallery Engine
   * ------------------------------------------------------------------------ */
  const mounted = new Map();
  const preloaded = new Set([0]);

  let animated = false;
  let isMobile = false;
  let stageW = 1280;
  let stageH = 800;
  let windowW = 1280;
  let windowH = 700;
  let pxPerZ = 285;
  let coverDx = 0;
  let coverDy = 0;
  let spreadFrameW = 420;
  let spreadFrameH = 290;
  let spreadGap = 36;
  let triptychFrameW = 280;
  let triptychFrameH = 420;
  let triptychGap = 28;
  let featureHoldY = -36;
  let lastCameraZ = 0;
  let lastSkyScroll = 0;
  let lastPaperOffset = 0;
  let skyTileH = 1100;
  let skyActorItems = [];
  let lastChapterKey = '';
  let rafQueued = false;

  const SKY_PAPER_ASPECT = 1048 / 832;
  const SKY_ACTOR_SPECS = [
    // Far misty blue watercolor clouds (including soft mid-sky clouds peeking behind photos)
    { id: 'far-1', kind: 'cloud', src: 'photos/sky-cloud-puff.webp', aspect: 202 / 414, xPct: 0.06, mobileXPct: 0.04, wPct: 0.22, minW: 195, maxW: 320, mWPct: 0.42, mMinW: 130, mMaxW: 195, yPhase: 0.13, cycleMult: 1.72, speed: 0.46, flip: 1, opacity: 0.64, swayX: 10, rot: 0, seed: 0.4, zIndex: 1 },
    { id: 'far-2', kind: 'cloud', src: 'photos/sky-cloud-left.webp', aspect: 385 / 662, xPct: 0.88, mobileXPct: 0.94, wPct: 0.26, minW: 235, maxW: 400, mWPct: 0.52, mMinW: 165, mMaxW: 250, yPhase: 0.56, cycleMult: 1.84, speed: 0.48, flip: -1, opacity: 0.62, swayX: 12, rot: 0, seed: 1.9, zIndex: 1 },
    { id: 'far-3', kind: 'cloud', src: 'photos/sky-cloud-bank.webp', aspect: 340 / 590, xPct: 0.24, mobileXPct: 0.22, wPct: 0.28, minW: 240, maxW: 410, mWPct: 0.54, mMinW: 170, mMaxW: 255, yPhase: 0.84, cycleMult: 1.78, speed: 0.52, flip: 1, opacity: 0.62, swayX: 12, rot: 0, seed: 3.1, zIndex: 1 },
    { id: 'far-4', kind: 'cloud', src: 'photos/sky-cloud-puff.webp', aspect: 202 / 414, xPct: 0.68, mobileXPct: 0.72, wPct: 0.24, minW: 210, maxW: 350, mWPct: 0.48, mMinW: 150, mMaxW: 230, yPhase: 0.92, cycleMult: 1.70, speed: 0.56, flip: -1, opacity: 0.64, swayX: 14, rot: 0, seed: 4.4, zIndex: 1 },

    // Mid-depth storybook blue clouds (close scroll-linked parallax)
    { id: 'mid-1', kind: 'cloud', src: 'photos/sky-cloud-puff.webp', aspect: 202 / 414, xPct: 0.91, mobileXPct: 0.92, wPct: 0.23, minW: 215, maxW: 350, mWPct: 0.44, mMinW: 140, mMaxW: 210, yPhase: 0.12, cycleMult: 1.68, speed: 0.74, flip: 1, opacity: 0.88, swayX: 14, rot: 0, seed: 0.8, zIndex: 2, staticHero: true },
    { id: 'mid-2', kind: 'cloud', src: 'photos/sky-cloud-left.webp', aspect: 385 / 662, xPct: 0.04, mobileXPct: -0.04, wPct: 0.28, minW: 255, maxW: 430, mWPct: 0.52, mMinW: 165, mMaxW: 250, yPhase: 0.46, cycleMult: 1.76, speed: 0.78, flip: 1, opacity: 0.88, swayX: 14, rot: 0, seed: 2.3, zIndex: 2, staticHero: true },
    { id: 'mid-3', kind: 'cloud', src: 'photos/sky-cloud-left.webp', aspect: 385 / 662, xPct: 0.94, mobileXPct: 0.98, wPct: 0.29, minW: 255, maxW: 440, mWPct: 0.56, mMinW: 175, mMaxW: 265, yPhase: 0.76, cycleMult: 1.74, speed: 0.76, flip: -1, opacity: 0.88, swayX: 15, rot: 0, seed: 4.1, zIndex: 2 },
    { id: 'mid-4', kind: 'cloud', src: 'photos/sky-cloud-puff.webp', aspect: 202 / 414, xPct: 0.34, mobileXPct: 0.36, wPct: 0.24, minW: 215, maxW: 360, mWPct: 0.50, mMinW: 155, mMaxW: 235, yPhase: 0.88, cycleMult: 1.68, speed: 0.80, flip: -1, opacity: 0.76, swayX: 14, rot: 0, seed: 5.2, zIndex: 2 },
    { id: 'mid-5', kind: 'cloud', src: 'photos/sky-cloud-bank.webp', aspect: 340 / 590, xPct: 0.72, mobileXPct: 0.70, wPct: 0.30, minW: 260, maxW: 440, mWPct: 0.58, mMinW: 180, mMaxW: 270, yPhase: 0.96, cycleMult: 1.78, speed: 0.84, flip: 1, opacity: 0.78, swayX: 15, rot: 0, seed: 2.9, zIndex: 2 },

    // Near foreground-edge lush blue clouds (1.0x exact scroll distance sync!)
    { id: 'near-1', kind: 'cloud', src: 'photos/sky-cloud-bank.webp', aspect: 340 / 590, xPct: 0.11, mobileXPct: 0.08, wPct: 0.36, minW: 310, maxW: 530, mWPct: 0.68, mMinW: 220, mMaxW: 320, yPhase: 0.67, cycleMult: 1.78, speed: 1.00, flip: 1, opacity: 0.96, swayX: 16, rot: 0, seed: 1.2, zIndex: 3, staticHero: true },
    { id: 'near-2', kind: 'cloud', src: 'photos/sky-cloud-bank.webp', aspect: 340 / 590, xPct: 0.89, mobileXPct: 0.94, wPct: 0.36, minW: 310, maxW: 530, mWPct: 0.68, mMinW: 220, mMaxW: 320, yPhase: 0.69, cycleMult: 1.82, speed: 1.00, flip: -1, opacity: 0.96, swayX: 16, rot: 0, seed: 3.6, zIndex: 3, staticHero: true },
    { id: 'near-3', kind: 'cloud', src: 'photos/sky-cloud-left.webp', aspect: 385 / 662, xPct: 0.97, mobileXPct: 1.02, wPct: 0.32, minW: 285, maxW: 470, mWPct: 0.56, mMinW: 180, mMaxW: 265, yPhase: 0.40, cycleMult: 1.72, speed: 1.00, flip: 1, opacity: 0.94, swayX: 14, rot: 0, seed: 4.9, zIndex: 3 },
    { id: 'near-4', kind: 'cloud', src: 'photos/sky-cloud-bank.webp', aspect: 340 / 590, xPct: 0.49, mobileXPct: 0.50, wPct: 0.38, minW: 320, maxW: 560, mWPct: 0.74, mMinW: 235, mMaxW: 340, yPhase: 0.82, cycleMult: 1.86, speed: 1.00, flip: -1, opacity: 0.86, swayX: 16, rot: 0, seed: 5.8, zIndex: 3 },

    // Hand-painted golden-buttercup watercolor stars along margins and drifting sky
    { id: 'star-1', kind: 'star', src: 'photos/sky-star-1.webp', aspect: 1.0, xPct: 0.055, mobileXPct: 0.10, wPct: 0.038, minW: 34, maxW: 56, mWPct: 0.09, mMinW: 28, mMaxW: 38, yPhase: 0.09, cycleMult: 1.62, speed: 0.88, flip: 1, opacity: 0.94, swayX: 7, rot: -6, seed: 0.7, zIndex: 3, staticHero: true },
    { id: 'star-2', kind: 'star', src: 'photos/sky-star-2.webp', aspect: 120 / 114, xPct: 0.94, mobileXPct: 0.90, wPct: 0.034, minW: 30, maxW: 50, mWPct: 0.085, mMinW: 26, mMaxW: 36, yPhase: 0.42, cycleMult: 1.66, speed: 0.84, flip: 1, opacity: 0.92, swayX: 8, rot: 8, seed: 2.1, zIndex: 3, staticHero: true },
    { id: 'star-3', kind: 'star', src: 'photos/sky-star-2.webp', aspect: 120 / 114, xPct: 0.12, mobileXPct: 0.08, wPct: 0.026, minW: 24, maxW: 40, mWPct: 0.075, mMinW: 22, mMaxW: 32, yPhase: 0.56, cycleMult: 1.64, speed: 0.66, flip: -1, opacity: 0.88, swayX: 6, rot: 12, seed: 3.4, zIndex: 2 },
    { id: 'star-4', kind: 'star', src: 'photos/sky-star-1.webp', aspect: 1.0, xPct: 0.88, mobileXPct: 0.90, wPct: 0.036, minW: 32, maxW: 52, mWPct: 0.09, mMinW: 26, mMaxW: 38, yPhase: 0.60, cycleMult: 1.70, speed: 0.92, flip: 1, opacity: 0.92, swayX: 8, rot: -10, seed: 4.6, zIndex: 3 },
    { id: 'star-5', kind: 'star', src: 'photos/sky-star-1.webp', aspect: 1.0, xPct: 0.22, mobileXPct: 0.18, wPct: 0.032, minW: 28, maxW: 48, mWPct: 0.085, mMinW: 24, mMaxW: 36, yPhase: 0.84, cycleMult: 1.68, speed: 0.90, flip: -1, opacity: 0.90, swayX: 7, rot: 5, seed: 5.5, zIndex: 3 },
    { id: 'star-6', kind: 'star', src: 'photos/sky-star-2.webp', aspect: 120 / 114, xPct: 0.78, mobileXPct: 0.82, wPct: 0.028, minW: 26, maxW: 42, mWPct: 0.075, mMinW: 22, mMaxW: 32, yPhase: 0.91, cycleMult: 1.72, speed: 0.68, flip: 1, opacity: 0.90, swayX: 6, rot: -14, seed: 6.1, zIndex: 2 },
    { id: 'star-7', kind: 'star', src: 'photos/sky-star-1.webp', aspect: 1.0, xPct: 0.42, mobileXPct: 0.44, wPct: 0.026, minW: 24, maxW: 40, mWPct: 0.075, mMinW: 22, mMaxW: 32, yPhase: 0.95, cycleMult: 1.66, speed: 0.82, flip: 1, opacity: 0.84, swayX: 7, rot: 10, seed: 1.6, zIndex: 2 },
  ];

  function ensureSkyActors(staticMode = false) {
    if (!skyActorsLayer) return;
    const expectedCount = staticMode
      ? SKY_ACTOR_SPECS.filter(s => s.staticHero).length
      : SKY_ACTOR_SPECS.length;
    if (skyActorItems.length === expectedCount && skyActorItems[0]?.staticMode === staticMode) return;

    skyActorsLayer.replaceChildren();
    skyActorItems = [];
    const specs = staticMode ? SKY_ACTOR_SPECS.filter(s => s.staticHero) : SKY_ACTOR_SPECS;
    const frag = document.createDocumentFragment();

    for (const spec of specs) {
      const img = document.createElement('img');
      img.className = staticMode ? 'sky-actor is-static' : 'sky-actor';
      img.src = spec.src;
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      img.setAttribute('aria-hidden', 'true');
      img.style.zIndex = String(spec.zIndex);
      frag.append(img);
      skyActorItems.push({
        spec,
        el: img,
        w: 200,
        h: 120,
        lastY: 0,
        staticMode,
      });
    }
    skyActorsLayer.append(frag);
  }

  function sizeSkyBackdrop(staticMode = false) {
    if (!skyBackdrop) return;
    ensureSkyActors(staticMode);

    if (!staticMode && skyPaperTiles.length) {
      skyTileH = Math.max(windowH, Math.round(windowW * SKY_PAPER_ASPECT));
      for (const tile of skyPaperTiles) {
        tile.style.height = `${skyTileH}px`;
      }
    }

    const mobileScale = isMobile;
    const refW = staticMode ? (stageWindow?.offsetWidth || window.innerWidth || 1280) : windowW;
    const refH = staticMode ? Math.min(window.innerHeight || 800, 920) : windowH;

    for (const item of skyActorItems) {
      const s = item.spec;
      const rawW = mobileScale
        ? clamp(refW * s.mWPct, s.mMinW, s.mMaxW)
        : clamp(refW * s.wPct, s.minW, s.maxW);
      item.w = Math.round(rawW);
      item.h = Math.round(rawW * s.aspect);
      item.el.style.width = `${item.w}px`;
      item.el.style.opacity = (mobileScale ? s.opacity * 0.84 : s.opacity).toFixed(3);

      if (staticMode) {
        const xCenter = refW * (mobileScale ? s.mobileXPct : s.xPct);
        const x = xCenter - item.w / 2;
        const span = refH * s.cycleMult;
        const padTop = item.h + 36;
        const y = s.yPhase * span - padTop;
        const flipPart = s.flip < 0 ? ' scaleX(-1)' : '';
        const rotPart = s.rot ? ` rotate(${s.rot}deg)` : '';
        item.lastY = y;
        item.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)${flipPart}${rotPart}`;
      }
    }
  }

  function renderSky(rawScroll, z) {
    if (!skyBackdrop || !animated) return;
    const maxScroll = TOTAL_Z * pxPerZ;
    const scrollPx = clamp(rawScroll, 0, maxScroll);
    lastSkyScroll = scrollPx;

    // 1. Seamless scrolling cold-press watercolor paper wash + blue speckles
    if (skyPaperTrack && skyTileH > 0) {
      const paperOffset = (scrollPx * 0.36) % skyTileH;
      lastPaperOffset = paperOffset;
      skyPaperTrack.style.transform = `translate3d(0, ${(-paperOffset).toFixed(1)}px, 0)`;
    }

    // 2. Multi-plane scroll-linked blue watercolor clouds & golden stars
    // Near clouds track 1.0x exact scroll distance; mid & far planes add lush depth parallax.
    const swayMult = isMobile ? 0.5 : 1.0;
    for (let i = 0; i < skyActorItems.length; i++) {
      const item = skyActorItems[i];
      const s = item.spec;
      const span = Math.max(windowH * s.cycleMult, windowH + item.h * 2 + 80);
      const padTop = item.h + 40;
      const startY = s.yPhase * span;
      const traveled = scrollPx * s.speed;
      const y = ((((startY - traveled) % span) + span) % span) - padTop;

      const xCenter = windowW * (isMobile ? s.mobileXPct : s.xPct);
      const breeze = Math.sin(scrollPx * 0.0012 + s.seed) * s.swayX * swayMult;
      const x = xCenter - item.w / 2 + breeze;

      const flipPart = s.flip < 0 ? ' scaleX(-1)' : '';
      let rotPart = '';
      if (s.kind === 'star') {
        const starRot = s.rot + Math.sin(z * 0.55 + s.seed) * 7.5;
        rotPart = ` rotate(${starRot.toFixed(2)}deg)`;
      }

      item.lastY = y;
      item.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)${flipPart}${rotPart}`;
    }
  }

  function preloadPhoto(index) {
    if (index < 0 || index >= photos.length || preloaded.has(index)) return;
    preloaded.add(index);
    const photo = photos[index];
    const img = new Image();
    img.srcset = photo.portrait
      ? `${photo.small} 533w, ${photo.src} 1280w`
      : `${photo.small} 800w, ${photo.src} 1920w`;
    img.sizes = isMobile ? '90vw' : '52vw';
    img.src = photo.src;
  }

  function makePhotoImage(index, lazy) {
    const photo = photos[index];
    const img = new Image();
    img.alt = photo.alt;
    img.width = photo.portrait ? 1280 : 1920;
    img.height = photo.portrait ? 1920 : 1280;
    img.loading = lazy ? 'lazy' : 'eager';
    img.decoding = 'async';
    img.srcset = photo.portrait
      ? `${photo.small} 533w, ${photo.src} 1280w`
      : `${photo.small} 800w, ${photo.src} 1920w`;
    img.sizes = index === FEATURE_IDX
      ? '(max-width: 820px) 92vw, 86vw'
      : '(max-width: 820px) 86vw, 48vw';
    img.style.objectPosition = photo.position || '50% 40%';
    img.src = photo.src;
    return img;
  }

  function sizeSlide(slide, item) {
    const photo = photos[item.index];
    const frame = slide.firstElementChild;
    const button = frame.firstElementChild;
    const img = button.firstElementChild;
    const mat = isMobile ? 16 : Math.round(clamp(windowW * 0.016, 16, 28));

    if (item.type === 'spread-left' || item.type === 'spread-right') {
      const innerW = Math.max(100, spreadFrameW - mat);
      const innerH = Math.max(80, spreadFrameH - mat);
      img.style.width = `${innerW}px`;
      img.style.height = `${innerH}px`;
      img.style.objectFit = isMobile ? 'cover' : 'contain';
      img.style.objectPosition = photo.position || '50% 35%';
      frame.style.width = `${spreadFrameW}px`;
      return;
    }

    if (item.type === 'triptych') {
      const innerW = Math.max(120, triptychFrameW - mat);
      const innerH = Math.max(180, triptychFrameH - mat);
      img.style.width = `${innerW}px`;
      img.style.height = `${innerH}px`;
      img.style.objectFit = 'contain';
      img.style.objectPosition = photo.position || '50% 32%';
      frame.style.width = `${triptychFrameW}px`;
      return;
    }

    if (item.type === 'feature') {
      const aspect = 3 / 2;
      const maxW = Math.min(isMobile ? windowW * 0.92 : windowW * 0.84, 940) - mat;
      const maxH = (isMobile ? windowH * 0.50 : windowH * 0.60) - mat;
      let imgW = Math.max(200, maxW);
      let imgH = imgW / aspect;
      if (imgH > maxH) {
        imgH = Math.max(140, maxH);
        imgW = imgH * aspect;
      }
      imgW = Math.round(imgW);
      imgH = Math.round(imgH);
      img.style.width = `${imgW}px`;
      img.style.height = `${imgH}px`;
      img.style.objectFit = 'cover';
      img.style.objectPosition = '48% 36%';
      frame.style.width = `${imgW + mat}px`;
      return;
    }

    if (item.type === 'filmstrip') {
      const aspect = isMobile ? 1.24 : 3 / 2;
      const maxW = (isMobile ? windowW * 0.84 : Math.min(windowW * 0.44, 580)) - mat;
      const maxH = (isMobile ? windowH * 0.54 : windowH * 0.56) - mat;
      let imgW = Math.max(150, maxW);
      let imgH = imgW / aspect;
      if (imgH > maxH) {
        imgH = Math.max(120, maxH);
        imgW = imgH * aspect;
      }
      imgW = Math.round(imgW);
      imgH = Math.round(imgH);
      img.style.width = `${imgW}px`;
      img.style.height = `${imgH}px`;
      img.style.objectFit = 'cover';
      img.style.objectPosition = photo.position || '50% 35%';
      frame.style.width = `${imgW + mat}px`;
      return;
    }

    if (item.type === 'stack') {
      const aspect = isMobile ? 1.22 : 1.42;
      const maxW = (isMobile ? windowW * 0.84 : Math.min(windowW * 0.46, 560)) - mat;
      const maxH = (isMobile ? windowH * 0.54 : windowH * 0.58) - mat;
      let imgW = Math.max(160, maxW);
      let imgH = imgW / aspect;
      if (imgH > maxH) {
        imgH = Math.max(120, maxH);
        imgW = imgH * aspect;
      }
      imgW = Math.round(imgW);
      imgH = Math.round(imgH);
      img.style.width = `${imgW}px`;
      img.style.height = `${imgH}px`;
      img.style.objectFit = 'cover';
      img.style.objectPosition = photo.position || '50% 40%';
      frame.style.width = `${imgW + mat}px`;
      return;
    }

    // Standard corridor wall & diagonal gallery plates
    const useTightMobileCrop = isMobile && !photo.portrait && photo.fit !== 'contain';
    const aspect = photo.portrait ? 2 / 3 : useTightMobileCrop ? 1.18 : 3 / 2;
    const maxW = (isMobile ? windowW * 0.84 : windowW * (photo.portrait ? 0.34 : 0.46)) - mat;
    const maxH = (isMobile ? windowH * 0.64 : windowH * (photo.portrait ? 0.74 : 0.68)) - mat;

    let imgW = Math.max(130, maxW);
    let imgH = imgW / aspect;
    if (imgH > maxH) {
      imgH = Math.max(110, maxH);
      imgW = imgH * aspect;
    }
    imgW = Math.round(imgW);
    imgH = Math.round(imgH);

    img.style.width = `${imgW}px`;
    img.style.height = `${imgH}px`;
    img.style.objectFit = (photo.portrait || photo.fit === 'contain') ? 'contain' : 'cover';
    img.style.objectPosition = photo.position || '50% 35%';
    frame.style.width = `${imgW + mat}px`;
  }

  function createSlide(item) {
    const photo = photos[item.index];
    const slide = document.createElement('figure');
    slide.className = 'slide';
    if (item.type === 'spread-left' || item.type === 'spread-right') slide.classList.add('is-spread');
    if (item.type === 'feature') slide.classList.add('is-feature');
    if (item.type === 'filmstrip') slide.classList.add('is-filmstrip');
    if (item.type === 'stack') slide.classList.add('is-stack');
    if (item.type === 'triptych') slide.classList.add('is-triptych');

    const frame = document.createElement('div');
    frame.className = 'slide-frame';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'photo-trigger';
    button.dataset.photoIndex = String(item.index);
    button.setAttribute(
      'aria-label',
      `Inspect photograph ${pad2(item.index + 1)} of ${pad2(photos.length)}: ${photo.alt}`
    );

    const img = makePhotoImage(item.index, false);
    const badge = document.createElement('span');
    badge.className = 'zoom-badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = 'Expand';

    button.append(img, badge);
    frame.append(button);

    if (item.type === 'wall' || item.type === 'filmstrip' || item.type === 'diagonal') {
      const num = document.createElement('span');
      num.className = 'slide-num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = pad2(item.index + 1);
      frame.append(num);
    }

    slide.append(frame);
    sizeSlide(slide, item);
    return slide;
  }

  function applyPose(element, x, y, scale, rotY, rotZ, opacity, zIndex, clickable) {
    const visible = opacity > 0.004;
    element.style.visibility = visible ? 'visible' : 'hidden';
    element.style.opacity = visible ? opacity.toFixed(3) : '0';
    element.style.zIndex = String(zIndex);
    element.style.pointerEvents = visible && clickable ? 'auto' : 'none';
    if (!visible) return;

    const ry = Math.abs(rotY) > 0.01 ? ` rotateY(${rotY.toFixed(2)}deg)` : '';
    const rz = Math.abs(rotZ) > 0.01 ? ` rotate(${rotZ.toFixed(2)}deg)` : '';
    element.style.transform =
      `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0)` +
      `${ry}${rz} scale(${scale.toFixed(4)})`;
  }

  /* ---- Movement A: Alternating Gallery Corridor Walls ---- */
  function evalWallPose(d, side, reveal) {
    if (isMobile) {
      if (d <= -0.72 || d >= 1.58) {
        return { visible: false, x: 0, y: 0, scale: 0.7, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
      }
      if (d < 0) {
        const u = smoothstep(-d / 0.72);
        const opacity = 1 - Math.pow(u, 1.3);
        return {
          visible: true,
          x: side * lerp(0, 0.48, u) * windowW,
          y: -0.03 * windowH * u,
          scale: lerp(1.0, 1.07, u),
          rotY: -side * 8 * u,
          rotZ: 0,
          opacity,
          z: 38,
          clickable: opacity > 0.5,
        };
      }
      const t = d / 1.58;
      const baseOp = d <= 0.85 ? lerp(1, 0.7, d / 0.85) : lerp(0.7, 0, (d - 0.85) / 0.73);
      const opacity = baseOp * reveal;
      return {
        visible: opacity > 0.004,
        x: side * 0.14 * windowW * smoothstep(clamp(d / 1.05, 0, 1)),
        y: 0.045 * windowH * t,
        scale: lerp(1.0, 0.74, t),
        rotY: -side * 10 * t,
        rotZ: 0,
        opacity,
        z: d < 0.45 ? 34 : 22,
        clickable: d < 0.52 && opacity > 0.5,
      };
    }

    if (d <= -0.95 || d >= 3.15) {
      return { visible: false, x: 0, y: 0, scale: 0.16, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
    }
    if (d < 0) {
      const u = smoothstep(-d / 0.95);
      const opacity = u <= 0.56 ? 1 : 1 - smoothstep((u - 0.56) / 0.44);
      return {
        visible: opacity > 0.004,
        x: side * lerp(0.155, 0.78, u) * windowW,
        y: -0.018 * windowH * u,
        scale: lerp(1.0, 1.18, u),
        rotY: -side * lerp(7, 22, u),
        rotZ: 0,
        opacity,
        z: 42,
        clickable: opacity > 0.55 && u < 0.58,
      };
    }
    if (d <= 1.0) {
      const u = d;
      const opacity = lerp(1.0, 0.94, u) * reveal;
      return {
        visible: opacity > 0.004,
        x: side * lerp(0.155, 0.34, u) * windowW,
        y: lerp(0, 0.024, u) * windowH,
        scale: lerp(1.0, 0.50, u),
        rotY: -side * lerp(7, 30, u),
        rotZ: 0,
        opacity,
        z: 34 - Math.round(u * 6),
        clickable: opacity > 0.45,
      };
    }
    if (d <= 2.0) {
      const u = d - 1.0;
      const opacity = lerp(0.94, 0.58, u) * reveal;
      return {
        visible: opacity > 0.004,
        x: side * lerp(0.34, 0.285, u) * windowW,
        y: lerp(0.024, 0.048, u) * windowH,
        scale: lerp(0.50, 0.28, u),
        rotY: -side * lerp(30, 40, u),
        rotZ: 0,
        opacity,
        z: 24 - Math.round(u * 6),
        clickable: false,
      };
    }
    const u = (d - 2.0) / 1.15;
    const opacity = lerp(0.58, 0, u) * reveal;
    return {
      visible: opacity > 0.004,
      x: side * lerp(0.285, 0.16, u) * windowW,
      y: lerp(0.048, 0.064, u) * windowH,
      scale: lerp(0.28, 0.15, u),
      rotY: -side * lerp(40, 46, u),
      rotZ: 0,
      opacity,
      z: 14 - Math.round(u * 6),
      clickable: false,
    };
  }

  /* ---- Movement B: Horizontal Filmstrip Wall Pan (photos 7..11) ---- */
  function evalFilmstripPose(item, z) {
    const d = item.z - z;
    const limit = isMobile ? 1.25 : 1.72;
    if (Math.abs(d) >= limit) {
      return { visible: false, x: 0, y: 0, scale: 0.82, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
    }
    const spacing = isMobile ? windowW * 0.94 : Math.min(windowW * 0.55, 670);
    const absD = Math.abs(d);
    const focus = 1 - smoothstep(clamp(absD / 0.95, 0, 1));
    const edgeFade = 1 - smoothstep(clamp((absD - (limit - 0.42)) / 0.42, 0, 1));
    const segIn = smoothstep(clamp((z - FILMSTRIP_START) / 0.45, 0, 1));
    const segOut = 1 - smoothstep(clamp((z - (FILMSTRIP_END - 0.45)) / 0.45, 0, 1));
    const opacity = edgeFade * segIn * segOut;

    return {
      visible: opacity > 0.004,
      x: d * spacing,
      y: lerp(isMobile ? 14 : 20, -4, focus),
      scale: lerp(isMobile ? 0.88 : 0.82, isMobile ? 1.0 : 1.05, focus),
      rotY: 0,
      rotZ: clamp(d, -1.2, 1.2) * (isMobile ? 1.8 : 2.8),
      opacity,
      z: 24 + Math.round(focus * 14),
      clickable: opacity > 0.55 && absD < 0.72,
    };
  }

  /* ---- Movement C: Stacked Keepsake Print Table (photos 12..16) ---- */
  function evalStackPose(item, z) {
    const enterStart = item.z - 0.72;
    if (z <= enterStart || z >= STACK_EXIT_END) {
      return { visible: false, x: 0, y: 0, scale: 1, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
    }

    const rank = item.rank;
    const baseAngle = STACK_ANGLES[rank] || 0;
    const [offX, offY] = STACK_OFFSETS[rank] || [0, 0];
    const scaleX = isMobile ? 0.55 : 1;

    // Smooth count of newer prints that have landed atop this print
    let buried = 0;
    for (let later = rank + 1; later < 5; later++) {
      const laterZ = 13.90 + later * 0.80;
      buried += smoothstep(clamp((z - (laterZ - 0.60)) / 0.60, 0, 1));
    }

    const exitV = z > STACK_EXIT_START
      ? smoothstep((z - STACK_EXIT_START) / (STACK_EXIT_END - STACK_EXIT_START))
      : 0;

    if (z < item.z) {
      const u = smoothstep((z - enterStart) / (item.z - enterStart));
      const y = lerp(windowH * 0.72, offY, u);
      const scale = lerp(1.06, 1.0, u);
      const rotZ = lerp(baseAngle * 2.1, baseAngle, u);
      const opacity = smoothstep(clamp(u / 0.14, 0, 1)) * (1 - exitV);
      return {
        visible: opacity > 0.004,
        x: offX * scaleX,
        y,
        scale,
        rotY: 0,
        rotZ,
        opacity,
        z: 24 + rank * 3,
        clickable: u > 0.55 && buried < 0.35 && exitV < 0.35,
      };
    }

    // Rested in stack — subtly recedes as newer prints settle atop it, then whole stack lifts out cleanly
    const stackScale = Math.max(0.84, 1 - buried * 0.038);
    const stackY = offY + buried * 5 - exitV * (windowH * 0.28 + rank * 14);
    const baseOp = isMobile
      ? Math.max(0, 1 - buried * 0.85) // on phone keep at most 1–2 prints visible at once
      : Math.max(0.28, 1 - buried * 0.22);
    const opacity = baseOp * (1 - Math.pow(exitV, 1.25));

    return {
      visible: opacity > 0.004,
      x: offX * scaleX,
      y: stackY,
      scale: stackScale * lerp(1, 0.94, exitV),
      rotY: 0,
      rotZ: baseAngle,
      opacity,
      z: 24 + rank * 3,
      clickable: buried < 0.35 && exitV < 0.35 && opacity > 0.55,
    };
  }

  /* ---- Movement D: Open Level Family-Album Spread (photos 18 & 19) ---- */
  function evalSpreadPose(z, side) {
    if (z <= SPREAD_ENTER || z >= SPREAD_EXIT) {
      return { visible: false, x: 0, y: 0, scale: 0.6, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
    }
    const targetX = side * (spreadFrameW / 2 + spreadGap / 2);
    const targetY = -windowH * (isMobile ? 0.026 : 0.018);

    if (z < SPREAD_HOLD_START) {
      const u = smoothstep((z - SPREAD_ENTER) / (SPREAD_HOLD_START - SPREAD_ENTER));
      const startX = side * (isMobile ? 0.38 : 0.44) * windowW;
      const startRot = -side * (isMobile ? 10 : 26);
      return {
        visible: true,
        x: lerp(startX, targetX, u),
        y: lerp(windowH * 0.035, targetY, u),
        scale: lerp(isMobile ? 0.78 : 0.56, 1.0, u),
        rotY: lerp(startRot, 0, u),
        rotZ: 0,
        opacity: smoothstep(clamp(u / 0.55, 0, 1)),
        z: 36,
        clickable: u > 0.45,
      };
    }

    if (z <= SPREAD_HOLD_END) {
      return {
        visible: true,
        x: targetX,
        y: targetY,
        scale: 1.0,
        rotY: 0,
        rotZ: 0,
        opacity: 1.0,
        z: 36,
        clickable: true,
      };
    }

    const v = smoothstep((z - SPREAD_HOLD_END) / (SPREAD_EXIT - SPREAD_HOLD_END));
    const exitX = side * (isMobile ? 0.64 : 0.68) * windowW;
    const opacity = 1 - Math.pow(v, 1.35);
    return {
      visible: opacity > 0.004,
      x: lerp(targetX, exitX, v),
      y: lerp(targetY, targetY - windowH * 0.02, v),
      scale: lerp(1.0, isMobile ? 1.06 : 1.12, v),
      rotY: -side * lerp(0, isMobile ? 8 : 16, v),
      rotZ: 0,
      opacity,
      z: 38,
      clickable: opacity > 0.45,
    };
  }

  /* ---- Movement E: Standing Portrait Triptych (photos 24, 25, 26) ---- */
  function evalTriptychPose(item, z) {
    if (z <= TRIPTYCH_ENTER || z >= TRIPTYCH_EXIT) {
      return { visible: false, x: 0, y: 0, scale: 0.9, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
    }

    // On phones, step crisply one tall portrait at a time so Brent's outfit & face stay large
    if (isMobile) {
      const d = item.z - z;
      if (Math.abs(d) > 0.78) {
        return { visible: false, x: 0, y: 0, scale: 0.9, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
      }
      const u = clamp(d / 0.78, -1, 1);
      const opacity = 1 - smoothstep(clamp((Math.abs(u) - 0.35) / 0.65, 0, 1));
      return {
        visible: opacity > 0.004,
        x: 0,
        y: u * windowH * 0.34,
        scale: lerp(1.0, 0.92, Math.abs(u)),
        rotY: 0,
        rotZ: 0,
        opacity,
        z: 36 - Math.round(Math.abs(u) * 8),
        clickable: Math.abs(u) < 0.45 && opacity > 0.55,
      };
    }

    // Desktop three-panel museum triptych with staggered vertical rise
    const stagger = (item.slot + 1) * 0.18; // 0, 0.18, 0.36
    const enterStart = TRIPTYCH_ENTER + stagger;
    const enterEnd = TRIPTYCH_HOLD_START + stagger * 0.5;
    const targetX = item.slot * (triptychFrameW + triptychGap);
    const targetY = item.slot === 0 ? -14 : 6;

    if (z < enterStart) {
      return { visible: false, x: targetX, y: windowH * 0.4, scale: 0.9, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
    }
    if (z < enterEnd) {
      const u = smoothstep((z - enterStart) / (enterEnd - enterStart));
      return {
        visible: true,
        x: targetX,
        y: lerp(windowH * 0.44, targetY, u),
        scale: lerp(0.90, 1.0, u),
        rotY: 0,
        rotZ: lerp(item.slot * 2.5, 0, u),
        opacity: smoothstep(clamp(u / 0.52, 0, 1)),
        z: item.slot === 0 ? 36 : 34,
        clickable: u > 0.55,
      };
    }
    if (z <= TRIPTYCH_HOLD_END) {
      return {
        visible: true,
        x: targetX,
        y: targetY,
        scale: 1.0,
        rotY: 0,
        rotZ: 0,
        opacity: 1.0,
        z: item.slot === 0 ? 36 : 34,
        clickable: true,
      };
    }
    const v = smoothstep((z - TRIPTYCH_HOLD_END) / (TRIPTYCH_EXIT - TRIPTYCH_HOLD_END));
    const opacity = 1 - Math.pow(v, 1.3);
    return {
      visible: opacity > 0.004,
      x: targetX * lerp(1, 1.08, v),
      y: lerp(targetY, targetY - windowH * 0.36, v),
      scale: lerp(1.0, 0.94, v),
      rotY: 0,
      rotZ: 0,
      opacity,
      z: item.slot === 0 ? 36 : 34,
      clickable: opacity > 0.5,
    };
  }

  /* ---- Movement F: Editorial Diagonal Rise (photos 27..33) ---- */
  function evalDiagonalPose(item, z) {
    const d = item.z - z;
    const minD = isMobile ? -0.82 : -1.05;
    const maxD = isMobile ? 1.05 : 1.45;
    if (d <= minD || d >= maxD) {
      return { visible: false, x: 0, y: 0, scale: 0.85, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
    }
    const side = item.side;
    if (d >= 0) {
      const t = d / maxD; // 0 at center -> 1 at bottom entry
      const s = smoothstep(t);
      const opacity = 1 - smoothstep(clamp((t - 0.64) / 0.36, 0, 1));
      return {
        visible: opacity > 0.004,
        x: side * lerp(isMobile ? 0.0 : 0.04, isMobile ? 0.16 : 0.38, s) * windowW,
        y: lerp(0, isMobile ? 0.46 : 0.52, s) * windowH,
        scale: lerp(1.0, isMobile ? 0.86 : 0.78, s),
        rotY: 0,
        rotZ: side * lerp(0, isMobile ? 2.8 : 4.5, s),
        opacity,
        z: 40 - Math.round(t * 14),
        clickable: t < 0.46 && opacity > 0.55,
      };
    }
    const u = smoothstep(-d / Math.abs(minD)); // 0 at center -> 1 at top exit
    const opacity = 1 - smoothstep(clamp((u - 0.18) / 0.82, 0, 1));
    return {
      visible: opacity > 0.004,
      x: side * lerp(isMobile ? 0.0 : 0.04, isMobile ? -0.18 : -0.38, u) * windowW,
      y: lerp(0, isMobile ? -0.44 : -0.52, u) * windowH,
      scale: lerp(1.0, 0.88, u),
      rotY: 0,
      rotZ: side * lerp(0, isMobile ? -2.2 : -3.8, u),
      opacity,
      z: 28 - Math.round(u * 10),
      clickable: u < 0.35 && opacity > 0.55,
    };
  }

  /* ---- Movement G: Stationary Full-Width Favorite Portrait (photo 36) ---- */
  function evalFeaturePose(z) {
    if (z <= FEATURE_ENTER || z >= FEATURE_EXIT) {
      return { visible: false, x: 0, y: 0, scale: 0.7, rotY: 0, rotZ: 0, opacity: 0, z: 0, clickable: false };
    }
    if (z < FEATURE_HOLD_START) {
      const u = smoothstep((z - FEATURE_ENTER) / (FEATURE_HOLD_START - FEATURE_ENTER));
      return {
        visible: true,
        x: 0,
        y: lerp(featureHoldY + 34, featureHoldY, u),
        scale: lerp(isMobile ? 0.86 : 0.68, 1.0, u),
        rotY: 0,
        rotZ: 0,
        opacity: smoothstep(clamp(u / 0.55, 0, 1)),
        z: 36,
        clickable: u > 0.45,
      };
    }
    if (z <= FEATURE_HOLD_END) {
      return {
        visible: true,
        x: 0,
        y: featureHoldY,
        scale: 1.0,
        rotY: 0,
        rotZ: 0,
        opacity: 1.0,
        z: 36,
        clickable: true,
      };
    }
    const v = smoothstep((z - FEATURE_HOLD_END) / (FEATURE_EXIT - FEATURE_HOLD_END));
    const opacity = 1 - Math.pow(v, 1.35);
    return {
      visible: opacity > 0.004,
      x: 0,
      y: lerp(featureHoldY, featureHoldY - 36, v),
      scale: lerp(1.0, 1.05, v),
      rotY: 0,
      rotZ: 0,
      opacity,
      z: 38,
      clickable: opacity > 0.45,
    };
  }

  function renderCorridor(z, reveal) {
    if (!corridor) return;
    // Show corridor architecture strongly during corridor walls, soften during lateral/stack/spread/triptych/feature
    const inNonCorridor =
      (z > FILMSTRIP_START && z < STACK_EXIT_END) ||
      (z > SPREAD_ENTER && z < SPREAD_EXIT) ||
      (z > TRIPTYCH_ENTER && z < 36.10) ||
      (z > FEATURE_ENTER && z < FEATURE_EXIT);
    let modeFactor = inNonCorridor ? 0.24 : 1.0;
    const destOut = 1 - smoothstep(clamp((z - 45.4) / 1.1, 0, 1));
    const opacity = reveal * modeFactor * destOut;

    corridor.style.opacity = opacity.toFixed(3);
    if (isMobile || opacity <= 0.004) return;

    const count = corridorRibs.length;
    for (let i = 0; i < count; i++) {
      const u = (((z * 0.28 + i / count) % 1) + 1) % 1;
      const scale = 0.17 * Math.pow(1.06 / 0.17, u);
      const fadeIn = smoothstep(u / 0.22);
      const fadeOut = 1 - smoothstep((u - 0.82) / 0.18);
      corridorRibs[i].style.transform = `scale(${scale.toFixed(4)})`;
      corridorRibs[i].style.opacity = (fadeIn * fadeOut * 0.54).toFixed(3);
    }
  }

  function evalChapterClearance(z) {
    // Returns 0..1 visibility multiplier for wall photos so chapter titles stand 100% unobstructed
    let mask = 1;
    for (const ch of CHAPTERS) {
      if (z > ch.start && z < ch.end) {
        const dist = Math.abs(z - ch.peak);
        const half = (ch.end - ch.start) / 2;
        const clearing = 1 - smoothstep(clamp((dist - 0.26) / Math.max(0.18, half - 0.26), 0, 1));
        mask *= (1 - clearing);
      }
    }
    return mask;
  }

  function renderChapters(z) {
    if (!chapterCard) return;
    let active = null;
    let bestOp = 0;
    let scale = 1;
    let yOff = 0;

    for (const ch of CHAPTERS) {
      if (z <= ch.start || z >= ch.end) continue;
      let op = 0;
      let sc = 1;
      let yo = 0;
      if (z <= ch.peak) {
        const u = (z - ch.start) / (ch.peak - ch.start);
        const s = smoothstep(u);
        op = smoothstep(clamp(u / 0.52, 0, 1));
        sc = lerp(0.84, 1.0, s);
        yo = lerp(22, 0, s);
      } else {
        const v = smoothstep((z - ch.peak) / (ch.end - ch.peak));
        op = 1 - Math.pow(v, 1.3);
        sc = lerp(1.0, 1.14, v);
        yo = lerp(0, -18, v);
      }
      if (op > bestOp) {
        bestOp = op;
        active = ch;
        scale = sc;
        yOff = yo;
      }
    }

    if (active && bestOp > 0.005) {
      if (lastChapterKey !== active.id) {
        lastChapterKey = active.id;
        chapterKicker.textContent = active.kicker;
        chapterTitle.textContent = active.title;
        if (chapterSub) chapterSub.textContent = active.sub;
      }
      chapterCard.style.visibility = 'visible';
      chapterCard.style.opacity = bestOp.toFixed(3);
      chapterCard.style.transform = `translate3d(-50%, calc(-50% + ${yOff.toFixed(1)}px), 0) scale(${scale.toFixed(4)})`;
    } else {
      chapterCard.style.visibility = 'hidden';
      chapterCard.style.opacity = '0';
    }
  }

  function renderMovementBackdrops(z) {
    if (railBackdrop) {
      const op = smoothstep(clamp((z - FILMSTRIP_START) / 0.45, 0, 1)) *
        (1 - smoothstep(clamp((z - (FILMSTRIP_END - 0.45)) / 0.45, 0, 1)));
      railBackdrop.style.visibility = op > 0.004 ? 'visible' : 'hidden';
      railBackdrop.style.opacity = op.toFixed(3);
    }

    if (stackBackdrop) {
      const op = smoothstep(clamp((z - STACK_START) / 0.45, 0, 1)) *
        (1 - smoothstep(clamp((z - STACK_EXIT_START) / (STACK_EXIT_END - STACK_EXIT_START), 0, 1)));
      stackBackdrop.style.visibility = op > 0.004 ? 'visible' : 'hidden';
      stackBackdrop.style.opacity = op.toFixed(3);
    }

    if (spreadBackdrop && spreadSheet) {
      if (z <= SPREAD_ENTER + 0.1 || z >= SPREAD_EXIT - 0.1) {
        spreadBackdrop.style.visibility = 'hidden';
        spreadBackdrop.style.opacity = '0';
      } else {
        let op = 1;
        let sc = 1;
        if (z < SPREAD_HOLD_START) {
          const u = smoothstep((z - (SPREAD_ENTER + 0.1)) / (SPREAD_HOLD_START - (SPREAD_ENTER + 0.1)));
          op = u;
          sc = lerp(0.92, 1.0, u);
        } else if (z > SPREAD_HOLD_END) {
          const v = smoothstep((z - SPREAD_HOLD_END) / ((SPREAD_EXIT - 0.1) - SPREAD_HOLD_END));
          op = 1 - v;
          sc = lerp(1.0, 1.04, v);
        }
        spreadBackdrop.style.visibility = op > 0.004 ? 'visible' : 'hidden';
        spreadBackdrop.style.opacity = op.toFixed(3);
        spreadBackdrop.style.transform = `scale(${sc.toFixed(4)})`;
      }
    }

    if (triptychBackdrop) {
      const op = smoothstep(clamp((z - (TRIPTYCH_ENTER + 0.2)) / 0.55, 0, 1)) *
        (1 - smoothstep(clamp((z - TRIPTYCH_HOLD_END) / (TRIPTYCH_EXIT - TRIPTYCH_HOLD_END), 0, 1)));
      triptychBackdrop.style.visibility = op > 0.004 ? 'visible' : 'hidden';
      triptychBackdrop.style.opacity = op.toFixed(3);
    }
  }

  function renderFeatureCaption(z) {
    if (!featureCaptionCard) return;
    if (z <= FEATURE_HOLD_START - 0.05 || z >= FEATURE_EXIT - 0.05) {
      featureCaptionCard.style.visibility = 'hidden';
      featureCaptionCard.style.opacity = '0';
      return;
    }
    const holdProgress = clamp((z - FEATURE_HOLD_START) / (FEATURE_HOLD_END - FEATURE_HOLD_START), 0, 1);
    const enterOp = smoothstep(clamp(holdProgress / 0.34, 0, 1));
    const exitV = z > FEATURE_HOLD_END
      ? smoothstep((z - FEATURE_HOLD_END) / ((FEATURE_EXIT - 0.05) - FEATURE_HOLD_END))
      : 0;
    const opacity = enterOp * (1 - exitV);
    const travelY = lerp(52, -10, smoothstep(holdProgress)) - exitV * 22;

    featureCaptionCard.style.visibility = opacity > 0.004 ? 'visible' : 'hidden';
    featureCaptionCard.style.opacity = opacity.toFixed(3);
    featureCaptionCard.style.transform = `translate3d(-50%, ${travelY.toFixed(1)}px, 0)`;
  }

  function renderDestinationAndCountdown(z) {
    if (destinationCard) {
      if (z <= DEST_START || z >= DEST_END) {
        destinationCard.style.visibility = 'hidden';
        destinationCard.style.opacity = '0';
      } else if (z <= DEST_PEAK) {
        const u = (z - DEST_START) / (DEST_PEAK - DEST_START);
        const s = smoothstep(u);
        const opacity = smoothstep(clamp(u / 0.48, 0, 1));
        const scale = lerp(0.48, 1.02, s);
        const y = lerp(16, 0, s);
        destinationCard.style.visibility = opacity > 0.004 ? 'visible' : 'hidden';
        destinationCard.style.opacity = opacity.toFixed(3);
        destinationCard.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(4)})`;
      } else {
        const v = smoothstep((z - DEST_PEAK) / (DEST_END - DEST_PEAK));
        const opacity = 1 - Math.pow(v, 1.2);
        const scale = lerp(1.02, 1.38, v);
        const y = lerp(0, -16, v);
        destinationCard.style.visibility = opacity > 0.004 ? 'visible' : 'hidden';
        destinationCard.style.opacity = opacity.toFixed(3);
        destinationCard.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(4)})`;
      }
    }

    if (countdownPanel) {
      if (z <= CD_REVEAL_START) {
        countdownPanel.style.visibility = 'hidden';
        countdownPanel.style.opacity = '0';
        countdownPanel.style.pointerEvents = 'none';
      } else {
        const u = smoothstep(clamp((z - CD_REVEAL_START) / (CD_REVEAL_END - CD_REVEAL_START), 0, 1));
        const y = lerp(26, 0, u);
        const scale = lerp(0.96, 1.0, u);
        countdownPanel.style.visibility = 'visible';
        countdownPanel.style.opacity = u.toFixed(3);
        countdownPanel.style.pointerEvents = u > 0.5 ? 'auto' : 'none';
        countdownPanel.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      }
    }
  }

  function renderFolio(z) {
    if (!folio || !folioProgress || folioDigits.length < 2) return;
    const folioOut = 1 - smoothstep(clamp((z - 45.95) / 0.75, 0, 1));
    folio.style.opacity = folioOut.toFixed(3);

    let activeIdx = 0;
    let frac = 0;
    for (let i = 0; i < photoTrack.length; i++) {
      if (z >= photoTrack[i].z) activeIdx = i;
      else break;
    }
    const nextIdx = Math.min(photos.length - 1, activeIdx + 1);
    if (nextIdx > activeIdx) {
      const span = Math.max(0.01, photoTrack[nextIdx].z - photoTrack[activeIdx].z);
      const local = clamp((z - photoTrack[activeIdx].z) / span, 0, 1);
      frac = smoothstep(clamp((local - 0.55) / 0.45, 0, 1));
    }

    folioDigits[0].textContent = pad2(activeIdx + 1);
    folioDigits[1].textContent = pad2(nextIdx + 1);
    const shift = `translate3d(0, ${(-100 * frac).toFixed(2)}%, 0)`;
    folioDigits[0].style.transform = shift;
    folioDigits[1].style.transform = shift;

    const progress = clamp((activeIdx + 1 + frac) / photos.length, 1 / photos.length, 1);
    folioProgress.style.transform = `scaleX(${progress.toFixed(4)})`;

    if (folioChapter) {
      let label = 'First Year Gallery';
      if (z < 0.9) label = 'Opening Portrait';
      else if (z >= FILMSTRIP_START + 0.25 && z <= FILMSTRIP_END - 0.25) label = 'Studio Contact Strip';
      else if (z >= STACK_START + 0.25 && z <= STACK_EXIT_END - 0.25) label = 'Keepsake Prints';
      else if (z >= SPREAD_ENTER + 0.25 && z <= SPREAD_EXIT - 0.25) label = 'Family Album Spread';
      else if (z >= TRIPTYCH_ENTER + 0.25 && z <= TRIPTYCH_EXIT - 0.25) label = 'Standing Triptych';
      else if (z >= FEATURE_ENTER + 0.35 && z <= FEATURE_EXIT - 0.25) label = 'Favorite Portrait';
      else if (z >= DEST_START + 0.2) label = 'Save the Date';
      else if (z >= CHAPTERS[2].start) label = CHAPTERS[2].folio;
      else if (z >= CHAPTERS[1].start) label = CHAPTERS[1].folio;
      else label = CHAPTERS[0].folio;
      if (folioChapter.textContent !== label) folioChapter.textContent = label;
    }
  }

  function renderGallery() {
    if (!animated || !passage) return;
    const rawScroll = Math.max(0, -passage.getBoundingClientRect().top);
    const z = clamp(rawScroll / pxPerZ, 0, TOTAL_Z);
    lastCameraZ = z;

    // 1. Opening Hero Copy & Continuous First Camera Move (photo 0 grows slightly & drifts to left wall)
    const copyFade = smoothstep(clamp(z / 0.68, 0, 1));
    const copyX = isMobile ? 0 : -46 * copyFade;
    const copyY = (isMobile ? -28 : -12) * copyFade;
    coverCopy.style.transform = `translate3d(${copyX.toFixed(1)}px, ${copyY.toFixed(1)}px, 0)`;
    coverCopy.style.opacity = (1 - copyFade).toFixed(3);
    coverCopy.style.visibility = copyFade < 0.995 ? 'visible' : 'hidden';
    coverCopy.style.pointerEvents = copyFade < 0.45 ? 'auto' : 'none';
    coverCopy.inert = copyFade >= 0.45;

    const corridorReveal = smoothstep(clamp((z - 0.08) / 0.65, 0, 1));
    const ornamentFade = smoothstep(clamp(z / 0.50, 0, 1));
    const chapterClearance = evalChapterClearance(z);
    renderSky(rawScroll, z);
    renderCorridor(z, corridorReveal);

    if (z < 1.38) {
      if (coverPrint.parentNode !== frames) frames.prepend(coverPrint);
      coverTape.style.opacity = (0.88 * (1 - ornamentFade)).toFixed(3);
      coverSeal.style.opacity = (1 - ornamentFade).toFixed(3);
      coverSeal.style.transform = `rotate(7deg) scale(${(1 - 0.08 * ornamentFade).toFixed(3)})`;

      if (z <= 0.80) {
        const p = smoothstep(z / 0.80);
        const wallX = isMobile ? -0.18 * windowW : -0.27 * windowW;
        const wallY = isMobile ? -0.02 * windowH : 0;
        const targetScale = isMobile ? 1.06 : 1.10;
        const targetRotY = isMobile ? 8 : 22;
        applyPose(
          coverPrint,
          lerp(coverDx, wallX, p),
          lerp(coverDy, wallY, p),
          lerp(1.0, targetScale, p),
          lerp(0, targetRotY, p),
          lerp(2.2, 0, p),
          1.0,
          38,
          true
        );
      } else {
        const q = smoothstep((z - 0.80) / 0.55);
        const startX = isMobile ? -0.18 * windowW : -0.27 * windowW;
        const exitX = isMobile ? -0.58 * windowW : -0.74 * windowW;
        const startScale = isMobile ? 1.06 : 1.10;
        const exitScale = isMobile ? 1.12 : 1.24;
        const startRotY = isMobile ? 8 : 22;
        const exitRotY = isMobile ? 12 : 34;
        const op = q <= 0.45 ? 1 : 1 - smoothstep((q - 0.45) / 0.55);
        applyPose(
          coverPrint,
          lerp(startX, exitX, q),
          isMobile ? -0.02 * windowH : 0,
          lerp(startScale, exitScale, q),
          lerp(startRotY, exitRotY, q),
          0,
          op,
          40,
          op > 0.45
        );
      }
    } else if (coverPrint.parentNode === frames) {
      coverPrint.remove();
    }

    // 2. Unobstructed Chapter Clearings, Movement Backdrops, Traveling Caption, Destination & Countdown
    renderChapters(z);
    renderMovementBackdrops(z);
    renderFeatureCaption(z);
    renderDestinationAndCountdown(z);

    // 3. Determine active photo items & virtualize mounted DOM slides
    const visibleItems = [];
    const lookBehind = isMobile ? 0.82 : 1.1;
    const lookAhead = isMobile ? 1.65 : 3.20;

    const spreadUpcomingMask = z < SPREAD_HOLD_START
      ? 1 - smoothstep(clamp((z - (SPREAD_ENTER + 0.15)) / (SPREAD_HOLD_START - (SPREAD_ENTER + 0.15)), 0, 1))
      : smoothstep(clamp((z - SPREAD_HOLD_END) / (SPREAD_EXIT - SPREAD_HOLD_END), 0, 1));
    const featureUpcomingMask = z < FEATURE_HOLD_START
      ? 1 - smoothstep(clamp((z - (FEATURE_ENTER + 0.15)) / (FEATURE_HOLD_START - (FEATURE_ENTER + 0.15)), 0, 1))
      : smoothstep(clamp((z - FEATURE_HOLD_END) / (FEATURE_EXIT - FEATURE_HOLD_END), 0, 1));

    for (let i = 1; i < photoTrack.length; i++) {
      const item = photoTrack[i];
      if (item.type === 'filmstrip') {
        if (z > FILMSTRIP_START && z < FILMSTRIP_END && Math.abs(item.z - z) < (isMobile ? 1.3 : 1.8)) {
          visibleItems.push(item);
        }
      } else if (item.type === 'stack') {
        if (z > item.z - 0.75 && z < STACK_EXIT_END) visibleItems.push(item);
      } else if (item.type === 'spread-left' || item.type === 'spread-right') {
        if (z > SPREAD_ENTER && z < SPREAD_EXIT) visibleItems.push(item);
      } else if (item.type === 'triptych') {
        if (z > TRIPTYCH_ENTER && z < TRIPTYCH_EXIT) visibleItems.push(item);
      } else if (item.type === 'diagonal') {
        const d = item.z - z;
        if (d > -1.1 && d < 1.5) visibleItems.push(item);
      } else if (item.type === 'feature') {
        if (z > FEATURE_ENTER && z < FEATURE_EXIT) visibleItems.push(item);
      } else {
        const d = item.z - z;
        if (d > -lookBehind && d < lookAhead) visibleItems.push(item);
      }
    }

    const visibleSet = new Set(visibleItems.map(it => it.index));
    for (const [idx, el] of mounted) {
      if (!visibleSet.has(idx)) {
        el.remove();
        mounted.delete(idx);
      }
    }

    let highestMounted = 0;
    for (const item of visibleItems) {
      if (item.index > highestMounted) highestMounted = item.index;
      let slide = mounted.get(item.index);
      if (!slide) {
        slide = createSlide(item);
        frames.append(slide);
        mounted.set(item.index, slide);
      }

      let pose;
      if (item.type === 'filmstrip') {
        pose = evalFilmstripPose(item, z);
      } else if (item.type === 'stack') {
        pose = evalStackPose(item, z);
      } else if (item.type === 'spread-left' || item.type === 'spread-right') {
        pose = evalSpreadPose(z, item.side);
      } else if (item.type === 'triptych') {
        pose = evalTriptychPose(item, z);
      } else if (item.type === 'diagonal') {
        pose = evalDiagonalPose(item, z);
      } else if (item.type === 'feature') {
        pose = evalFeaturePose(z);
      } else {
        const d = item.z - z;
        let wallMask = corridorReveal * chapterClearance;
        if (item.index >= 20 && z < SPREAD_EXIT) wallMask *= spreadUpcomingMask;
        if (item.index >= 37 && z < FEATURE_EXIT) wallMask *= featureUpcomingMask;
        // Let photo 1 peek behind the opening portrait before Chapter I clears the hall
        if (item.index === 1 && z < CHAPTERS[0].start) wallMask = corridorReveal;
        pose = evalWallPose(d, item.side, wallMask);
      }

      if (pose.visible) {
        applyPose(slide, pose.x, pose.y, pose.scale, pose.rotY, pose.rotZ, pose.opacity, pose.z, pose.clickable);
      } else {
        slide.style.visibility = 'hidden';
        slide.style.opacity = '0';
        slide.style.pointerEvents = 'none';
      }
    }

    preloadPhoto(highestMounted + 1);
    preloadPhoto(highestMounted + 2);
    preloadPhoto(highestMounted + 3);
    renderFolio(z);
  }

  /* ------------------------------------------------------------------------
   * 6. Static Reduced-Motion / Fallback Album Builder
   * ------------------------------------------------------------------------ */
  function createStaticCard(index) {
    const photo = photos[index];
    const fig = document.createElement('figure');
    fig.className = 'static-wall-item';
    if (photo.portrait) fig.classList.add('is-portrait');
    else if (photo.fit === 'contain') fig.classList.add('is-contain');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'photo-trigger';
    btn.dataset.photoIndex = String(index);
    btn.setAttribute('aria-label', `Inspect photograph ${pad2(index + 1)} of ${pad2(photos.length)}: ${photo.alt}`);
    btn.append(makePhotoImage(index, true));

    const meta = document.createElement('figcaption');
    meta.className = 'static-item-meta';
    meta.innerHTML = `<span class="static-item-num">${pad2(index + 1)} / ${pad2(photos.length)}</span><span>Expand photo</span>`;

    fig.append(btn, meta);
    return fig;
  }

  function buildStaticAlbum() {
    if (!staticAlbum || !photos.length) return;
    staticAlbum.replaceChildren();
    const frag = document.createDocumentFragment();

    // Chapter I (photos 1..16)
    const ch1 = document.createElement('section');
    ch1.className = 'static-chapter';
    ch1.innerHTML = `
      <div class="wrap">
        <header class="static-chapter-head">
          <p class="eyebrow eyebrow-center"><span class="small-rule" aria-hidden="true"></span> ${CHAPTERS[0].kicker}</p>
          <h2>${CHAPTERS[0].title}</h2>
          <p class="section-sub">${CHAPTERS[0].sub}</p>
        </header>
        <div class="static-wall-grid"></div>
      </div>`;
    const grid1 = ch1.querySelector('.static-wall-grid');
    for (let i = 1; i <= 16; i++) grid1.append(createStaticCard(i));
    frag.append(ch1);

    // Chapter II (photo 17, spread 18 & 19, 20..23, triptych 24..26, 27..33)
    const ch2 = document.createElement('section');
    ch2.className = 'static-chapter';
    const wrap2 = document.createElement('div');
    wrap2.className = 'wrap';
    wrap2.innerHTML = `
      <header class="static-chapter-head">
        <p class="eyebrow eyebrow-center"><span class="small-rule" aria-hidden="true"></span> ${CHAPTERS[1].kicker}</p>
        <h2>${CHAPTERS[1].title}</h2>
        <p class="section-sub">${CHAPTERS[1].sub}</p>
      </header>`;

    const leadGrid2 = document.createElement('div');
    leadGrid2.className = 'static-wall-grid';
    leadGrid2.append(createStaticCard(17));
    wrap2.append(leadGrid2);

    const spreadWrap = document.createElement('div');
    spreadWrap.className = 'static-spread-wrap';
    spreadWrap.innerHTML = `
      <p class="eyebrow eyebrow-center static-spread-label"><span class="small-rule" aria-hidden="true"></span> Family Album Spread</p>
      <div class="static-spread-book">
        <figure class="static-spread-page" data-slot="left"></figure>
        <div class="static-spread-spine" aria-hidden="true"></div>
        <figure class="static-spread-page" data-slot="right"></figure>
      </div>`;
    [SPREAD_LEFT_IDX, SPREAD_RIGHT_IDX].forEach((idx, pos) => {
      const slot = spreadWrap.querySelector(pos === 0 ? '[data-slot="left"]' : '[data-slot="right"]');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'photo-trigger';
      btn.dataset.photoIndex = String(idx);
      btn.setAttribute('aria-label', `Inspect photograph ${pad2(idx + 1)} of ${pad2(photos.length)}: ${photos[idx].alt}`);
      btn.append(makePhotoImage(idx, true));
      slot.append(btn);
    });
    wrap2.append(spreadWrap);

    const grid2a = document.createElement('div');
    grid2a.className = 'static-wall-grid';
    for (let i = 20; i <= 23; i++) grid2a.append(createStaticCard(i));
    wrap2.append(grid2a);

    const tripGrid = document.createElement('div');
    tripGrid.className = 'static-triptych-grid';
    for (const idx of TRIPTYCH_INDICES) tripGrid.append(createStaticCard(idx));
    wrap2.append(tripGrid);

    const grid2b = document.createElement('div');
    grid2b.className = 'static-wall-grid';
    for (let i = 27; i <= 33; i++) grid2b.append(createStaticCard(i));
    wrap2.append(grid2b);
    ch2.append(wrap2);
    frag.append(ch2);

    // Chapter III (34..35, full-width favorite 36 + caption, 37..38)
    const ch3 = document.createElement('section');
    ch3.className = 'static-chapter';
    const wrap3 = document.createElement('div');
    wrap3.className = 'wrap';
    wrap3.innerHTML = `
      <header class="static-chapter-head">
        <p class="eyebrow eyebrow-center"><span class="small-rule" aria-hidden="true"></span> ${CHAPTERS[2].kicker}</p>
        <h2>${CHAPTERS[2].title}</h2>
        <p class="section-sub">${CHAPTERS[2].sub}</p>
      </header>`;

    const grid3a = document.createElement('div');
    grid3a.className = 'static-wall-grid';
    grid3a.append(createStaticCard(34), createStaticCard(35));
    wrap3.append(grid3a);

    const featureFig = document.createElement('figure');
    featureFig.className = 'static-feature';
    const fBtn = document.createElement('button');
    fBtn.type = 'button';
    fBtn.className = 'photo-trigger';
    fBtn.dataset.photoIndex = String(FEATURE_IDX);
    fBtn.setAttribute('aria-label', `Inspect photograph ${pad2(FEATURE_IDX + 1)} of ${pad2(photos.length)}: ${photos[FEATURE_IDX].alt}`);
    fBtn.append(makePhotoImage(FEATURE_IDX, true));
    const fCap = document.createElement('figcaption');
    fCap.textContent = FEATURE_CAPTION;
    featureFig.append(fBtn, fCap);
    wrap3.append(featureFig);

    const grid3b = document.createElement('div');
    grid3b.className = 'static-wall-grid';
    grid3b.append(createStaticCard(37), createStaticCard(38));
    wrap3.append(grid3b);
    ch3.append(wrap3);
    frag.append(ch3);

    const dest = document.createElement('div');
    dest.className = 'static-destination';
    dest.innerHTML = `
      <div class="wrap">
        <p class="eyebrow eyebrow-center"><span class="small-rule" aria-hidden="true"></span> Saturday, December 19, 2026</p>
        <h2>Come celebrate <em>with us</em></h2>
      </div>`;
    frag.append(dest);

    staticAlbum.append(frag);
  }

  /* ------------------------------------------------------------------------
   * 7. Choreographed Event Timeline & Reply Card Final Portrait Settle
   * ------------------------------------------------------------------------ */
  function positionTimelineTrack() {
    if (!timeline || !timelineTrack || !stopDot0 || !stopDot1) return;
    const tlRect = timeline.getBoundingClientRect();
    const first = stopDot0.getBoundingClientRect();
    const last = stopDot1.getBoundingClientRect();
    const top = (first.top + first.height / 2) - tlRect.top;
    const bottom = (last.top + last.height / 2) - tlRect.top;
    timelineTrack.style.top = `${Math.round(top)}px`;
    timelineTrack.style.height = `${Math.max(0, Math.round(bottom - top))}px`;
  }

  function renderTimelineAndReply() {
    if (timeline && timelineFill) {
      if (reducedMotion.matches) {
        timelineFill.style.transform = 'scaleY(1)';
        stopDot1?.classList.add('is-reached');
      } else {
        const rect = timelineTrack ? timelineTrack.getBoundingClientRect() : timeline.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const startY = vh * 0.72;
        const span = Math.max(120, rect.height);
        const progress = clamp((startY - rect.top) / span, 0, 1);
        timelineFill.style.transform = `scaleY(${progress.toFixed(4)})`;
        stopDot1?.classList.toggle('is-reached', progress >= 0.88);
      }
    }

    if (replyCard && replyPortrait) {
      if (reducedMotion.matches) {
        replyPortrait.style.transform = 'rotate(-1.5deg)';
        replyPortrait.style.opacity = '1';
      } else {
        const rect = replyCard.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const p = smoothstep(clamp((vh * 0.92 - rect.top) / Math.max(180, vh * 0.42), 0, 1));
        const dx = lerp(-24, 0, p);
        const dy = lerp(14, 0, p);
        const rot = lerp(-4.2, -1.5, p);
        replyPortrait.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        replyPortrait.style.opacity = lerp(0.55, 1, p).toFixed(3);
      }
    }
  }

  /* ------------------------------------------------------------------------
   * 8. Layout Measurement & Unified Render Scheduler
   * ------------------------------------------------------------------------ */
  function measure() {
    positionTimelineTrack();
    if (!animated || !stage || !stageWindow) {
      if (!animated) {
        isMobile = (window.innerWidth || 1280) < 820;
        sizeSkyBackdrop(true);
      }
      return;
    }

    stageW = stage.offsetWidth;
    stageH = stage.offsetHeight;
    isMobile = stageW < 820 || stageW / Math.max(1, stageH) < 0.88;
    passage.classList.toggle('is-mobile', isMobile);

    windowW = stageWindow.offsetWidth || stageW;
    windowH = stageWindow.offsetHeight || stageH;
    sizeSkyBackdrop(false);

    // Measure opening portrait inside its exact opening cover slot
    coverSlot.style.height = '';
    const slotW = coverSlot.offsetWidth;
    const wasInSlot = coverPrint.parentNode !== frames;
    if (wasInSlot) {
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

    // Facing-page spread dimensions
    const mat = isMobile ? 16 : Math.round(clamp(windowW * 0.016, 16, 28));
    spreadGap = isMobile ? 12 : Math.round(clamp(windowW * 0.032, 24, 46));
    const maxPairW = Math.min(isMobile ? windowW * 0.90 : windowW * 0.82, 960);
    const maxSingleW = (maxPairW - spreadGap) / 2;
    const spreadAspect = isMobile ? 1.16 : 3 / 2;
    const maxSingleH = isMobile ? windowH * 0.36 : windowH * 0.50;

    let innerW = Math.max(100, maxSingleW - mat);
    let innerH = innerW / spreadAspect;
    if (innerH > maxSingleH - mat) {
      innerH = Math.max(84, maxSingleH - mat);
      innerW = innerH * spreadAspect;
    }
    spreadFrameW = Math.round(innerW + mat);
    spreadFrameH = Math.round(innerH + mat);

    if (spreadSheet) {
      const padX = isMobile ? 16 : Math.round(clamp(windowW * 0.032, 28, 52));
      const padTop = isMobile ? 18 : 28;
      const padBottom = isMobile ? 44 : 52;
      spreadSheet.style.width = `${spreadFrameW * 2 + spreadGap + padX * 2}px`;
      spreadSheet.style.height = `${spreadFrameH + padTop + padBottom}px`;
    }

    // Standing Portrait Triptych dimensions (2:3 vertical portraits)
    triptychGap = isMobile ? 0 : Math.round(clamp(windowW * 0.022, 18, 34));
    const maxTripW = isMobile
      ? windowW * 0.72
      : (Math.min(windowW * 0.86, 1020) - triptychGap * 2) / 3;
    const maxTripH = isMobile ? windowH * 0.68 : windowH * 0.68;
    let tInnerW = Math.max(130, maxTripW - mat);
    let tInnerH = tInnerW * 1.5;
    if (tInnerH > maxTripH - mat) {
      tInnerH = Math.max(180, maxTripH - mat);
      tInnerW = tInnerH / 1.5;
    }
    triptychFrameW = Math.round(tInnerW + mat);
    triptychFrameH = Math.round(tInnerH + mat);

    featureHoldY = Math.round(-windowH * (isMobile ? 0.095 : 0.068));

    pxPerZ = isMobile
      ? Math.round(clamp(stageH * 0.29, 195, 255))
      : Math.round(clamp(stageH * 0.34, 240, 310));

    passage.style.height = `${Math.round(stageH + TOTAL_Z * pxPerZ)}px`;
    if (galleryWalkAnchor) {
      galleryWalkAnchor.style.top = `${Math.round(pxPerZ * 1.85)}px`;
    }

    for (const [idx, slide] of mounted) {
      sizeSlide(slide, photoTrack[idx]);
    }

    renderAll();
  }

  function renderAll() {
    rafQueued = false;
    if (animated) renderGallery();
    renderTimelineAndReply();
  }

  function scheduleRender() {
    if (!rafQueued) {
      rafQueued = true;
      requestAnimationFrame(renderAll);
    }
  }

  function shouldEnableScrub() {
    return !reducedMotion.matches && photos.length > 1 && window.innerHeight >= 460;
  }

  function setupLayout() {
    const nextAnimated = shouldEnableScrub();
    animated = nextAnimated;
    passage.classList.toggle('is-scrub', animated);

    if (animated) {
      staticAlbum.hidden = true;
      staticAlbum.replaceChildren();
      measure();
    } else {
      passage.classList.remove('is-mobile');
      passage.style.height = '';
      mounted.clear();
      frames.replaceChildren();
      coverSlot.style.height = '';
      coverPrint.style.cssText = '';
      coverTape.style.opacity = '';
      coverSeal.style.cssText = '';
      if (coverPrint.parentNode !== coverSlot) coverSlot.append(coverPrint);
      coverCopy.style.cssText = '';
      coverCopy.inert = false;
      countdownPanel.style.cssText = '';
      corridor.style.opacity = '';
      chapterCard.style.cssText = '';
      if (railBackdrop) railBackdrop.style.cssText = '';
      if (stackBackdrop) stackBackdrop.style.cssText = '';
      spreadBackdrop.style.cssText = '';
      if (triptychBackdrop) triptychBackdrop.style.cssText = '';
      featureCaptionCard.style.cssText = '';
      destinationCard.style.cssText = '';
      folio.style.opacity = '';

      staticAlbum.hidden = false;
      buildStaticAlbum();
      isMobile = (window.innerWidth || 1280) < 820;
      if (skyPaperTrack) skyPaperTrack.style.transform = '';
      sizeSkyBackdrop(true);
      positionTimelineTrack();
      renderTimelineAndReply();
    }
  }

  /* ------------------------------------------------------------------------
   * 9. Direct Anchor Shortcuts
   * ------------------------------------------------------------------------ */
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 66;

    if (hash === '#gallery-walk' && animated) {
      const walkY = Math.round(pxPerZ * CHAPTERS[0].peak);
      window.scrollTo({ top: walkY, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      return;
    }

    const top = hash === '#top'
      ? 0
      : Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - navH - 12));

    window.scrollTo({ top, behavior: 'auto' });
    if (history.replaceState) {
      history.replaceState(null, '', hash);
    }
    renderAll();
    if (target.hasAttribute('tabindex')) {
      target.focus({ preventScroll: true });
    }
  });

  window.addEventListener('scroll', scheduleRender, { passive: true });
  window.addEventListener('resize', () => {
    const nextAnimated = shouldEnableScrub();
    if (nextAnimated !== animated) setupLayout();
    else measure();
  }, { passive: true });
  window.addEventListener('load', () => {
    positionTimelineTrack();
    renderAll();
  }, { passive: true });
  reducedMotion.addEventListener('change', setupLayout);

  setupLayout();

  if (location.hash && location.hash !== '#top') {
    const initialTarget = document.querySelector(location.hash);
    if (initialTarget) {
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 66;
      const top = Math.max(0, Math.round(initialTarget.getBoundingClientRect().top + window.scrollY - navH - 12));
      window.scrollTo({ top, behavior: 'auto' });
      renderAll();
    }
  }

  /* ------------------------------------------------------------------------
   * 10. Read-Only Inspection & Verification Hook
   * ------------------------------------------------------------------------ */
  window.brentGallery = {
    getState() {
      const nearCloud = skyActorItems.find(item => item.spec.id === 'near-1');
      return {
        animated,
        isMobile,
        cameraZ: Number(lastCameraZ.toFixed(3)),
        totalZ: TOTAL_Z,
        pxPerZ,
        mountedCount: mounted.size,
        lightboxOpen,
        lightboxIndex,
        scrollY: window.scrollY,
        skyScrollPx: Number(lastSkyScroll.toFixed(1)),
        skyPaperOffsetPx: Number(lastPaperOffset.toFixed(1)),
        skyActorCount: skyActorItems.length,
        nearCloudY: nearCloud ? Number(nearCloud.lastY.toFixed(1)) : null,
      };
    },
    getMarkers() {
      return {
        openingMid: 0.65,
        chapter1: CHAPTERS[0].peak,
        corridorA: 4.55,
        filmstripMid: 10.40,
        stackMid: 15.80,
        chapter2: CHAPTERS[1].peak,
        spreadHold: (SPREAD_HOLD_START + SPREAD_HOLD_END) / 2,
        triptychHold: (TRIPTYCH_HOLD_START + TRIPTYCH_HOLD_END) / 2,
        diagonalMid: 32.85,
        chapter3: CHAPTERS[2].peak,
        featureHoldStart: FEATURE_HOLD_START,
        featureHoldMid: (FEATURE_HOLD_START + FEATURE_HOLD_END) / 2,
        featureHoldEnd: FEATURE_HOLD_END,
        destinationPeak: DEST_PEAK,
        countdownRest: TOTAL_Z,
      };
    },
    scrollToZ(z) {
      if (!animated) return;
      const passageTop = passage.getBoundingClientRect().top + window.scrollY;
      const y = Math.round(passageTop + clamp(z, 0, TOTAL_Z) * pxPerZ);
      window.scrollTo({ top: y, behavior: 'instant' });
      renderAll();
    },
    openLightbox,
    closeLightbox,
  };
})();
