class RpgAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private readonly melody = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23];

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "triangle",
    volume = 0.08,
    delay = 0
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  public play(sfx: "slash" | "hit" | "pickup" | "levelup" | "coin" | "talk") {
    switch (sfx) {
      case "slash":
        this.playTone(520, 0.11, "triangle", 0.09);
        break;
      case "hit":
        this.playTone(140, 0.14, "square", 0.07);
        break;
      case "talk":
        this.playTone(660, 0.05, "sine", 0.06);
        break;
      case "coin":
        this.playTone(880, 0.08, "sine", 0.07, 0);
        this.playTone(1174, 0.12, "sine", 0.07, 0.08);
        break;
      case "pickup":
        this.playTone(587, 0.08, "triangle", 0.08, 0);
        this.playTone(880, 0.12, "triangle", 0.08, 0.08);
        break;
      case "levelup":
        this.playTone(523, 0.1, "triangle", 0.09, 0);
        this.playTone(659, 0.1, "triangle", 0.09, 0.1);
        this.playTone(784, 0.1, "triangle", 0.09, 0.2);
        this.playTone(1046, 0.24, "triangle", 0.1, 0.3);
        break;
    }
  }

  public startBgm() {
    if (this.bgmTimer !== null) return;
    this.ensureContext();
    this.bgmTimer = window.setInterval(() => {
      if (this.muted) return;
      const note = this.melody[this.bgmStep % this.melody.length];
      this.playTone(note, 0.38, "triangle", 0.028);
      this.bgmStep += 1;
    }, 460);
  }

  public stopBgm() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const rpgAudio = new RpgAudioEngine();
