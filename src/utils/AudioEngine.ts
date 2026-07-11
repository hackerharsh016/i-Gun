let audioCtx: AudioContext | null = null;
let gunBuffer: AudioBuffer | null = null;

function getContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function createNoiseBuffer(ctx: AudioContext, duration: number) {
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export const AudioEngine = {
  init: () => {
    getContext();
    AudioEngine.loadGunSound();
    AudioEngine.startRainHum();
    AudioEngine.startBreathing();
  },

  loadGunSound: async () => {
    try {
      const response = await fetch('/ak47.mp3');
      const arrayBuffer = await response.arrayBuffer();
      const ctx = getContext();
      gunBuffer = await ctx.decodeAudioData(arrayBuffer);
    } catch (e) {
      console.error("Failed to load gun sound", e);
    }
  },

  startBreathing: () => {
    try {
      const ctx = getContext();
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 4.0);
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 500;

      const gain = ctx.createGain();
      gain.gain.value = 0.1;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.3; 
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.15; 
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch (e) {}
  },

  startRainHum: () => {
    try {
      const ctx = getContext();
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 5.0);
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1000;
      const gain = ctx.createGain();
      gain.gain.value = 0.2;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch (e) {}
  },

  playGunshot: () => {
    try {
      if (!gunBuffer) return;
      const ctx = getContext();
      const t = ctx.currentTime;

      const source = ctx.createBufferSource();
      source.buffer = gunBuffer;

      source.playbackRate.value = 0.95 + Math.random() * 0.1;

      const master = ctx.createGain();
      master.gain.value = 1.0;

      source.connect(master);
      master.connect(ctx.destination);
      source.start(t);

    } catch (e) {}
  },

  playEmptyClick: () => {
    try {
      const ctx = getContext();
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(2500, t);
      osc.frequency.exponentialRampToValueAtTime(1000, t + 0.03);
      gain.gain.setValueAtTime(0.6, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    } catch (e) {}
  },

  playReload: () => {
    try {
      const ctx = getContext();

      setTimeout(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }, 200);

      setTimeout(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.6, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }, 800);

      setTimeout(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.8, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }, 1200);
    } catch (e) {}
  },

  playFootstep: () => {
    try {
      const ctx = getContext();
      const t = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.1);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);

      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 0.1);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 800;
      filter.Q.value = 1.0;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.4, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(t);

      const scatter = ctx.createBufferSource();
      scatter.buffer = createNoiseBuffer(ctx, 0.15);
      const sFilter = ctx.createBiquadFilter();
      sFilter.type = 'highpass';
      sFilter.frequency.value = 4000;
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0, t);
      sGain.gain.linearRampToValueAtTime(0.15, t + 0.02);
      sGain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
      scatter.connect(sFilter);
      sFilter.connect(sGain);
      sGain.connect(ctx.destination);
      scatter.start(t);

    } catch (e) {}
  }
};
