// Web Audio API Procedural Sound Engine & Chiptune / Synthwave BGM Generator
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// 1. Retro UI Click SFX
export function playClickSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08); // A5

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.09);
  } catch (e) {}
}

// 2. Minecraft-style Walking Footstep SFX
export function playFootstepSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    // Filtered noise burst simulating grass / stone footstep
    const bufferSize = ctx.sampleRate * 0.08;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320 + Math.random() * 100, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(ctx.currentTime);
  } catch (e) {}
}

// 3. Game Launch / Power Up SFX
export function playLaunchSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [440, 554.37, 659.25, 880]; // A Major Arpeggio
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);

      gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.06 + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.06);
      osc.stop(ctx.currentTime + idx * 0.06 + 0.15);
    });
  } catch (e) {}
}

// 4. Procedural Synthwave Chiptune Background Music Generator
class SynthwaveBGMPlayer {
  constructor() {
    this.isPlaying = false;
    this.timer = null;
    this.step = 0;
    this.bpm = 120;
    this.masterGain = null;
    this.listeners = new Set();
  }

  subscribe(listener) {
    if (!this.listeners) this.listeners = new Set();
    this.listeners.add(listener);
    // Immediately call listener with current state
    try {
      listener(this.isPlaying);
    } catch (e) {}
    return () => {
      if (this.listeners) this.listeners.delete(listener);
    };
  }

  notify() {
    if (this.listeners) {
      this.listeners.forEach((fn) => {
        try {
          fn(this.isPlaying);
        } catch (e) {}
      });
    }
  }

  start() {
    if (this.isPlaying) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    this.isPlaying = true;
    this.notify();
    this.step = 0;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.12, ctx.currentTime);
    this.masterGain.connect(ctx.destination);

    // Bassline synthwave chords progression in A minor: Am - F - C - G
    const bassline = [
      110, 110, 110, 110,  // A2
      87.31, 87.31, 87.31, 87.31, // F2
      130.81, 130.81, 130.81, 130.81, // C3
      98, 98, 98, 98, // G2
    ];

    // Melodic arpeggio synth
    const melody = [
      440, 523.25, 659.25, 523.25, // A C E C
      349.23, 440, 523.25, 440,    // F A C A
      523.25, 659.25, 783.99, 659.25, // C E G E
      392, 493.88, 587.33, 493.88  // G B D B
    ];

    const stepDuration = 60 / this.bpm / 2; // 16th notes

    this.timer = setInterval(() => {
      if (!this.isPlaying) return;
      const now = ctx.currentTime;
      const currentStep = this.step % 16;

      // 1. Bass synth
      const bassFreq = bassline[currentStep];
      if (bassFreq) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(bassFreq, now);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, now);

        g.gain.setValueAtTime(0.2, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 0.9);

        osc.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + stepDuration);
      }

      // 2. Chiptune melody note
      if (currentStep % 2 === 0) {
        const melFreq = melody[currentStep];
        const mOsc = ctx.createOscillator();
        const mGain = ctx.createGain();
        mOsc.type = 'triangle';
        mOsc.frequency.setValueAtTime(melFreq, now);

        mGain.gain.setValueAtTime(0.12, now);
        mGain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 1.5);

        mOsc.connect(mGain);
        mGain.connect(this.masterGain);

        mOsc.start(now);
        mOsc.stop(now + stepDuration * 1.6);
      }

      // 3. Subtle Hi-hat tick
      if (currentStep % 2 === 1) {
        const hBuf = ctx.createBuffer(1, ctx.sampleRate * 0.02, ctx.sampleRate);
        const hData = hBuf.getChannelData(0);
        for (let i = 0; i < hData.length; i++) {
          hData[i] = Math.random() * 2 - 1;
        }
        const hSrc = ctx.createBufferSource();
        hSrc.buffer = hBuf;

        const hFilter = ctx.createBiquadFilter();
        hFilter.type = 'highpass';
        hFilter.frequency.setValueAtTime(7000, now);

        const hGain = ctx.createGain();
        hGain.gain.setValueAtTime(0.04, now);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

        hSrc.connect(hFilter);
        hFilter.connect(hGain);
        hGain.connect(this.masterGain);
        hSrc.start(now);
      }

      this.step++;
    }, stepDuration * 1000);
  }

  stop() {
    this.isPlaying = false;
    this.notify();
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }
}

export const bgmPlayer = new SynthwaveBGMPlayer();

