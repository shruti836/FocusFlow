// Plays a quick 3-note chime using Web Audio API when a timer finishes
export function playChime(mode = "focus") {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  const ctx = new AudioContextClass();
  const freqs = mode === "focus" ? [523.25, 659.25, 783.99] : [659.25, 523.25];

  freqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startTime = ctx.currentTime + i * 0.14;

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.12, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.36);
  });
}

export const BEAT_MODES = {
  off: { label: "Off", base: 0, diff: 0, note: "Silent" },
  alpha: { label: "Alpha 10Hz", base: 200, diff: 10, note: "Chill reading flow" },
  beta: { label: "Beta 16Hz", base: 200, diff: 16, note: "Coding & problem solving" },
  gamma: { label: "Gamma 40Hz", base: 220, diff: 40, note: "High focus sprint" },
};

// Generates stereo binaural beats (left ear = base Hz, right ear = base + diff Hz)
class BinauralPlayer {
  constructor() {
    this.ctx = null;
    this.leftOsc = null;
    this.rightOsc = null;
    this.gainNode = null;
    this.playing = false;
  }

  play(modeKey = "beta", volume = 0.08) {
    const config = BEAT_MODES[modeKey];
    if (!config || modeKey === "off") {
      this.stop();
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!this.ctx) {
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    // Update pitch smoothly if already running
    if (this.playing && this.leftOsc && this.rightOsc) {
      const now = this.ctx.currentTime;
      this.leftOsc.frequency.setTargetAtTime(config.base, now, 0.08);
      this.rightOsc.frequency.setTargetAtTime(config.base + config.diff, now, 0.08);
      this.updateVolume(volume);
      return;
    }

    const now = this.ctx.currentTime;
    this.leftOsc = this.ctx.createOscillator();
    this.rightOsc = this.ctx.createOscillator();

    // Pan hard left (-1) and hard right (+1) so headphones get separate tones
    const panLeft = this.ctx.createStereoPanner();
    const panRight = this.ctx.createStereoPanner();
    panLeft.pan.value = -1;
    panRight.pan.value = 1;

    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(0.0001, now);
    this.gainNode.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.5);

    this.leftOsc.type = "sine";
    this.rightOsc.type = "sine";
    this.leftOsc.frequency.setValueAtTime(config.base, now);
    this.rightOsc.frequency.setValueAtTime(config.base + config.diff, now);

    this.leftOsc.connect(panLeft).connect(this.gainNode);
    this.rightOsc.connect(panRight).connect(this.gainNode);
    this.gainNode.connect(this.ctx.destination);

    this.leftOsc.start(now);
    this.rightOsc.start(now);
    this.playing = true;
  }

  updateVolume(volume) {
    if (!this.ctx || !this.gainNode || !this.playing) return;
    this.gainNode.gain.setTargetAtTime(Math.max(0.0001, volume), this.ctx.currentTime, 0.08);
  }

  stop() {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime;
    const gain = this.gainNode;
    const l = this.leftOsc;
    const r = this.rightOsc;

    this.playing = false;
    this.leftOsc = null;
    this.rightOsc = null;
    this.gainNode = null;

    if (gain) {
      gain.gain.setTargetAtTime(0.0001, now, 0.1);
    }
    setTimeout(() => {
      try {
        l?.stop();
        r?.stop();
        l?.disconnect();
        r?.disconnect();
      } catch (err) {
        // node already stopped
      }
    }, 300);
  }
}

export const binauralPlayer = new BinauralPlayer();