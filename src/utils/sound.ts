export type BgmTrack = 'desk' | 'town' | 'party' | 'normal' | 'boss';

const MUTE_STORAGE_KEY = 'guild_ledger_muted_v1';

interface TrackDefinition {
  bpm: number;
  bassType: OscillatorType;
  leadType: OscillatorType;
  padType: OscillatorType;
  leadVolume: number;
  bassVolume: number;
  padVolume: number;
  chordProg: number[][];
  melodyPattern: (number | null)[];
  bassPattern: (number | null)[];
  stepSubdivision: number;
}

const NOTE = {
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
};

const BGM_TRACKS: Record<BgmTrack, TrackDefinition> = {
  // 受付: Warm medieval guild ledger hall (F major / D minor)
  desk: {
    bpm: 92,
    bassType: 'triangle',
    leadType: 'triangle',
    padType: 'sine',
    leadVolume: 0.042,
    bassVolume: 0.055,
    padVolume: 0.022,
    stepSubdivision: 2, // 8th notes
    chordProg: [
      [NOTE.F3, NOTE.A3, NOTE.C4],
      [NOTE.D3, NOTE.F3, NOTE.A3],
      [NOTE.Bb2, NOTE.D3, NOTE.F3],
      [NOTE.C3, NOTE.E3, NOTE.G3],
    ],
    melodyPattern: [
      NOTE.A4, null, NOTE.F4, NOTE.G4, NOTE.A4, null, NOTE.C5, null,
      NOTE.F4, null, NOTE.D4, NOTE.F4, NOTE.A4, null, NOTE.G4, null,
      NOTE.F4, null, NOTE.G4, NOTE.F4, NOTE.D4, null, NOTE.F4, null,
      NOTE.E4, null, NOTE.G4, NOTE.A4, NOTE.G4, null, null, null,
    ],
    bassPattern: [
      NOTE.F2, null, null, null, NOTE.C3, null, null, null,
      NOTE.D3, null, null, null, NOTE.A2, null, null, null,
      NOTE.Bb2, null, null, null, NOTE.F2, null, null, null,
      NOTE.C3, null, null, null, NOTE.G2, null, null, null,
    ],
  },
  // 街: Lively artisan market & town square (G major)
  town: {
    bpm: 112,
    bassType: 'triangle',
    leadType: 'triangle',
    padType: 'sine',
    leadVolume: 0.045,
    bassVolume: 0.055,
    padVolume: 0.018,
    stepSubdivision: 2,
    chordProg: [
      [NOTE.G3, NOTE.B3, NOTE.D4],
      [NOTE.D3, NOTE.Fs3, NOTE.A3],
      [NOTE.E3, NOTE.G3, NOTE.B3],
      [NOTE.C3, NOTE.E3, NOTE.G3],
    ],
    melodyPattern: [
      NOTE.G4, NOTE.B4, NOTE.D5, null, NOTE.B4, NOTE.G4, NOTE.A4, NOTE.B4,
      NOTE.A4, NOTE.Fs4, NOTE.D4, null, NOTE.Fs4, NOTE.A4, NOTE.B4, null,
      NOTE.G4, NOTE.B4, NOTE.E5, null, NOTE.D5, NOTE.B4, NOTE.G4, null,
      NOTE.E4, NOTE.G4, NOTE.C5, NOTE.B4, NOTE.A4, null, NOTE.G4, null,
    ],
    bassPattern: [
      NOTE.G2, null, NOTE.D3, null, NOTE.G2, null, NOTE.D3, null,
      NOTE.D3, null, NOTE.A2, null, NOTE.D3, null, NOTE.Fs3, null,
      NOTE.E2, null, NOTE.B2, null, NOTE.E2, null, NOTE.B2, null,
      NOTE.C3, null, NOTE.G2, null, NOTE.D3, null, null, null,
    ],
  },
  // 部隊: Steady heroic preparation & barracks march (A minor / C major)
  party: {
    bpm: 102,
    bassType: 'triangle',
    leadType: 'triangle',
    padType: 'sine',
    leadVolume: 0.046,
    bassVolume: 0.062,
    padVolume: 0.022,
    stepSubdivision: 2,
    chordProg: [
      [NOTE.A3, NOTE.C4, NOTE.E4],
      [NOTE.F3, NOTE.A3, NOTE.C4],
      [NOTE.C3, NOTE.E3, NOTE.G3],
      [NOTE.G3, NOTE.B3, NOTE.D4],
    ],
    melodyPattern: [
      NOTE.E4, null, NOTE.A4, null, NOTE.B4, NOTE.C5, NOTE.B4, null,
      NOTE.A4, null, NOTE.F4, null, NOTE.A4, null, NOTE.C5, null,
      NOTE.G4, null, NOTE.C5, null, NOTE.E5, NOTE.D5, NOTE.C5, null,
      NOTE.B4, null, NOTE.G4, null, NOTE.D5, null, null, null,
    ],
    bassPattern: [
      NOTE.A2, null, NOTE.A2, null, NOTE.E3, null, NOTE.A2, null,
      NOTE.F2, null, NOTE.F2, null, NOTE.C3, null, NOTE.F2, null,
      NOTE.C3, null, NOTE.C3, null, NOTE.G2, null, NOTE.C3, null,
      NOTE.G2, null, NOTE.G2, null, NOTE.D3, null, NOTE.E3, null,
    ],
  },
  // 通常: Calm parchment chronicle (Title, Records, Summary)
  normal: {
    bpm: 74,
    bassType: 'sine',
    leadType: 'sine',
    padType: 'sine',
    leadVolume: 0.036,
    bassVolume: 0.042,
    padVolume: 0.024,
    stepSubdivision: 2,
    chordProg: [
      [NOTE.D3, NOTE.F3, NOTE.A3],
      [NOTE.Bb2, NOTE.D3, NOTE.F3],
      [NOTE.F3, NOTE.A3, NOTE.C4],
      [NOTE.C3, NOTE.E3, NOTE.G3],
    ],
    melodyPattern: [
      NOTE.A4, null, null, NOTE.F4, NOTE.D4, null, null, null,
      NOTE.F4, null, null, NOTE.G4, NOTE.A4, null, null, null,
      NOTE.C5, null, null, NOTE.A4, NOTE.F4, null, null, null,
      NOTE.G4, null, null, NOTE.E4, NOTE.D4, null, null, null,
    ],
    bassPattern: [
      NOTE.D3, null, null, null, null, null, null, null,
      NOTE.Bb2, null, null, null, null, null, null, null,
      NOTE.F2, null, null, null, null, null, null, null,
      NOTE.C3, null, null, null, null, null, null, null,
    ],
  },
  // ボス決戦: Urgent tense minor theme (E minor)
  boss: {
    bpm: 132,
    bassType: 'sawtooth',
    leadType: 'triangle',
    padType: 'sawtooth',
    leadVolume: 0.045,
    bassVolume: 0.034,
    padVolume: 0.012,
    stepSubdivision: 2,
    chordProg: [
      [NOTE.E3, NOTE.G3, NOTE.B3],
      [NOTE.C3, NOTE.E3, NOTE.G3],
      [NOTE.D3, NOTE.Fs3, NOTE.A3],
      [NOTE.B2, NOTE.D3, NOTE.Fs3],
    ],
    melodyPattern: [
      NOTE.E4, NOTE.E4, NOTE.B4, null, NOTE.G4, NOTE.Fs4, NOTE.E4, null,
      NOTE.E4, NOTE.G4, NOTE.C5, null, NOTE.B4, NOTE.G4, NOTE.E4, null,
      NOTE.D4, NOTE.Fs4, NOTE.A4, null, NOTE.D5, NOTE.C5, NOTE.B4, NOTE.A4,
      NOTE.B4, null, NOTE.Fs4, NOTE.B4, NOTE.E5, null, null, null,
    ],
    bassPattern: [
      NOTE.E2, NOTE.E2, NOTE.B2, NOTE.E2, NOTE.E2, NOTE.E2, NOTE.G2, NOTE.Fs3,
      NOTE.C3, NOTE.C3, NOTE.G2, NOTE.C3, NOTE.C3, NOTE.C3, NOTE.E2, NOTE.G2,
      NOTE.D3, NOTE.D3, NOTE.A2, NOTE.D3, NOTE.D3, NOTE.D3, NOTE.Fs3, NOTE.A2,
      NOTE.B2, NOTE.B2, NOTE.Fs3, NOTE.B2, NOTE.B2, NOTE.B2, NOTE.A2, NOTE.G2,
    ],
  },
};

function readStoredMute(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

class SoundController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private currentTrack: BgmTrack = 'normal';
  private unlockBound = false;
  private unlocked = false;
  public muted = readStoredMute();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.setValueAtTime(1900, this.ctx.currentTime);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime);

      this.bgmFilter.connect(this.bgmGain);
      this.bgmGain.connect(this.masterGain);
    }
    return this.ctx;
  }

  private getSeContext(): AudioContext | null {
    if (this.muted) return null;
    const ctx = this.ensureContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(MUTE_STORAGE_KEY, nextMuted ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
    }
    const ctx = this.ctx;
    if (ctx && this.masterGain && this.bgmGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(nextMuted ? 0 : 1, now, 0.04);
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(nextMuted ? 0 : 0.72, now, 0.06);
    }
    if (!nextMuted && this.unlocked) {
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
      this.startSequencer();
    } else if (nextMuted) {
      this.stopSequencer();
    }
  }

  toggleMute(): boolean {
    this.unlocked = true;
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playPaperSelect();
    }
    return this.muted;
  }

  bindUnlock(): () => void {
    if (typeof window === 'undefined' || this.unlockBound) {
      return () => {};
    }
    this.unlockBound = true;
    const onFirstGesture = () => {
      this.unlocked = true;
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended' && !this.muted) {
        void ctx.resume();
      }
      if (!this.muted) {
        this.startSequencer();
      }
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      this.unlockBound = false;
    };
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      this.unlockBound = false;
    };
  }

  setBgmTrack(track: BgmTrack): void {
    if (this.currentTrack === track && this.bgmTimer !== null) return;
    const changed = this.currentTrack !== track;
    this.currentTrack = track;
    if (changed) {
      this.bgmStep = 0;
    }
    const ctx = this.ctx;
    if (ctx && this.bgmFilter) {
      const targetCutoff = track === 'boss' ? 2300 : track === 'normal' ? 1400 : 1850;
      this.bgmFilter.frequency.setTargetAtTime(targetCutoff, ctx.currentTime, 0.2);
    }
    if (changed && ctx && this.bgmGain && !this.muted) {
      const now = ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setValueAtTime(Math.max(0.08, this.bgmGain.gain.value), now);
      this.bgmGain.gain.linearRampToValueAtTime(0.18, now + 0.08);
      this.bgmGain.gain.linearRampToValueAtTime(0.72, now + 0.45);
    }
    if (this.unlocked && !this.muted) {
      this.stopSequencer();
      this.startSequencer();
    }
  }

  private stopSequencer(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startSequencer(): void {
    if (typeof window === 'undefined' || this.muted || !this.unlocked) return;
    this.stopSequencer();
    const def = BGM_TRACKS[this.currentTrack];
    const stepMs = Math.max(95, Math.round((60_000 / def.bpm) / def.stepSubdivision));

    const playStep = () => {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.bgmFilter || ctx.state !== 'running') return;
      const track = BGM_TRACKS[this.currentTrack];
      const step = this.bgmStep;
      const barStep = step % 32;
      const barIdx = Math.floor(barStep / 8);
      const stepSec = Math.max(0.11, 60 / track.bpm / track.stepSubdivision);
      const now = ctx.currentTime + 0.015;

      // Soft chord pad at start of each 8-step bar
      if (barStep % 8 === 0) {
        const chord = track.chordProg[barIdx % track.chordProg.length];
        for (const freq of chord) {
          this.scheduleBgmNote(ctx, freq, stepSec * 7.6, track.padType, track.padVolume, now, 0.14);
        }
      }

      // Plucked melody
      const melodyFreq = track.melodyPattern[barStep % track.melodyPattern.length];
      if (melodyFreq) {
        const dur = this.currentTrack === 'normal' ? stepSec * 2.8 : stepSec * 1.65;
        this.scheduleBgmNote(ctx, melodyFreq, dur, track.leadType, track.leadVolume, now, 0.018);
      }

      // Bass line
      const bassFreq = track.bassPattern[barStep % track.bassPattern.length];
      if (bassFreq) {
        const dur = this.currentTrack === 'boss' ? stepSec * 0.85 : stepSec * 2.1;
        this.scheduleBgmNote(ctx, bassFreq, dur, track.bassType, track.bassVolume, now, 0.014);
      }

      this.bgmStep = (this.bgmStep + 1) % 32;
    };

    playStep();
    this.bgmTimer = window.setInterval(playStep, stepMs);
  }

  private scheduleBgmNote(
    ctx: AudioContext,
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number,
    attack: number
  ): void {
    if (!this.bgmFilter) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(attack, duration * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.bgmFilter);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.getSeContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPaperSelect() {
    this.playTone(480, 0.06, 'triangle', 0.05);
    this.playTone(620, 0.05, 'sine', 0.04, 0.03);
  }

  playStamp() {
    this.playTone(170, 0.09, 'triangle', 0.12);
    this.playTone(110, 0.12, 'sine', 0.1, 0.02);
  }

  playSkip() {
    this.playTone(320, 0.08, 'sine', 0.05);
    this.playTone(240, 0.09, 'sine', 0.04, 0.04);
  }

  playSuccess() {
    this.playTone(523.25, 0.14, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.08, 0.08);
    this.playTone(783.99, 0.24, 'sine', 0.09, 0.16);
  }

  playLevelUp() {
    this.playTone(523.25, 0.12, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.09, 0.09);
    this.playTone(783.99, 0.14, 'triangle', 0.09, 0.18);
    this.playTone(1046.5, 0.32, 'sine', 0.1, 0.27);
  }

  playFailure() {
    this.playTone(230, 0.16, 'sawtooth', 0.05, 0);
    this.playTone(175, 0.24, 'triangle', 0.07, 0.12);
  }

  playSunrise() {
    this.playTone(392, 0.18, 'sine', 0.06, 0);
    this.playTone(523.25, 0.2, 'sine', 0.07, 0.12);
    this.playTone(659.25, 0.24, 'triangle', 0.07, 0.24);
    this.playTone(783.99, 0.4, 'sine', 0.08, 0.36);
  }
}

export const sound = new SoundController();
