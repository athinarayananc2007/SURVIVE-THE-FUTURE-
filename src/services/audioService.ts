type SoundType = 'click' | 'event' | 'success' | 'achievement' | 'stage' | 'ending' | 'error';

class AudioService {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.25;

  configure(enabled: boolean, volume: number) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, gainScale = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, this.volume * gainScale * 0.25), now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore audio failures silently
    }
  }

  play(sound: SoundType) {
    if (!this.enabled) return;
    switch (sound) {
      case 'click':
        this.tone(520, 0.055, 'triangle', 0, 0.35);
        break;
      case 'event':
        this.tone(440, 0.12, 'sine', 0, 0.5);
        this.tone(587.3, 0.18, 'sine', 0.08, 0.45);
        break;
      case 'success':
        this.tone(523.25, 0.11, 'sine', 0, 0.45);
        this.tone(659.25, 0.16, 'sine', 0.07, 0.45);
        break;
      case 'achievement':
        this.tone(523.25, 0.12, 'triangle', 0, 0.55);
        this.tone(659.25, 0.14, 'triangle', 0.09, 0.55);
        this.tone(783.99, 0.28, 'sine', 0.18, 0.6);
        break;
      case 'stage':
        this.tone(392.0, 0.18, 'sine', 0, 0.55);
        this.tone(493.88, 0.18, 'sine', 0.11, 0.55);
        this.tone(587.33, 0.24, 'sine', 0.22, 0.6);
        this.tone(783.99, 0.42, 'sine', 0.34, 0.55);
        break;
      case 'ending':
        this.tone(329.63, 0.35, 'sine', 0, 0.6);
        this.tone(440.0, 0.35, 'sine', 0.16, 0.55);
        this.tone(554.37, 0.45, 'sine', 0.32, 0.55);
        this.tone(659.25, 0.75, 'sine', 0.48, 0.6);
        break;
      case 'error':
        this.tone(240, 0.14, 'sawtooth', 0, 0.22);
        break;
    }
  }
}

export const audioService = new AudioService();
