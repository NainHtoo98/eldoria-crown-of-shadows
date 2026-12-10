// Gentle music-box synthesizer & custom audio player for "Deeply Love for Moon"

interface NoteStep {
  freq: number;
  beats: number;
}

const MUSIC_BOX_MELODY: NoteStep[] = [
  // Gentle "Happy Birthday" waltz in F major (music-box timbre)
  { freq: 261.63, beats: 0.75 },
  { freq: 261.63, beats: 0.25 },
  { freq: 293.66, beats: 1.0 },
  { freq: 261.63, beats: 1.0 },
  { freq: 349.23, beats: 1.0 },
  { freq: 329.63, beats: 2.0 },

  { freq: 261.63, beats: 0.75 },
  { freq: 261.63, beats: 0.25 },
  { freq: 293.66, beats: 1.0 },
  { freq: 261.63, beats: 1.0 },
  { freq: 392.0, beats: 1.0 },
  { freq: 349.23, beats: 2.0 },

  { freq: 261.63, beats: 0.75 },
  { freq: 261.63, beats: 0.25 },
  { freq: 523.25, beats: 1.0 },
  { freq: 440.0, beats: 1.0 },
  { freq: 349.23, beats: 1.0 },
  { freq: 329.63, beats: 1.0 },
  { freq: 293.66, beats: 2.0 },

  { freq: 466.16, beats: 0.75 },
  { freq: 466.16, beats: 0.25 },
  { freq: 440.0, beats: 1.0 },
  { freq: 349.23, beats: 1.0 },
  { freq: 392.0, beats: 1.0 },
  { freq: 349.23, beats: 2.5 },
];

class RomanticAudioController {
  private ctx: AudioContext | null = null;
  private isPlayingSynth = false;
  private stepIdx = 0;
  private timeoutId: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private customAudioUrl: string | null = null;

  private ensureCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playBellNote(freq: number, durationSec: number, volume = 0.08) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec);
    overtone.stop(now + durationSec);
  }

  private scheduleNextStep = () => {
    if (!this.isPlayingSynth) return;
    const note = MUSIC_BOX_MELODY[this.stepIdx % MUSIC_BOX_MELODY.length];
    const beatMs = 460;
    const durSec = Math.max(0.45, (note.beats * beatMs) / 1000);
    this.playBellNote(note.freq, durSec + 0.35, 0.075);
    this.stepIdx += 1;
    this.timeoutId = window.setTimeout(this.scheduleNextStep, note.beats * beatMs);
  };

  public setCustomAudioUrl(url: string | null) {
    this.stop();
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl = null;
    }
    this.customAudioUrl = url;
    if (url) {
      const el = new Audio(url);
      el.loop = true;
      this.audioEl = el;
    }
  }

  public async play(): Promise<void> {
    if (this.customAudioUrl && this.audioEl) {
      await this.audioEl.play();
      return;
    }
    this.ensureCtx();
    if (this.isPlayingSynth) return;
    this.isPlayingSynth = true;
    this.scheduleNextStep();
  }

  public stop(): void {
    this.isPlayingSynth = false;
    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
  }

  public playWishChime(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playBellNote(freq, 0.65, 0.065);
      }, idx * 95);
    });
  }
}

export const romanticAudio = new RomanticAudioController();
