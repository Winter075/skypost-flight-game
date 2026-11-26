// Engine hum, drop chime and a dull thump for rough landings. All synthesized.
let context = null;
let engine = null;
let engineGain = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  if (engineGain && context) engineGain.gain.value = muted ? 0 : 0.035;
  return muted;
}

function ac() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) context = new AC();
    if (context) {
      engine = context.createOscillator();
      engine.type = 'sawtooth';
      engine.frequency.value = 70;
      engineGain = context.createGain();
      engineGain.gain.value = muted ? 0 : 0.035;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      engine.connect(filter).connect(engineGain).connect(context.destination);
      engine.start();
    }
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

export function engineNote(state) {
  const c = ac();
  if (!c || !engine) return;
  engine.frequency.setTargetAtTime(58 + state.throttle * 130, c.currentTime, 0.08);
}

function tone(freq, ms, type = 'sine', volume = 0.07) {
  const c = ac();
  if (!c || muted) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  g.gain.setValueAtTime(volume, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + ms / 1000);
  o.connect(g).connect(c.destination);
  o.start(); o.stop(c.currentTime + ms / 1000 + 0.02);
}

export const sound = {
  chime: () => { tone(660, 150); setTimeout(() => tone(880, 220), 110); },
  miss: () => tone(150, 300, 'square', 0.05),
};
