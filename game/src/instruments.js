// The glass-panel view: airspeed and altitude tapes, compass, fuel, horizon,
// mission cue and the short flashes that tell the pilot what just happened.
import { C, FONT, rr, label } from './palette.js';
import { RINGS, RUNWAY, activeRingIndex, isLanding } from './terrain.js';

function tape(ctx, x, title, value, unit, tint) {
  rr(ctx, x, 22, 176, 92, 10, 'rgba(12,20,34,0.78)', C.cyan, 2);
  label(ctx, title, x + 12, 40, 15, C.cyan);
  label(ctx, String(value), x + 12, 78, 40, tint);
  label(ctx, unit, x + 116, 86, 15, C.cyan);
}

function compass(ctx, state) {
  const deg = ((state.heading * 180 / Math.PI) % 360 + 360) % 360;
  rr(ctx, 500, 636, 280, 64, 10, 'rgba(12,20,34,0.78)', C.cyan, 2);
  label(ctx, `${Math.round(deg).toString().padStart(3, '0')}°`, 640, 666, 30, C.cream, 'center');
  const marks = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  marks.forEach((m, i) => {
    const x = 514 + i * 36;
    label(ctx, m, x, 688, 12, Math.abs(Math.round(deg / 45) % 8) === i ? C.gold : '#8fa6bd', 'center');
  });
}

function horizon(ctx, state) {
  ctx.save();
  ctx.beginPath(); ctx.arc(640, 150, 54, 0, 7);
  ctx.fillStyle = 'rgba(12,20,34,0.72)'; ctx.fill();
  ctx.clip();
  ctx.translate(640, 150); ctx.rotate(-state.roll * 0.55);
  ctx.fillStyle = '#3d6f9b'; ctx.fillRect(-70, -70, 140, 70);
  ctx.fillStyle = '#8a623f'; ctx.fillRect(-70, 0, 140, 70);
  ctx.strokeStyle = C.cream; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(640, 150, 54, 0, 7); ctx.stroke();
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.moveTo(620, 150); ctx.lineTo(632, 150); ctx.moveTo(648, 150); ctx.lineTo(660, 150); ctx.stroke();
}

function targetArrow(ctx, state) {
  const run = isLanding(state.mission) ? RUNWAY : RINGS[activeRingIndex(state.mission)];
  const dx = run.x - state.x, dy = run.y - state.y;
  const bearing = Math.atan2(dx, dy);
  const rel = bearing - state.heading;
  const x = 640 + Math.sin(rel) * 150;
  if (x < 480 || x > 800) return;
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.moveTo(x, 222); ctx.lineTo(x - 9, 206); ctx.lineTo(x + 9, 206); ctx.closePath(); ctx.fill();
}

export function drawInstruments(ctx, state, t) {
  tape(ctx, 24, 'ALTITUDE', Math.max(0, Math.round(state.alt)), 'FT', C.cream);
  tape(ctx, 1080, 'AIRSPEED', Math.round(state.speed), 'KT', C.cream);
  horizon(ctx, state);
  compass(ctx, state);
  targetArrow(ctx, state);

  rr(ctx, 380, 20, 520, 58, 10, 'rgba(12,20,34,0.80)', C.gold, 2);
  const landing = isLanding(state.mission);
  label(ctx, landing ? 'MISSION: LAND AT SKYPOST FIELD' : `MISSION ${state.mission + 1}: FLY THROUGH ${RINGS[activeRingIndex(state.mission)].name}`,
    640, 42, 20, C.gold, 'center');
  label(ctx, `SCORE ${state.score}   ·   ${state.combo}x STREAK`, 640, 65, 14, C.cream, 'center');

  rr(ctx, 24, 628, 300, 72, 10, 'rgba(12,20,34,0.78)', C.cyan, 2);
  label(ctx, 'FUEL', 40, 648, 14, C.cyan);
  rr(ctx, 82, 641, 220, 14, 6, '#253145');
  rr(ctx, 82, 641, 220 * Math.max(0, state.fuel) / 100, 14, 6, state.fuel < 25 ? C.red : C.green);
  label(ctx, 'HULL', 40, 678, 14, C.cyan);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < 4 - state.damage ? C.green : C.red;
    ctx.fillRect(82 + i * 56, 670, 46, 15);
  }

  rr(ctx, 960, 628, 296, 72, 10, 'rgba(12,20,34,0.78)', C.cyan, 2);
  label(ctx, 'THROTTLE', 976, 650, 14, C.cyan);
  rr(ctx, 1062, 642, 180, 14, 6, '#253145');
  rr(ctx, 1062, 642, 180 * state.throttle, 14, 6, state.throttle > 0.85 ? C.gold : C.green);
  label(ctx, 'Q / E', 1120, 680, 13, '#9fb4cb', 'center');

  if (state.flash && t - state.flash.at < 1.6) {
    ctx.globalAlpha = Math.min(1, (1.6 - (t - state.flash.at)) / 0.4);
    label(ctx, state.flash.text, 640, 330, 52, state.flash.good ? C.green : C.red, 'center');
    ctx.globalAlpha = 1;
  }

  if (state.phase === 'title') {
    ctx.fillStyle = 'rgba(9,16,28,0.66)'; ctx.fillRect(0, 0, 1280, 720);
    rr(ctx, 280, 190, 720, 330, 18, 'rgba(18,28,46,0.95)', C.gold, 4);
    label(ctx, 'SKYPOST', 640, 262, 62, C.gold, 'center');
    label(ctx, 'Fly the mail. Thread the rings. Put her down in one piece.', 640, 322, 22, C.cream, 'center');
    label(ctx, 'W/S pitch   A/D roll   Q/E throttle   ENTER start   M mute', 640, 376, 18, '#b9c9dc', 'center');
    label(ctx, 'PRESS ENTER TO START YOUR SORTIE', 640, 450, 22, C.green, 'center');
  }
  if (state.phase === 'over') {
    ctx.fillStyle = 'rgba(9,16,28,0.75)'; ctx.fillRect(0, 0, 1280, 720);
    rr(ctx, 340, 220, 600, 270, 18, 'rgba(18,28,46,0.95)', C.red, 4);
    label(ctx, state.reason ?? 'SORTIE ENDED', 640, 288, 44, C.red, 'center');
    label(ctx, `${state.score} points  ·  ${state.deliveries} deliveries`, 640, 356, 24, C.cream, 'center');
    label(ctx, 'PRESS ENTER TO FLY AGAIN', 640, 430, 20, C.gold, 'center');
  }
}
