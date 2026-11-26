// A small hand-rolled terrain renderer: sea, islands, a runway and target rings.
// Everything is projected from world coordinates by palette.project.
import { C, VIEW, project, terrainAt } from './palette.js';

export const RUNWAY = { x: 260, y: 420, heading: 0.12, length: 250, width: 28 };
export const RINGS = [
  { x: 260, y: 160, z: 95, name: 'REEF DROP' },
  { x: -180, y: 600, z: 125, name: 'RIDGE DROP' },
  { x: 640, y: 720, z: 110, name: 'HARBOR DROP' },
];

const CELL = 74;
const RADIUS = 11;

function shade(h) {
  if (h < -6) return C.seaDeep;
  if (h < 0) return C.sea;
  if (h < 6) return C.sand;
  if (h < 20) return C.grass;
  if (h < 34) return C.grassHi;
  if (h < 48) return C.rock;
  return C.snow;
}

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  g.addColorStop(0, C.skyTop);
  g.addColorStop(0.55, C.skyMid);
  g.addColorStop(1, C.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.horizon + 90);
  ctx.fillStyle = C.sea;
  ctx.fillRect(0, VIEW.horizon, VIEW.w, VIEW.h - VIEW.horizon);
  // A low sun and a few soft clouds give the sky a direction.
  ctx.fillStyle = 'rgba(255,214,150,0.55)';
  ctx.beginPath(); ctx.arc(VIEW.w * 0.74, VIEW.horizon - 58, 34, 0, 7); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 271 + t * 3) % (VIEW.w + 300)) - 150;
    const cy = 120 + i * 27;
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 92, 13, 0, 0, 7);
    ctx.ellipse(cx + 44, cy - 8, 58, 11, 0, 0, 7);
    ctx.fill();
  }
}

function quad(ctx, pts, fill) {
  if (pts.some((p) => !p)) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,24,38,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function ground(ctx, cam) {
  const gx = Math.round(cam.x / CELL) * CELL;
  const gy = Math.round(cam.y / CELL) * CELL;
  const cells = [];
  for (let j = -RADIUS; j <= RADIUS; j++) {
    for (let i = -RADIUS; i <= RADIUS; i++) {
      const x0 = gx + i * CELL, y0 = gy + j * CELL;
      const x1 = x0 + CELL, y1 = y0 + CELL;
      const corners = [
        [x0, y0], [x1, y0], [x1, y1], [x0, y1],
      ];
      const pts = corners.map(([x, y]) => project(cam, x, y, terrainAt(x, y)));
      if (pts.some((p) => !p)) continue;
      const depth = pts.reduce((s, p) => s + p.d, 0) / 4;
      const h = corners.reduce((s, [x, y]) => s + terrainAt(x, y), 0) / 4;
      cells.push({ pts, depth, h });
    }
  }
  cells.sort((a, b) => b.depth - a.depth);
  cells.forEach((c) => quad(ctx, c.pts, shade(c.h)));
}

function runway(ctx, cam) {
  const rx = RUNWAY.x, ry = RUNWAY.y;
  const c = Math.cos(RUNWAY.heading), s = Math.sin(RUNWAY.heading);
  const local = (along, across) => [rx + along * s + across * c, ry + along * c - across * s];
  const half = RUNWAY.width / 2;
  const corners = [
    local(-RUNWAY.length / 2, -half), local(RUNWAY.length / 2, -half),
    local(RUNWAY.length / 2, half), local(-RUNWAY.length / 2, half),
  ].map(([x, y]) => project(cam, x, y, 5.5));
  if (corners.some((p) => !p)) return;
  quad(ctx, corners, '#494f57');
  for (let a = -RUNWAY.length / 2 + 18; a < RUNWAY.length / 2 - 10; a += 34) {
    const p1 = project(cam, ...local(a, 0), 6);
    const p2 = project(cam, ...local(a + 16, 0), 6);
    if (!p1 || !p2) continue;
    ctx.strokeStyle = C.cream; ctx.lineWidth = Math.max(1, 3 * p1.s * 2);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
  }
}

function ringMarker(ctx, cam, ring, active, t) {
  const base = project(cam, ring.x, ring.y, terrainAt(ring.x, ring.y) + 4);
  const center = project(cam, ring.x, ring.y, ring.z);
  if (!base || !center) return;
  const r = Math.max(6, center.s * 46);
  ctx.save();
  ctx.strokeStyle = active ? C.gold : 'rgba(255,200,87,0.45)';
  ctx.lineWidth = active ? 5 : 2;
  ctx.beginPath(); ctx.ellipse(center.x, center.y, r, r * 0.42, 0, 0, 7); ctx.stroke();
  if (active) {
    ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 5);
    ctx.beginPath(); ctx.ellipse(center.x, center.y, r * 1.35, r * 0.58, 0, 0, 7); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.setLineDash([6, 8]);
  ctx.strokeStyle = active ? C.gold : 'rgba(255,200,87,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(center.x, center.y); ctx.lineTo(base.x, base.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function activeRingIndex(mission) {
  return Math.floor(mission / 2) % RINGS.length;
}

export function isLanding(mission) {
  return mission % 2 === 1;
}

export function drawWorld(ctx, cam, state, t) {
  sky(ctx, t);
  ground(ctx, cam);
  runway(ctx, cam);
  const active = activeRingIndex(state.mission);
  RINGS.forEach((r, i) => ringMarker(ctx, cam, r, !isLanding(state.mission) && i === active, t));
}
