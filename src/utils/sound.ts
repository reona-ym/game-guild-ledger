class SoundController {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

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
