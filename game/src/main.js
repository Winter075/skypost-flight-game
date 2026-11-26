// Boot Skypost: read the pilot's keys, step the flight model, draw the world.
import { VIEW, cameraFor } from './palette.js';
import { drawWorld } from './terrain.js';
import { drawAircraft } from './aircraft.js';
import { drawInstruments } from './instruments.js';
import { initialState, start, update } from './physics.js';
import { engineNote, toggleMute } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const state = initialState();
const held = new Set();

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  held.add(k);
  const t = performance.now() / 1000;
  if (k === 'enter') {
    if (state.phase === 'title' || state.phase === 'over') start(state);
  } else if (k === 'm') {
    toggleMute();
  }
  if (['enter', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
});
window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => held.clear());

canvas.addEventListener('click', () => {
  if (state.phase === 'title' || state.phase === 'over') start(state);
});

function input() {
  const has = (...ks) => ks.some((k) => held.has(k));
  return {
    pitch: (has('w', 'arrowup') ? 1 : 0) - (has('s', 'arrowdown') ? 1 : 0),
    roll: (has('d', 'arrowright') ? 1 : 0) - (has('a', 'arrowleft') ? 1 : 0),
    throttle: (has('e') ? 1 : 0) - (has('q') ? 1 : 0),
  };
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  update(state, input(), dt, t);
  engineNote(state);
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawWorld(ctx, cameraFor(state), state, t);
  drawAircraft(ctx, state, t);
  drawInstruments(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
