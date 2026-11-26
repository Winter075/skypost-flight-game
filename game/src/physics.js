// Flight model and missions: throttle pays for speed, pitch trades speed for
// height, roll turns the plane, and each sortie alternates a drop and a landing.
import { RINGS, RUNWAY, activeRingIndex, isLanding } from './terrain.js';
import { terrainAt } from './palette.js';
import { sound } from './audio.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function angleDiff(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function flash(state, text, good, t) {
  state.flash = { text, good, at: t };
}

export function initialState() {
  return {
    phase: 'title',
    x: 260, y: -260, alt: 120,
    heading: 0, pitch: 0, roll: 0,
    speed: 95, throttle: 0.55,
    fuel: 100, damage: 0,
    score: 0, combo: 0, deliveries: 0, mission: 0,
    time: 0, flash: null, reason: null,
  };
}

export function start(state) {
  if (state.phase === 'over') Object.assign(state, initialState());
  state.phase = 'play';
}

export function update(state, input, dt, t) {
  if (state.phase !== 'play') return;
  state.time += dt;

  state.throttle = clamp(state.throttle + input.throttle * dt * 0.55, 0, 1);
  state.pitch = clamp(state.pitch + input.pitch * dt * 0.85, -0.45, 0.45);
  state.roll = clamp(state.roll + input.roll * dt * 1.8, -0.9, 0.9);
  if (!input.pitch) state.pitch *= Math.max(0, 1 - dt * 0.35);
  if (!input.roll) state.roll *= Math.max(0, 1 - dt * 1.1);

  state.heading += state.roll * (state.speed / 100) * dt * 0.95;
  const wanted = 32 + state.throttle * 150 - state.pitch * 78;
  state.speed = Math.max(24, state.speed + (wanted - state.speed) * dt * 0.75);
  state.alt += (state.pitch * state.speed * 0.44 - 3.5) * dt;

  state.x += Math.sin(state.heading) * state.speed * dt;
  state.y += Math.cos(state.heading) * state.speed * dt;
  state.fuel = Math.max(0, state.fuel - (0.32 + state.throttle * 1.05) * dt);
  if (state.fuel === 0 && state.throttle > 0) {
    state.throttle = 0;
    flash(state, 'FUEL OUT — GLIDE HOME', false, t);
    sound.miss();
  }

  const floor = terrainAt(state.x, state.y) + 3;
  if (state.alt < floor) {
    state.alt = floor;
    state.damage += 1;
    state.combo = 0;
    state.speed *= 0.55;
    flash(state, state.speed < 55 ? 'HEAVY LANDING!' : 'TERRAIN STRIKE!', false, t);
    sound.miss();
    if (state.damage >= 4) {
      state.phase = 'over';
      state.reason = 'AIRFRAME LOST';
      return;
    }
  }

  if (!isLanding(state.mission)) {
    const ring = RINGS[activeRingIndex(state.mission)];
    const dist = Math.hypot(state.x - ring.x, state.y - ring.y);
    if (dist < 72 && Math.abs(state.alt - ring.z) < 48) {
      state.score += 500 + state.combo * 120;
      state.combo += 1;
      state.deliveries += 1;
      state.mission += 1;
      flash(state, `DROP ${state.deliveries} COMPLETE`, true, t);
      sound.chime();
    }
  } else {
    const dx = state.x - RUNWAY.x;
    const dy = state.y - RUNWAY.y;
    const along = dx * Math.sin(RUNWAY.heading) + dy * Math.cos(RUNWAY.heading);
    const across = dx * Math.cos(RUNWAY.heading) - dy * Math.sin(RUNWAY.heading);
    if (Math.abs(along) < RUNWAY.length / 2 && Math.abs(across) < RUNWAY.width / 2 + 6
        && state.alt < 14 && state.speed < 90 && Math.abs(angleDiff(state.heading, RUNWAY.heading)) < 0.4) {
      state.score += 1200 + state.combo * 200;
      state.combo += 1;
      state.mission += 1;
      state.fuel = Math.min(100, state.fuel + 35);
      flash(state, 'CLEAN LANDING +FUEL', true, t);
      sound.chime();
    }
  }

  if (state.fuel === 0 && state.speed < 26 && state.alt < 16) {
    state.phase = 'over';
    state.reason = 'OUT OF FUEL';
  }
}
