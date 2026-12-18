import { techIcon } from './icons.js';

const LETTER_TRAJECTORIES = [
  { inX: '-34vw', inY: '8vh', inRot: -20, outX: '-36vw', outY: '-12vh', outRot: -24 },
  { inX: '-26vw', inY: '-7vh', inRot: 16, outX: '-24vw', outY: '14vh', outRot: 18 },
  { inX: '-18vw', inY: '9vh', inRot: -14, outX: '-14vw', outY: '-14vh', outRot: -18 },
  { inX: '-10vw', inY: '-9vh', inRot: 22, outX: '-6vw', outY: '16vh', outRot: 20 },
  { inX: '8vw', inY: '10vh', inRot: -18, outX: '6vw', outY: '-16vh', outRot: -16 },
  { inX: '15vw', inY: '-9vh', inRot: 19, outX: '14vw', outY: '14vh', outRot: 22 },
  { inX: '22vw', inY: '8vh', inRot: -15, outX: '22vw', outY: '-13vh', outRot: -18 },
  { inX: '31vw', inY: '-7vh', inRot: 21, outX: '30vw', outY: '13vh', outRot: 20 },
  { inX: '40vw', inY: '-8vh', inRot: 16, outX: '38vw', outY: '-11vh', outRot: 24 }
];

const STACK_CONFIG = {
  js: {
    inX: '-30vw',
    inY: '-20vh',
    inRot: -28,
    restRot: -12,
    outX: '-38vw',
    outY: '-24vh',
    outRot: -34,
    delay: 140,
    exitDelay: 20
  },
  python: {
    inX: '30vw',
    inY: '-22vh',
    inRot: 26,
    restRot: 14,
    outX: '38vw',
    outY: '-26vh',
    outRot: 32,
    delay: 210,
    exitDelay: 55
  },
  php: {
    inX: '-32vw',
    inY: '22vh',
    inRot: -26,
    restRot: -13,
    outX: '-40vw',
    outY: '26vh',
    outRot: -30,
    delay: 280,
    exitDelay: 90
  },
  docker: {
    inX: '12vw',
    inY: '28vh',
    inRot: 22,
    restRot: 10,
    outX: '14vw',
    outY: '34vh',
    outRot: 28,
    delay: 350,
    exitDelay: 125
  },
  cloud: {
    inX: '34vw',
    inY: '20vh',
    inRot: -24,
    restRot: -10,
    outX: '42vw',
    outY: '24vh',
    outRot: -28,
    delay: 420,
    exitDelay: 155
  }
};

function easePower2InOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function initPreloader() {
  const loaderEl = document.querySelector('#page-loader');
  if (!loaderEl) return;

  const skipBtn = loaderEl.querySelector('#loader-skip');
  const stageEl = loaderEl.querySelector('#loader-stage');
  const fillEl = loaderEl.querySelector('#loader-bar-fill');
  const pctEl = loaderEl.querySelector('#loader-percent');
  const kickerEl = loaderEl.querySelector('.page-loader-kicker');
  const kickerLines = [...loaderEl.querySelectorAll('.page-loader-kicker i')];
  const yearEl = loaderEl.querySelector('.page-loader-year');
  const letters = [...loaderEl.querySelectorAll('.page-loader-letter')];
  const stacks = [...loaderEl.querySelectorAll('.page-loader-stack')];
  const orbitOne = loaderEl.querySelector('.page-loader-orbit--one');
  const orbitTwo = loaderEl.querySelector('.page-loader-orbit--two');
  const ribbons = [...loaderEl.querySelectorAll('.page-loader-ribbon')];
  const symbols = [...loaderEl.querySelectorAll('.page-loader-symbol')];
  const signalEl = loaderEl.querySelector('.page-loader-signal');

  for (const tile of stacks) {
    const key = tile.dataset.stack;
    const iconSlot = tile.querySelector('.page-loader-stack-face i');
    if (iconSlot && key) {
      iconSlot.innerHTML = techIcon(key);
    }
  }

  document.documentElement.classList.add('js-loader-active', 'page-intro-active');

  let finished = false;
  let isExiting = false;

  let exitTimer = 0;
  let rAFCompleteTimer = 0;
  const hardFailsafeTimer = setTimeout(completeAll, 3600);

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      clearTimeout(exitTimer);
      exitLoader();
    }
  };

  function completeAll() {
    if (finished) return;
    finished = true;
    clearTimeout(exitTimer);
    clearTimeout(rAFCompleteTimer);
    clearTimeout(hardFailsafeTimer);
    document.documentElement.classList.remove('js-loader-active', 'page-intro-active');
    loaderEl.hidden = true;
    if (skipBtn) skipBtn.disabled = true;
    loaderEl.setAttribute('aria-hidden', 'true');
    removeEventListener('keydown', onKeyDown);
    window.dispatchEvent(new Event('resize'));
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    if (pctEl) pctEl.textContent = '100';
    if (fillEl) fillEl.style.transform = 'scaleX(1)';
    stacks.forEach((tile) => {
      const cfg = STACK_CONFIG[tile.dataset.stack];
      tile.style.opacity = '1';
      if (cfg) tile.style.transform = `rotate(${cfg.restRot}deg)`;
    });
    letters.forEach((l) => {
      l.style.opacity = '1';
    });
    setTimeout(completeAll, 250);
    return;
  }

  const runAnim = (el, keyframes, options) => {
    if (!el || typeof el.animate !== 'function') return null;
    return el.animate(keyframes, { fill: 'both', ...options });
  };

  runAnim(
    stageEl,
    [
      { opacity: 0, transform: 'scale(1.035)' },
      { opacity: 1, transform: 'scale(1)' }
    ],
    { delay: 40, duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
  );

  runAnim(fillEl, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
    duration: 1380,
    easing: 'cubic-bezier(0.45, 0, 0.55, 1)'
  });

  let countStart = 0;
  const countDuration = 1380;
  function tickCounter(now) {
    if (isExiting || finished) return;
    if (!countStart) countStart = now;
    const raw = Math.min(1, (now - countStart) / countDuration);
    const val = Math.round(easePower2InOut(raw) * 100);
    if (pctEl) pctEl.textContent = String(val).padStart(3, '0');
    if (raw < 1) {
      requestAnimationFrame(tickCounter);
    }
  }
  requestAnimationFrame(() => {
    if (isExiting || finished) return;
    exitTimer = setTimeout(exitLoader, 1560);
    rAFCompleteTimer = setTimeout(completeAll, 2350);
    requestAnimationFrame(tickCounter);
  });

  for (const tile of stacks) {
    const cfg = STACK_CONFIG[tile.dataset.stack];
    if (!cfg) continue;
    runAnim(
      tile,
      [
        {
          opacity: 0,
          transform: `translate3d(${cfg.inX}, ${cfg.inY}, 0) rotate(${cfg.inRot}deg) scale(0.42)`
        },
        {
          opacity: 1,
          transform: `translate3d(0, 0, 0) rotate(${cfg.restRot}deg) scale(1)`
        }
      ],
      { delay: cfg.delay, duration: 680, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    );
  }

  letters.forEach((letter, i) => {
    const traj = LETTER_TRAJECTORIES[i % LETTER_TRAJECTORIES.length];
    runAnim(
      letter,
      [
        {
          opacity: 0,
          transform: `translate3d(${traj.inX}, ${traj.inY}, 0) rotate(${traj.inRot}deg) scale(0.55)`
        },
        {
          opacity: 1,
          transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)'
        }
      ],
      { delay: 180 + i * 38, duration: 740, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    );
  });

  runAnim(
    orbitOne,
    [
      { opacity: 0, transform: 'translate(-50%, -50%) scale(0.92) rotate(-24deg)' },
      { opacity: 0.68, transform: 'translate(-50%, -50%) scale(1) rotate(-24deg)' }
    ],
    { delay: 240, duration: 720, easing: 'ease-out' }
  );
  runAnim(
    orbitTwo,
    [
      { opacity: 0, transform: 'scale(0.9)' },
      { opacity: 0.43, transform: 'scale(1)' }
    ],
    { delay: 380, duration: 720, easing: 'ease-out' }
  );
  ribbons.forEach((r, idx) => {
    runAnim(r, [{ opacity: 0 }, { opacity: 0.56 }], {
      delay: 320 + idx * 90,
      duration: 750,
      easing: 'ease-out'
    });
  });
  symbols.forEach((s, idx) => {
    runAnim(
      s,
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { delay: 360 + idx * 80, duration: 540, easing: 'ease-out' }
    );
  });
  runAnim(signalEl, [{ opacity: 0 }, { opacity: 1 }], { delay: 560, duration: 520, easing: 'ease-out' });
  runAnim(
    kickerEl,
    [
      { opacity: 0, transform: 'translateY(10px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ],
    { delay: 300, duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
  );
  kickerLines.forEach((line) => {
    runAnim(line, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
      delay: 420,
      duration: 480,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
    });
  });
  runAnim(
    yearEl,
    [
      { opacity: 0, transform: 'translate(-50%, 6px)' },
      { opacity: 1, transform: 'translate(-50%, 0)' }
    ],
    { delay: 620, duration: 460, easing: 'ease-out' }
  );

  function exitLoader() {
    if (isExiting || finished) return;
    isExiting = true;
    loaderEl.style.pointerEvents = 'none';
    if (skipBtn) {
      skipBtn.disabled = true;
      skipBtn.hidden = true;
    }
    if (pctEl) pctEl.textContent = '100';
    if (fillEl) fillEl.style.transform = 'scaleX(1)';

    runAnim(
      kickerEl,
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-10px)' }
      ],
      { duration: 240, easing: 'ease-in' }
    );
    runAnim(
      yearEl,
      [
        { opacity: 1, transform: 'translate(-50%, 0)' },
        { opacity: 0, transform: 'translate(-50%, -10px)' }
      ],
      { duration: 240, easing: 'ease-in' }
    );

    letters.forEach((letter, i) => {
      const traj = LETTER_TRAJECTORIES[i % LETTER_TRAJECTORIES.length];
      runAnim(
        letter,
        [
          { opacity: 1, transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)' },
          {
            opacity: 0,
            transform: `translate3d(${traj.outX}, ${traj.outY}, 0) rotate(${traj.outRot}deg) scale(0.48)`
          }
        ],
        { delay: i * 14, duration: 360, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' }
      );
    });

    for (const tile of stacks) {
      const cfg = STACK_CONFIG[tile.dataset.stack];
      if (!cfg) continue;
      runAnim(
        tile,
        [
          { opacity: 1, transform: `translate3d(0, 0, 0) rotate(${cfg.restRot}deg) scale(1)` },
          {
            opacity: 0,
            transform: `translate3d(${cfg.outX}, ${cfg.outY}, 0) rotate(${cfg.outRot}deg) scale(0.38)`
          }
        ],
        { delay: cfg.exitDelay, duration: 360, easing: 'cubic-bezier(0.55, 0, 1, 0.45)' }
      );
    }

    const curtain = runAnim(loaderEl, [{ transform: 'translateY(0%)' }, { transform: 'translateY(-101%)' }], {
      duration: 540,
      easing: 'cubic-bezier(0.65, 0, 0.35, 1)'
    });
    if (curtain) {
      curtain.onfinish = completeAll;
    } else {
      setTimeout(completeAll, 540);
    }
  }

  if (skipBtn) {
    skipBtn.addEventListener(
      'click',
      (event) => {
        event.stopPropagation();
        clearTimeout(exitTimer);
        completeAll();
      },
      { once: true }
    );
  }

  loaderEl.addEventListener(
    'click',
    () => {
      clearTimeout(exitTimer);
      exitLoader();
    },
    { once: true }
  );

  addEventListener('keydown', onKeyDown);
}
