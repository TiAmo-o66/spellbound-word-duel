// Small sounds, synthesised in code (no audio files, no network): a chime
// when a spell lands, a low buzz when the lexicon rejects a word, a thud
// when the Warden strikes. Silent until the player first interacts.
let context = null;

function audio() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
    return context;
  } catch {
    return null;
  }
}

function tone(frequency, seconds, type, gainValue, delay = 0) {
  const ctx = audio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(gainValue, ctx.currentTime + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + seconds);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(ctx.currentTime + delay);
    oscillator.stop(ctx.currentTime + delay + seconds + 0.05);
  } catch {
    // Sound is garnish: a browser that refuses it still plays the duel.
  }
}

export const sound = {
  cast() {
    tone(523, 0.25, 'sine', 0.12);
    tone(784, 0.3, 'sine', 0.1, 0.07);
  },
  invalid() {
    tone(140, 0.25, 'sawtooth', 0.06);
  },
  strike() {
    tone(90, 0.3, 'triangle', 0.14);
  },
  seal() {
    tone(392, 0.2, 'sine', 0.1);
    tone(523, 0.2, 'sine', 0.1, 0.09);
    tone(659, 0.35, 'sine', 0.1, 0.18);
  },
  victory() {
    [523, 659, 784, 1047].forEach((frequency, i) => tone(frequency, 0.35, 'sine', 0.1, i * 0.11));
  },
};
