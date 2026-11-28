// audio.js — tiny WebAudio synth for Turkey Run: no audio files, all bleeps made live.
export function makeAudio() {
  let ctx = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.22;
        master.connect(ctx.destination);
      } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol || 0.5, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, vol, low) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = low || 900;
    const g = c.createGain();
    g.gain.setValueAtTime(vol || 0.4, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    jump() { tone(420, 0.14, 'square', 0.25, 760); },
    corn() { tone(880, 0.07, 'sine', 0.4); setTimeout(() => tone(1320, 0.09, 'sine', 0.35), 60); },
    feather() { tone(660, 0.1, 'triangle', 0.4, 990); setTimeout(() => tone(990, 0.12, 'triangle', 0.35, 1480), 80); },
    pie() { tone(523, 0.12, 'sine', 0.4); setTimeout(() => tone(659, 0.12, 'sine', 0.4), 100); setTimeout(() => tone(784, 0.18, 'sine', 0.4), 200); },
    thud() { noiseBurst(0.18, 0.5, 500); tone(140, 0.16, 'sine', 0.5, 60); },
    gobble() {
      // A turkey gobble: three fast descending blips.
      [520, 430, 350].forEach((f, i) => setTimeout(() => tone(f, 0.09, 'sawtooth', 0.22, f * 0.7), i * 90));
    },
    stomp() { tone(90, 0.1, 'sine', 0.45, 55); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.4), i * 140));
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sawtooth', 0.25), i * 170));
    },
    knife() { tone(1400, 0.2, 'sine', 0.15, 300); },
  };
}
