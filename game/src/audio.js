// Generated WebAudio sound: engine hum that tracks speed, item chimes,
// drift sparks, drone buzz and a finish fanfare. No audio files.
export function createAudio() {
  let ctx = null, engineOsc = null, engineGain = null, muted = false;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      engineOsc = ctx.createOscillator();
      engineGain = ctx.createGain();
      engineOsc.type = 'sawtooth';
      engineGain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 900;
      engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
      engineOsc.start();
      return true;
    } catch (e) { return false; }
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; if (engineGain) engineGain.gain.value = 0; return muted; },
    get muted() { return muted; },
    engine(speedRatio, boosting) {
      if (!ctx || muted) return;
      engineOsc.frequency.value = 55 + speedRatio * 165 + (boosting ? 40 : 0);
      engineGain.gain.value = 0.015 + speedRatio * 0.035;
    },
    silence() { if (engineGain) engineGain.gain.value = 0; },
    countdown(final) { tone(final ? 880 : 440, final ? 0.5 : 0.18, 'square', 0.09); },
    pickup() { tone(660, 0.09, 'square', 0.07); setTimeout(() => tone(990, 0.12, 'square', 0.07), 70); },
    boost() { tone(300, 0.35, 'sawtooth', 0.06, 900); },
    hit() { tone(220, 0.3, 'triangle', 0.1, 70); },
    lap(final) { tone(final ? 784 : 587, 0.16, 'square', 0.08); setTimeout(() => tone(final ? 1046 : 880, 0.22, 'square', 0.08), 130); },
    fanfare(win) {
      const notes = win ? [523, 659, 784, 1046] : [392, 349, 311, 262];
      notes.forEach((n, i) => setTimeout(() => tone(n, 0.34, 'square', 0.09), i * 170));
    },
  };
}
