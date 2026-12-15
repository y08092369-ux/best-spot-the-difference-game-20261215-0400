// Synthesized WebAudio sound: soft chimes for a find, a low buzz for a
// wrong tap, a sparkle for a hint and a little fanfare for a finished
// scene. No audio files; everything is oscillators and gain envelopes.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, delay, dur, type = 'sine', vol = 0.16, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() { ensure(); },
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    click() { tone(660, 0, 0.08, 'triangle', 0.08); },
    found(combo = 0) {
      const base = 659 * Math.pow(1.059, Math.min(combo, 6));
      tone(base, 0, 0.22, 'sine', 0.18);
      tone(base * 1.25, 0.07, 0.26, 'sine', 0.16);
      tone(base * 1.5, 0.14, 0.34, 'triangle', 0.14);
    },
    wrong() { tone(196, 0, 0.24, 'sawtooth', 0.07, 147); },
    hint() {
      tone(1175, 0, 0.18, 'sine', 0.12);
      tone(1568, 0.09, 0.24, 'sine', 0.1);
    },
    win() {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.16));
      tone(1319, 0.82, 0.7, 'sine', 0.14);
    },
  };
}
