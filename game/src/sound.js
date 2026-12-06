// sound.js — every sound is synthesized with WebAudio: no audio files.
// Rain hisses under everything, the bell rings with real harmonics, and
// the Arunika answers with her horn. Starts on the first click, as
// browsers require, and M or the Sound button silences it.

export function makeSound() {
  let ctx = null;
  let master = null;
  let muted = false;
  let rainGain = null;

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startRain();
    return true;
  }

  function noiseBuffer(seconds) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  function startRain() {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(2);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    rainGain = ctx.createGain();
    rainGain.gain.value = 0.035;
    src.connect(filter).connect(rainGain).connect(master);
    src.start();
  }

  function tone(freq, at, dur, type = 'sine', gain = 0.2, slideTo = null) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g).connect(master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  function noise(at, dur, freq, gain, type = 'lowpass') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(Math.max(0.1, dur));
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(filter).connect(g).connect(master);
    src.start(at);
    src.stop(at + dur + 0.05);
  }

  function bell(at) {
    for (const [mult, gain, dur] of [[1, 0.32, 2.6], [2.02, 0.18, 1.9], [2.94, 0.1, 1.2], [4.2, 0.05, 0.7]]) {
      tone(196 * mult, at, dur, 'sine', gain);
    }
    noise(at, 0.08, 2400, 0.08, 'bandpass');
  }

  function horn(at) {
    tone(98, at, 1.5, 'sawtooth', 0.16);
    tone(147, at, 1.5, 'sawtooth', 0.1);
    tone(196, at, 1.4, 'triangle', 0.08);
  }

  const SOUNDS = {
    click: (at) => tone(620, at, 0.07, 'triangle', 0.12),
    pickup: (at) => { tone(523, at, 0.12, 'triangle', 0.16); tone(784, at + 0.08, 0.16, 'triangle', 0.16); },
    unlock: (at) => { noise(at, 0.06, 3000, 0.1, 'bandpass'); tone(340, at + 0.05, 0.1, 'square', 0.08); tone(520, at + 0.13, 0.14, 'triangle', 0.14); },
    thunk: (at) => tone(120, at, 0.16, 'sine', 0.3, 60),
    pour: (at) => { noise(at, 0.7, 700, 0.16); tone(240, at + 0.1, 0.5, 'sine', 0.05, 170); },
    match: (at) => { noise(at, 0.18, 3500, 0.2, 'highpass'); noise(at + 0.16, 0.5, 1200, 0.1); tone(880, at + 0.2, 0.4, 'sine', 0.05); },
    creak: (at) => tone(90, at, 0.4, 'sawtooth', 0.1, 140),
    crank: (at) => {
      for (let i = 0; i < 7; i += 1) noise(at + i * 0.11, 0.05, 1800, 0.12, 'bandpass');
      tone(392, at + 0.8, 0.5, 'triangle', 0.12);
      tone(587, at + 0.95, 0.7, 'triangle', 0.12);
    },
    bell: (at) => { bell(at); bell(at + 0.85); },
    horn: (at) => { horn(at); horn(at + 1.7); },
    door: (at) => { tone(180, at, 0.12, 'sine', 0.14, 120); noise(at + 0.1, 0.08, 900, 0.08); },
    radio: (at) => { noise(at, 0.35, 2200, 0.1, 'bandpass'); tone(1200, at + 0.3, 0.08, 'sine', 0.06); },
    thunder: (at) => { noise(at, 1.6, 160, 0.22); tone(55, at, 1.4, 'sine', 0.12, 38); },
    win: (at) => {
      for (const [i, freq] of [392, 494, 587, 784].entries()) tone(freq, at + i * 0.16, 0.6, 'triangle', 0.14);
      horn(at + 0.7);
    },
  };

  return {
    play(name) {
      if (muted || !ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
      const fn = SOUNDS[name];
      if (fn) fn(ctx.currentTime + 0.01);
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    get muted() { return muted; },
  };
}
