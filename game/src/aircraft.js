// The player's courier plane, drawn from behind: built-up shape, shading,
// spinning prop and control surfaces that answer roll and pitch.
import { C } from './palette.js';

export function drawAircraft(ctx, state, t) {
  const x = 640 + state.roll * 120;
  const y = 560 - state.pitch * 150;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(state.roll * 0.55);
  ctx.scale(1, 0.96);

  ctx.beginPath(); ctx.ellipse(0, 86, 120, 18, 0, 0, 7);
  ctx.fillStyle = 'rgba(10,20,34,0.20)'; ctx.fill();

  // Wings: a wide, tapered planform with a painted stripe.
  ctx.beginPath();
  ctx.moveTo(-18, -12); ctx.lineTo(-152, 20); ctx.lineTo(-168, 42);
  ctx.lineTo(-28, 30); ctx.lineTo(28, 30); ctx.lineTo(168, 42);
  ctx.lineTo(152, 20); ctx.lineTo(18, -12); ctx.closePath();
  ctx.fillStyle = '#e8d9ad'; ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = C.red;
  ctx.beginPath(); ctx.moveTo(-150, 26); ctx.lineTo(-60, 17); ctx.lineTo(-66, 26); ctx.lineTo(-158, 36); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(150, 26); ctx.lineTo(60, 17); ctx.lineTo(66, 26); ctx.lineTo(158, 36); ctx.closePath(); ctx.fill();

  // Fuselage seen from behind: rounded tail, narrowing toward the nose.
  ctx.beginPath();
  ctx.moveTo(-30, 54); ctx.quadraticCurveTo(-34, 6, -19, -44);
  ctx.lineTo(19, -44); ctx.quadraticCurveTo(34, 6, 30, 54);
  ctx.quadraticCurveTo(0, 70, -30, 54); ctx.closePath();
  ctx.fillStyle = '#e9824c'; ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#c46438';
  ctx.beginPath(); ctx.moveTo(-30, 54); ctx.quadraticCurveTo(0, 70, 30, 54);
  ctx.quadraticCurveTo(0, 58, -30, 54); ctx.fill();

  // Tailplane and fin.
  ctx.beginPath(); ctx.moveTo(-66, 62); ctx.lineTo(-16, 46); ctx.lineTo(16, 46); ctx.lineTo(66, 62);
  ctx.lineTo(16, 68); ctx.lineTo(-16, 68); ctx.closePath();
  ctx.fillStyle = '#d9cba5'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 50); ctx.lineTo(0, 14); ctx.lineTo(9, 50); ctx.closePath();
  ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();

  // Cockpit glass with a warm glint; these are the "instruments lit" behind the pilot.
  ctx.beginPath(); ctx.ellipse(0, -26, 15, 19, 0, 0, 7);
  ctx.fillStyle = '#27445e'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,232,178,0.55)';
  ctx.beginPath(); ctx.ellipse(-5, -32, 4, 7, -0.4, 0, 7); ctx.fill();

  // Propeller disc, only visible when the engine is running.
  const spin = t * (14 + state.throttle * 26);
  ctx.globalAlpha = 0.20 + state.throttle * 0.18;
  ctx.fillStyle = C.cream;
  ctx.beginPath(); ctx.ellipse(0, -52, 46 + Math.sin(spin) * 3, 8, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = C.cream; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, -58); ctx.stroke();

  // Navigation lights.
  const blink = Math.sin(t * 6) > 0;
  ctx.fillStyle = blink ? C.green : '#3f6b4d';
  ctx.beginPath(); ctx.arc(-160, 38, 5, 0, 7); ctx.fill();
  ctx.fillStyle = blink ? '#4d7f9a' : C.red;
  ctx.beginPath(); ctx.arc(160, 38, 5, 0, 7); ctx.fill();
  ctx.restore();
}
