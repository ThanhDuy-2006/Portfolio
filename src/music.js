import { icon } from './icons.js';

const mtof = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

const TRACKS = [
  {
    id: 'neon-pulse',
    title: 'Neon Pulse (Sôi động)',
    subtitle: 'Sôi động · 122 BPM',
    artist: 'Upbeat Electronic',
    duration: 186,
    gradient: 'linear-gradient(135deg, #00e5c3, #00a3ff 60%, #07131a)',
    stepMs: Math.round((60 / 122 / 4) * 1000),
    loopSteps: 64,

    chords: [
      [60, 64, 67, 71],
      [55, 59, 62, 67],
      [57, 60, 64, 67],
      [53, 57, 60, 64]
    ],
    bassRoots: [36, 43, 45, 41],
    leadPattern: [
      72, 0, 76, 0, 79, 0, 76, 74, 72, 0, 74, 76, 0, 79, 76, 0,
      74, 0, 79, 0, 83, 0, 79, 76, 74, 0, 76, 74, 71, 0, 74, 0,
      72, 0, 76, 0, 81, 0, 79, 76, 72, 0, 74, 76, 0, 79, 76, 0,
      77, 0, 81, 0, 84, 0, 81, 79, 77, 0, 76, 74, 72, 0, 76, 0
    ]
  },
  {
    id: 'cloud-breeze',
    title: 'Cloud Breeze (Nhẹ nhàng)',
    subtitle: 'Nhẹ nhàng · 84 BPM',
    artist: 'Warm Rhodes & Kalimba',
    duration: 214,
    gradient: 'linear-gradient(135deg, #a998ff, #38306e 60%, #090d0c)',
    stepMs: Math.round((60 / 84 / 2) * 1000),
    loopSteps: 32,

    chords: [
      [60, 64, 67, 71, 74],
      [57, 60, 64, 67, 71],
      [53, 57, 60, 64, 69],
      [55, 59, 62, 64, 67]
    ],
    bassRoots: [48, 45, 41, 43],
    leadPattern: [
      76, 0, 79, 83, 0, 79, 76, 0,
      72, 0, 76, 79, 0, 74, 72, 0,
      69, 0, 72, 76, 0, 79, 76, 0,
      74, 0, 71, 74, 0, 79, 74, 0
    ]
  },
  {
    id: 'horizon-rise',
    title: 'Horizon Rise (Truyền cảm hứng)',
    subtitle: 'Truyền cảm hứng · 106 BPM',
    artist: 'Uplifting Piano & Strings',
    duration: 204,
    gradient: 'linear-gradient(135deg, #e6c36c, #c97a2e 55%, #161108)',
    stepMs: Math.round((60 / 106 / 2) * 1000),
    loopSteps: 32,

    chords: [
      [62, 66, 69, 73],
      [61, 64, 69, 73],
      [59, 62, 66, 69],
      [55, 59, 62, 66]
    ],
    bassRoots: [38, 37, 35, 43],
    arpOffsets: [0, 1, 2, 3, 2, 1, 3, 2],
    leadPattern: [
      74, 0, 78, 0, 81, 0, 85, 81,
      76, 0, 81, 0, 85, 0, 88, 85,
      74, 0, 78, 81, 83, 0, 81, 78,
      79, 0, 83, 0, 86, 0, 90, 86
    ]
  }
];

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function initMusicPlayer() {
  const root = document.createElement('aside');
  root.className = 'music-widget';
  root.setAttribute('aria-label', 'Trình phát nhạc nền');

  root.innerHTML = `
    <div class="music-panel" id="music-panel" hidden>
      <div class="music-panel__header">
        <div>
          <span class="music-kicker">LISTENING ROOM</span>
          <strong class="music-heading">Giai điệu đồng hành</strong>
        </div>
        <button type="button" class="music-icon-btn" id="music-close" aria-label="Thu gọn trình phát nhạc">
          ${icon('x', 16)}
        </button>
      </div>

      <div class="music-now">
        <div class="music-cover" id="music-cover" aria-hidden="true">
          <div class="music-eq"><span></span><span></span><span></span><span></span></div>
        </div>
        <div class="music-meta">
          <strong id="music-title"></strong>
          <small id="music-artist"></small>
          <span class="music-badge" id="music-sub"></span>
        </div>
      </div>

      <div class="music-progress">
        <input type="range" id="music-seek" min="0" max="100" value="0" aria-label="Tua thời gian bài hát">
        <div class="music-times">
          <span id="music-current">0:00</span>
          <span id="music-total">3:06</span>
        </div>
      </div>

      <div class="music-controls">
        <button type="button" class="music-icon-btn" id="music-prev" aria-label="Bài trước">
          ${icon('skipBack', 16)}
        </button>
        <button type="button" class="music-play-btn" id="music-play" aria-label="Phát hoặc tạm dừng">
          ${icon('play', 18)}
        </button>
        <button type="button" class="music-icon-btn" id="music-next" aria-label="Bài tiếp theo">
          ${icon('skipForward', 16)}
        </button>
        <div class="music-volume">
          <button type="button" class="music-icon-btn" id="music-mute" aria-label="Tắt hoặc bật tiếng">
            ${icon('volume', 15)}
          </button>
          <input type="range" id="music-vol" min="0" max="100" value="52" aria-label="Âm lượng">
        </div>
      </div>

      <ul class="music-queue" id="music-queue" aria-label="Danh sách phát"></ul>
    </div>

    <button type="button" class="music-fab" id="music-fab" aria-expanded="false" aria-controls="music-panel" aria-label="Mở trình phát nhạc">
      <span class="music-fab__icon">${icon('music', 18)}</span>
      <span class="music-fab__eq" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="music-fab__label">LISTENING</span>
    </button>
  `;

  document.body.append(root);

  const panel = root.querySelector('#music-panel');
  const fab = root.querySelector('#music-fab');
  const closeBtn = root.querySelector('#music-close');
  const playBtn = root.querySelector('#music-play');
  const prevBtn = root.querySelector('#music-prev');
  const nextBtn = root.querySelector('#music-next');
  const muteBtn = root.querySelector('#music-mute');
  const seekInput = root.querySelector('#music-seek');
  const volInput = root.querySelector('#music-vol');
  const titleEl = root.querySelector('#music-title');
  const artistEl = root.querySelector('#music-artist');
  const subEl = root.querySelector('#music-sub');
  const coverEl = root.querySelector('#music-cover');
  const curEl = root.querySelector('#music-current');
  const totalEl = root.querySelector('#music-total');
  const queueEl = root.querySelector('#music-queue');

  let trackIndex = 0;
  let isPlaying = false;
  let isOpen = false;
  let isMuted = false;
  let volume = 0.52;
  let elapsed = 0;
  let stepIndex = 0;
  let tickTimer = null;
  let stepTimer = null;

  let audioCtx = null;
  let masterGain = null;
  let dryBus = null;
  let delaySend = null;
  let noiseBuffer = null;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      audioCtx = new Ctx();

      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.18;

      masterGain = audioCtx.createGain();
      masterGain.gain.value = isMuted ? 0 : volume * 0.45;

      dryBus = audioCtx.createGain();
      dryBus.gain.value = 1.0;

      const delay = audioCtx.createDelay(1.0);
      delay.delayTime.value = 0.26;
      const delayFilter = audioCtx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2400;
      const delayFeedback = audioCtx.createGain();
      delayFeedback.gain.value = 0.26;

      delaySend = audioCtx.createGain();
      delaySend.gain.value = 0.36;

      delaySend.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayFilter.connect(masterGain);

      dryBus.connect(masterGain);
      masterGain.connect(compressor);
      compressor.connect(audioCtx.destination);

      const length = Math.floor(audioCtx.sampleRate * 0.4);
      noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return true;
  }

  function playKick(now, punch = 0.38, decay = 0.19) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(148, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(punch, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(gain);
    gain.connect(dryBus);
    osc.start(now);
    osc.stop(now + decay + 0.02);
  }

  function playNoiseHit(now, freq, q, level, dur) {
    if (!noiseBuffer) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(level, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dryBus);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  function playBass(now, freq, dur, cutoff = 520, level = 0.2) {
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 1.4, now);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 0.65, now + dur);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dryBus);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playChordPad(now, notes, dur, type = 'triangle', level = 0.075, cutoff = 1700) {
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.connect(dryBus);

    notes.forEach((midi, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(mtof(midi), now);
      osc.detune.setValueAtTime((idx - notes.length / 2) * 5, now);

      const attack = Math.min(0.28, dur * 0.25);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(level / notes.length, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    });
  }

  function playMelodicVoice(now, freq, dur, type = 'triangle', level = 0.13, sendAmt = 0.45) {
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    const send = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3600, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + dur);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    send.gain.value = sendAmt;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dryBus);
    gain.connect(send);
    send.connect(delaySend);

    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function triggerStep() {
    if (!isPlaying || !audioCtx || !masterGain) return;
    const track = TRACKS[trackIndex];
    const step = stepIndex % track.loopSteps;
    const now = audioCtx.currentTime;
    const stepSec = track.stepMs / 1000;

    if (track.id === 'neon-pulse') {

      const chordIdx = Math.floor(step / 16) % track.chords.length;
      const barStep = step % 16;

      if (barStep % 4 === 0) playKick(now, 0.42, 0.2);
      if (barStep === 4 || barStep === 12) playNoiseHit(now, 1900, 0.8, 0.13, 0.12);
      if (barStep % 2 === 1) playNoiseHit(now, 8200, 2.2, 0.055, 0.055);
      else if (barStep % 4 === 2) playNoiseHit(now, 9500, 2.6, 0.085, 0.1);

      const rootMidi = track.bassRoots[chordIdx];
      if (barStep % 2 === 0) {
        const octaveBoost = barStep % 4 === 2 ? 12 : 0;
        playBass(now, mtof(rootMidi + octaveBoost), stepSec * 1.6, 780, 0.17);
      }

      if (barStep === 0 || barStep === 6 || barStep === 12) {
        playChordPad(now, track.chords[chordIdx], stepSec * 4.5, 'sawtooth', 0.095, 1650);
      }

      const leadMidi = track.leadPattern[step];
      if (leadMidi) {
        playMelodicVoice(now, mtof(leadMidi), stepSec * 2.2, 'triangle', 0.13, 0.55);
      }
    } else if (track.id === 'cloud-breeze') {

      const chordIdx = Math.floor(step / 8) % track.chords.length;
      const barStep = step % 8;

      if (barStep === 0) {
        const notes = track.chords[chordIdx];
        playChordPad(now, notes, stepSec * 7.8, 'sine', 0.14, 1500);

        playMelodicVoice(now, mtof(notes[2] + 12), stepSec * 3.5, 'sine', 0.05, 0.35);
        playBass(now, mtof(track.bassRoots[chordIdx] - 12), stepSec * 6.5, 320, 0.12);
      }

      if (barStep === 2 || barStep === 6) {
        playNoiseHit(now, 6400, 1.8, 0.025, 0.045);
      }
      if (barStep === 0 || barStep === 5) {
        playKick(now, 0.16, 0.16);
      }

      const kalimbaMidi = track.leadPattern[step];
      if (kalimbaMidi) {
        playMelodicVoice(now, mtof(kalimbaMidi), stepSec * 2.4, 'sine', 0.11, 0.6);
      }
    } else {

      const chordIdx = Math.floor(step / 8) % track.chords.length;
      const barStep = step % 8;
      const chord = track.chords[chordIdx];

      if (barStep === 0) {
        playChordPad(now, chord, stepSec * 7.8, 'sawtooth', 0.1, 1400);
        playBass(now, mtof(track.bassRoots[chordIdx]), stepSec * 7.2, 460, 0.16);
      }

      if (barStep === 0 || barStep === 4) playKick(now, 0.28, 0.22);
      if (barStep === 4) playNoiseHit(now, 2400, 0.9, 0.06, 0.1);
      if (barStep % 2 === 1) playNoiseHit(now, 7400, 2.0, 0.03, 0.05);

      const arpNote = chord[track.arpOffsets[barStep] % chord.length];
      playMelodicVoice(now, mtof(arpNote), stepSec * 1.4, 'triangle', 0.07, 0.4);

      const leadMidi = track.leadPattern[step];
      if (leadMidi) {
        playMelodicVoice(now, mtof(leadMidi), stepSec * 2.8, 'triangle', 0.13, 0.65);
      }
    }

    stepIndex++;
  }

  function syncVolume() {
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(isMuted ? 0 : volume * 0.45, audioCtx.currentTime, 0.08);
    }
    muteBtn.innerHTML = icon(isMuted || volume === 0 ? 'volumeMute' : 'volume', 15);
  }

  function renderTrack() {
    const track = TRACKS[trackIndex];
    titleEl.textContent = track.title;
    artistEl.textContent = track.artist;
    subEl.textContent = track.subtitle;
    coverEl.style.background = track.gradient;
    totalEl.textContent = formatTime(track.duration);
    curEl.textContent = formatTime(elapsed);
    seekInput.value = String(Math.round((elapsed / track.duration) * 100));

    queueEl.replaceChildren(
      ...TRACKS.map((t, idx) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = idx === trackIndex ? 'is-active' : '';
        btn.innerHTML = `<span>0${idx + 1}</span><strong>${t.title}</strong><small>${formatTime(t.duration)}</small>`;
        btn.addEventListener('click', () => {
          selectTrack(idx, true);
        });
        li.append(btn);
        return li;
      })
    );
  }

  function updatePlayUI() {
    root.classList.toggle('is-playing', isPlaying);
    playBtn.innerHTML = icon(isPlaying ? 'pause' : 'play', 18);
  }

  function startPlayback() {
    if (!ensureAudio()) return;
    isPlaying = true;
    updatePlayUI();
    clearInterval(tickTimer);
    clearInterval(stepTimer);
    triggerStep();
    stepTimer = setInterval(triggerStep, TRACKS[trackIndex].stepMs);
    tickTimer = setInterval(() => {
      elapsed += 1;
      const dur = TRACKS[trackIndex].duration;
      if (elapsed >= dur) {
        selectTrack((trackIndex + 1) % TRACKS.length, true);
        return;
      }
      curEl.textContent = formatTime(elapsed);
      seekInput.value = String(Math.round((elapsed / dur) * 100));
    }, 1000);
  }

  function pausePlayback() {
    isPlaying = false;
    updatePlayUI();
    clearInterval(tickTimer);
    clearInterval(stepTimer);
  }

  function selectTrack(index, autoPlay) {
    trackIndex = (index + TRACKS.length) % TRACKS.length;
    elapsed = 0;
    stepIndex = 0;
    renderTrack();
    if (autoPlay || isPlaying) {
      startPlayback();
    }
  }

  function togglePanel(force) {
    isOpen = typeof force === 'boolean' ? force : !isOpen;
    panel.hidden = !isOpen;
    root.classList.toggle('is-open', isOpen);
    fab.setAttribute('aria-expanded', String(isOpen));
  }

  fab.addEventListener('click', () => togglePanel());
  closeBtn.addEventListener('click', () => togglePanel(false));

  playBtn.addEventListener('click', () => {
    if (isPlaying) pausePlayback();
    else startPlayback();
  });

  prevBtn.addEventListener('click', () => selectTrack(trackIndex - 1, isPlaying));
  nextBtn.addEventListener('click', () => selectTrack(trackIndex + 1, isPlaying));

  muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    syncVolume();
  });

  volInput.addEventListener('input', () => {
    volume = Number(volInput.value) / 100;
    if (volume > 0) isMuted = false;
    syncVolume();
  });

  seekInput.addEventListener('input', () => {
    const track = TRACKS[trackIndex];
    elapsed = Math.round((Number(seekInput.value) / 100) * track.duration);
    stepIndex = Math.floor((elapsed * 1000) / track.stepMs);
    curEl.textContent = formatTime(elapsed);
  });

  const footer = document.querySelector('footer');
  if (footer) {
    const footerObserver = new IntersectionObserver(
      ([entry]) => {
        root.classList.toggle('is-near-footer', entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    footerObserver.observe(footer);
  }

  renderTrack();
  syncVolume();
  updatePlayUI();
}
