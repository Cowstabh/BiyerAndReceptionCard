import { downloadIcsEvent, getGoogleCalendarUrl } from './calendar.js?v=17';
import { BengaliWeddingAudio } from './audio.js?v=17';
import { decodeInviteToken } from './invite-token.js?v=17';

// Shubho Bibaho target: Monday, 22 February 2027, 7:00 PM IST (+05:30)
const BIYE_TIMESTAMP = new Date('2027-02-22T19:00:00+05:30').getTime();

const PAGE_LABELS = ['গপ্পো', 'পরিচিতি', 'বাংলা', 'English', 'Venue'];

function personalizeGuestGreeting() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('to');
  const invite = decodeInviteToken(token);
  const kickerEl = document.getElementById('envelope-kicker');
  const guestEl = document.getElementById('envelope-guest');
  const noteLeadEl = document.getElementById('personal-note-lead');
  const notePsEl = document.getElementById('personal-note-ps');
  const bnSalutationEl = document.getElementById('bn-salutation');
  const enSalutationEl = document.getElementById('en-salutation');

  if (!invite) return;

  const { name, tone, note } = invite;

  if (kickerEl) kickerEl.hidden = false;

  if (guestEl) {
    guestEl.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = name;
    guestEl.appendChild(strong);
  }

  if (noteLeadEl) {
    const enPrefix =
      tone === 'elder' ? 'Respected ' : tone === 'friend' ? 'Dearest ' : 'Dear ';
    noteLeadEl.innerHTML = '';
    noteLeadEl.append(enPrefix);
    const strong = document.createElement('strong');
    strong.textContent = name;
    noteLeadEl.appendChild(strong);
    noteLeadEl.append(
      ', as we could not visit you in person to hand over this card, we send our heartfelt invitation straight to your home.'
    );
  }

  if (notePsEl && note) {
    notePsEl.textContent = `"${note}"`;
    notePsEl.hidden = false;
  }

  if (bnSalutationEl) {
    const bnGreeting =
      tone === 'elder'
        ? `শ্রদ্ধেয় ${name},`
        : tone === 'friend'
          ? `প্রিয় ${name},`
          : `সাদর আমন্ত্রণ, ${name}`;
    bnSalutationEl.textContent = bnGreeting;
    bnSalutationEl.hidden = false;
  }

  if (enSalutationEl) {
    const enGreeting =
      tone === 'elder'
        ? `Respected ${name},`
        : tone === 'friend'
          ? `Dearest ${name},`
          : `Dear ${name},`;
    enSalutationEl.textContent = enGreeting;
    enSalutationEl.hidden = false;
  }
}

function initCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');
  const noteEl = document.getElementById('cd-status');

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  const update = () => {
    const diff = BIYE_TIMESTAMP - Date.now();
    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      if (noteEl) noteEl.textContent = 'The Shubho Bibaho celebration is here!';
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    daysEl.textContent = String(Math.floor(totalSec / 86400)).padStart(2, '0');
    hoursEl.textContent = String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0');
    minsEl.textContent = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    secsEl.textContent = String(totalSec % 60).padStart(2, '0');
  };

  update();
  setInterval(update, 1000);
}

function initCalendarLinks() {
  const icsBtn = document.getElementById('btn-ics');
  const gcalLink = document.getElementById('btn-gcal');
  if (icsBtn) icsBtn.addEventListener('click', downloadIcsEvent);
  if (gcalLink) gcalLink.href = getGoogleCalendarUrl();
}

function initAtmosphere() {
  const layer = document.getElementById('petal-layer');
  if (!layer) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const colors = ['#f39c12', '#ffd15c', '#c81d25', '#fff4df', '#e67e22'];
  for (let i = 0; i < 9; i += 1) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('width', String(13 + (i % 3) * 3));
    svg.setAttribute('height', String(13 + (i % 3) * 3));
    svg.classList.add('ambient-petal');
    svg.style.left = `${6 + i * 10.5}%`;
    svg.style.setProperty('--dur', `${11 + (i % 4) * 2.4}s`);
    svg.style.setProperty('--delay', `${i * 1.3}s`);
    svg.style.setProperty('--drift-x', `${i % 2 === 0 ? 42 : -38}px`);

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M10 1 C15 5, 17 12, 10 19 C3 12, 5 5, 10 1 Z');
    path.setAttribute('fill', colors[i % colors.length]);
    svg.appendChild(path);
    layer.appendChild(svg);
  }

  // Rising golden Jonaki light motes over deep crimson backdrop
  for (let i = 0; i < 10; i += 1) {
    const spark = document.createElement('span');
    spark.className = 'jonaki-spark';
    spark.style.left = `${6 + i * 9.5}%`;
    spark.style.setProperty('--dur', `${8 + (i % 4) * 2.2}s`);
    spark.style.setProperty('--delay', `${i * 0.9}s`);
    spark.style.setProperty('--drift-x', `${i % 2 === 0 ? 24 : -22}px`);
    layer.appendChild(spark);
  }
}

function triggerBlessingsBurst() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#f39c12', '#ffd15c', '#c81d25', '#ff6b6b', '#fff5e4'];
  for (let i = 0; i < 20; i += 1) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.classList.add('blessing-petal');
    const angle = (Math.PI * 2 * i) / 20;
    const dist = 90 + Math.random() * 140;
    svg.style.setProperty('--bx', `${Math.round(Math.cos(angle) * dist)}px`);
    svg.style.setProperty('--by', `${Math.round(Math.sin(angle) * dist - 90)}px`);
    svg.style.setProperty('--brot', `${Math.round(160 + Math.random() * 240)}deg`);

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M10 1 C15 5, 17 12, 10 19 C3 12, 5 5, 10 1 Z');
    path.setAttribute('fill', colors[i % colors.length]);
    svg.appendChild(path);
    document.body.appendChild(svg);
    setTimeout(() => svg.remove(), 2000);
  }
}

function initBookController(audio) {
  const pages = Array.from(document.querySelectorAll('.book-page'));
  const navDots = Array.from(document.querySelectorAll('.page-nav-dot'));
  const prevBtn = document.getElementById('btn-prev-page');
  const nextBtn = document.getElementById('btn-next-page');
  const nextLabel = document.getElementById('next-page-label');
  const counterEl = document.getElementById('book-page-counter');
  const bookViewport = document.getElementById('book-viewport');

  let currentIdx = 0;
  let isTurning = false;

  const updateControls = () => {
    navDots.forEach((dot, idx) => {
      if (idx === currentIdx) {
        dot.setAttribute('aria-current', 'page');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    if (prevBtn) prevBtn.disabled = currentIdx === 0;
    if (nextBtn && nextLabel) {
      nextLabel.textContent =
        currentIdx >= pages.length - 1 ? 'Start Again ↺' : `${PAGE_LABELS[currentIdx + 1]} →`;
    }
    if (counterEl) {
      counterEl.textContent = `Page ${currentIdx + 1} of ${pages.length}`;
    }
  };

  const goToPage = (targetIdx, explicitDirection = null) => {
    if (isTurning || targetIdx === currentIdx || targetIdx < 0 || targetIdx >= pages.length) {
      return;
    }

    const direction = explicitDirection || (targetIdx > currentIdx ? 'forward' : 'backward');
    const outPage = pages[currentIdx];
    const inPage = pages[targetIdx];

    audio.playPageTurn(direction);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    currentIdx = targetIdx;
    updateControls();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (reduceMotion) {
      outPage.classList.remove('is-active');
      inPage.classList.add('is-active');
      return;
    }

    isTurning = true;
    const outClass = direction === 'forward' ? 'turn-forward-out' : 'turn-backward-out';
    const inClass = direction === 'forward' ? 'turn-forward-in' : 'turn-backward-in';

    outPage.classList.remove('is-active');
    outPage.classList.add('is-animating-out', outClass);
    inPage.classList.add('is-active', 'is-animating-in', inClass);

    setTimeout(() => {
      outPage.classList.remove('is-animating-out', outClass);
      inPage.classList.remove('is-animating-in', inClass);
      isTurning = false;
    }, 580);
  };

  navDots.forEach((dot, idx) => {
    dot.addEventListener('click', () => goToPage(idx));
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentIdx > 0) goToPage(currentIdx - 1, 'backward');
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentIdx < pages.length - 1) {
        goToPage(currentIdx + 1, 'forward');
      } else {
        goToPage(0, 'backward');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    const curtain = document.getElementById('curtain-stage');
    if (curtain && !curtain.classList.contains('is-opened')) return;
    if (e.key === 'ArrowRight') goToPage(currentIdx + 1, 'forward');
    if (e.key === 'ArrowLeft') goToPage(currentIdx - 1, 'backward');
  });

  if (bookViewport) {
    let touchStartX = 0;
    let touchStartY = 0;
    bookViewport.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
      },
      { passive: true }
    );
    bookViewport.addEventListener(
      'touchend',
      (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) goToPage(currentIdx + 1, 'forward');
          if (dx > 0) goToPage(currentIdx - 1, 'backward');
        }
      },
      { passive: true }
    );
  }

  updateControls();
}

function initCurtainAndBlessings(audio) {
  const curtainStage = document.getElementById('curtain-stage');
  const openBtn = document.getElementById('open-invite-btn');
  const medallionBtn = document.getElementById('medallion-trigger');
  const topBar = document.getElementById('top-bar');
  const audioBtn = document.getElementById('audio-toggle');
  const blessingBtn = document.getElementById('btn-blessing');
  const blessingToast = document.getElementById('blessing-toast');

  if (audioBtn) {
    audioBtn.addEventListener('click', () => audio.toggleMusic());
  }

  let hasOpened = false;
  const partCurtains = () => {
    if (hasOpened || !curtainStage) return;
    hasOpened = true;

    audio.playPageTurn('forward');
    audio.playBlessingChime();
    audio.startMusic();
    triggerBlessingsBurst();

    curtainStage.classList.add('is-parting');
    setTimeout(() => {
      curtainStage.classList.add('is-opened');
      curtainStage.setAttribute('aria-hidden', 'true');
      if (topBar) topBar.classList.add('is-visible');
    }, 650);
  };

  if (openBtn) openBtn.addEventListener('click', partCurtains);
  if (medallionBtn) medallionBtn.addEventListener('click', partCurtains);

  // Interactive Shubho Drishti Paan Pata replay on tap
  document.querySelectorAll('.shubho-drishti-stage').forEach((stage) => {
    stage.addEventListener('click', () => {
      stage.classList.toggle('is-peeked');
    });
  });

  if (blessingBtn) {
    blessingBtn.addEventListener('click', () => {
      audio.playBlessingChime();
      triggerBlessingsBurst();
      if (blessingToast) {
        blessingToast.textContent = 'আপনার আশীর্বাদ ও ভালোবাসার জন্য আন্তরিক ধন্যবাদ! 🙏';
        blessingToast.classList.add('is-shown');
      }
    });
  }

  // Interactive sparkle burst when tapping celebratory medallions/motifs
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.sparkle-tap').forEach((el) => {
      el.addEventListener('click', (e) => {
        audio.playBlessingChime();
        const rect = el.getBoundingClientRect();
        const cx = e.clientX || rect.left + rect.width / 2;
        const cy = e.clientY || rect.top + rect.height / 2;
        for (let i = 0; i < 8; i += 1) {
          const spark = document.createElement('span');
          spark.className = 'tap-spark';
          spark.style.left = `${cx}px`;
          spark.style.top = `${cy}px`;
          const angle = (Math.PI * 2 * i) / 8;
          const dist = 28 + Math.random() * 34;
          spark.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
          spark.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist)}px`);
          document.body.appendChild(spark);
          setTimeout(() => spark.remove(), 900);
        }
      });
    });
  }
}

function initAlponaCorners() {
  const template = document.getElementById('icon-lotus-corner');
  if (!template) return;
  document.querySelectorAll('.corner-lotus').forEach((svg) => {
    svg.innerHTML = template.innerHTML;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const audioBtn = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');
  const audio = new BengaliWeddingAudio(audioBtn, audioLabel);

  initAlponaCorners();
  personalizeGuestGreeting();
  initCountdown();
  initCalendarLinks();
  initAtmosphere();
  initBookController(audio);
  initCurtainAndBlessings(audio);
});
