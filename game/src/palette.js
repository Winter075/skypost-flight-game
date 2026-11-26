// Shared colours, text and the small perspective camera used by the terrain view.
export const C = {
  skyTop: '#1a3557', skyMid: '#4b7fa6', skyLow: '#d7b98c',
  sea: '#2e6c86', seaDeep: '#1d4d66', seaHi: '#63a4b5',
  sand: '#d9c390', grass: '#6c9a62', grassHi: '#87b26f',
  rock: '#7c7c72', snow: '#e8ece6',
  ink: '#15202e', cream: '#fff5df', gold: '#ffc857',
  cyan: '#6fe0d6', green: '#7ee08a', red: '#ff7a6e', white: '#ffffff',
};

export const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

export function label(ctx, text, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function rr(ctx, x, y, w, h, r, fill, stroke, lw = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export const VIEW = { w: 1280, h: 720, horizon: 292, focal: 620 };

// World x is east, y is north, z is altitude. Camera sits behind and above the
// aircraft; points are rotated into its frame and pushed through a pinhole.
export function project(cam, wx, wy, wz) {
  const dx = wx - cam.x;
  const dy = wy - cam.y;
  const right = dx * Math.cos(cam.heading) - dy * Math.sin(cam.heading);
  const forward = dx * Math.sin(cam.heading) + dy * Math.cos(cam.heading);
  if (forward < 2) return null;
  const scale = VIEW.focal / forward;
  return {
    x: VIEW.w / 2 + right * scale,
    y: VIEW.horizon + (cam.z - wz) * scale,
    s: scale,
    d: forward,
  };
}

export function cameraFor(state) {
  return {
    x: state.x - Math.sin(state.heading) * 130,
    y: state.y - Math.cos(state.heading) * 130,
    z: state.alt + 42,
    heading: state.heading,
  };
}

export function terrainAt(x, y) {
  const h = 26 * Math.sin(x / 310) * Math.cos(y / 270)
    + 15 * Math.sin((x + y) / 190)
    + 9 * Math.cos((x - 2 * y) / 130);
  const runwayFlat = Math.abs(x - 260) < 150 && Math.abs(y - 420) < 190;
  return runwayFlat ? Math.max(4, Math.min(h, 6)) : h;
}
