// Audio Controller:
// 1. Plays realistic paper page-turning sound (forward & backward) + blessing chime
// 2. Streams user's custom Bengali wedding Shehnai track lazily once attached

export class BengaliWeddingAudio {
  constructor(buttonEl, labelEl) {
    this.buttonEl = buttonEl;
    this.labelEl = labelEl;
    this.isMusicPlaying = false;
    this.audioEl = null;
    this.ctx = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    // Lazy-loaded Benarasi Dhun — Ustad Bismillah Khan (Sangeet Natak Akademi, CC BY-NC 4.0)
    this.mp3Path = './assets/audio/ambient-wedding.mp3?v=13';

    if (this.buttonEl) {
      this.buttonEl.hidden = !this.mp3Path;
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.isMusicPlaying) {
        this.pauseMusic();
      }
    });
  }

  ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.sfxGain) {
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.55, this.ctx.currentTime);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (!this.noiseBuffer) {
      this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx, 0.5);
    }
    return this.ctx;
  }

  createPinkNoiseBuffer(ctx, durationSec) {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  // Realistic parchment page-turning sound (plays on forward & backward turns)
  playPageTurn(direction = 'forward') {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer || !this.sfxGain) return;

    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.15, t);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, t);

    if (direction === 'forward') {
      filter.frequency.setValueAtTime(850, t);
      filter.frequency.exponentialRampToValueAtTime(2400, t + 0.11);
      filter.frequency.exponentialRampToValueAtTime(1050, t + 0.25);
      env.gain.linearRampToValueAtTime(0.65, t + 0.055);
      env.gain.exponentialRampToValueAtTime(0.18, t + 0.16);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
    } else {
      filter.frequency.setValueAtTime(1950, t);
      filter.frequency.exponentialRampToValueAtTime(780, t + 0.14);
      filter.frequency.exponentialRampToValueAtTime(1250, t + 0.25);
      env.gain.linearRampToValueAtTime(0.6, t + 0.05);
      env.gain.exponentialRampToValueAtTime(0.16, t + 0.16);
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
    }

    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);

    src.start(t);
    src.stop(t + 0.29);

    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(direction === 'forward' ? 145 : 125, t + 0.17);
    thumpOsc.frequency.exponentialRampToValueAtTime(65, t + 0.25);
    thumpGain.gain.setValueAtTime(0.0001, t + 0.17);
    thumpGain.gain.linearRampToValueAtTime(0.12, t + 0.185);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(this.sfxGain);
    thumpOsc.start(t + 0.17);
    thumpOsc.stop(t + 0.27);
  }

  playBlessingChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime;
    const chimeNotes = [554.37, 698.46, 830.61, 1108.73];
    chimeNotes.forEach((freq, idx) => {
      const start = t + idx * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.14, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0005, start + 0.95);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 1.0);
    });
  }

  startMusic() {
    if (this.isMusicPlaying || !this.mp3Path) return;

    if (!this.audioEl) {
      this.audioEl = new Audio(this.mp3Path);
      this.audioEl.loop = true;
      this.audioEl.preload = 'none';
      this.audioEl.volume = 0;
    }

    const playPromise = this.audioEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        this.isMusicPlaying = false;
        this.updateUi();
      });
    }

    this.isMusicPlaying = true;
    this.updateUi();

    let count = 0;
    const targetVol = 0.45;
    const fade = setInterval(() => {
      if (!this.audioEl || !this.isMusicPlaying) {
        clearInterval(fade);
        return;
      }
      count += 1;
      this.audioEl.volume = Math.min(targetVol, (targetVol * count) / 20);
      if (count >= 20) clearInterval(fade);
    }, 60);
  }

  pauseMusic() {
    if (!this.isMusicPlaying) return;
    this.isMusicPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.updateUi();
  }

  toggleMusic() {
    if (!this.mp3Path) return;
    if (this.isMusicPlaying) {
      this.pauseMusic();
    } else {
      this.startMusic();
    }
  }

  updateUi() {
    if (!this.buttonEl || !this.labelEl) return;
    this.buttonEl.hidden = !this.mp3Path;
    this.buttonEl.classList.toggle('is-playing', this.isMusicPlaying);
    this.buttonEl.setAttribute(
      'aria-label',
      this.isMusicPlaying ? 'Pause Shehnai music' : 'Play Shehnai music'
    );
    this.labelEl.textContent = this.isMusicPlaying ? 'Shehnai On' : 'Shehnai Off';
  }
}
