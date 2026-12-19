// Terrain: sky, mountains, river, coast fields, town and trees in perspective.
function seeded(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

export function drawSkyTerrain(ctx, w, h, s, t) {
  const horizon = h * 0.46 + s.pitch * h * 0.16;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#274b7a'); sky.addColorStop(0.55, '#7fb2d9'); sky.addColorStop(1, '#f6c98b');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon + 2);

  // Low sun with a warm halo.
  const sunX = w * 0.78 - s.x * 0.04, sunY = horizon - h * 0.24;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  halo.addColorStop(0, 'rgba(255,236,180,0.95)'); halo.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, 7); ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 9; i++) {
    const cx = ((seeded(i + 3) * w * 1.4 - s.z * 0.12 - t * 4) % (w + 260) + w + 260) % (w + 260) - 130;
    const cy = 36 + seeded(i + 20) * horizon * 0.55, sc = 0.6 + seeded(i) * 0.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58 * sc, 17 * sc, 0, 0, 7);
    ctx.ellipse(cx + 34 * sc, cy + 5, 42 * sc, 14 * sc, 0, 0, 7);
    ctx.ellipse(cx - 38 * sc, cy + 6, 40 * sc, 13 * sc, 0, 0, 7);
    ctx.fill();
  }

  // Two mountain ridges with snow caps, parallax against lateral position.
  drawRidge(ctx, w, horizon, s.x * 0.05 + s.z * 0.01, horizon * 0.34, '#5d7194', '#eef4fb', 7);
  drawRidge(ctx, w, horizon, s.x * 0.11 + s.z * 0.02 + 300, horizon * 0.22, '#47604f', '#dfe9dc', 11);

  // Ground plane.
  const ground = ctx.createLinearGradient(0, horizon, 0, h);
  ground.addColorStop(0, '#8fae62'); ground.addColorStop(1, '#4d7a3d');
  ctx.fillStyle = ground; ctx.fillRect(0, horizon, w, h - horizon);

  drawFieldsRiverTown(ctx, w, h, horizon, s);
  return horizon;
}

function drawRidge(ctx, w, horizon, offset, height, colour, snow, seedBase) {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(0, horizon);
  const peaks = [];
  for (let i = 0; i <= 10; i++) {
    const px = (i / 10) * w;
    const py = horizon - height * (0.35 + seeded(seedBase + i + Math.floor(offset / 400)) * 0.85);
    peaks.push([px, py]); ctx.lineTo(px, py);
  }
  ctx.lineTo(w, horizon); ctx.closePath(); ctx.fill();
  ctx.fillStyle = snow;
  for (const [px, py] of peaks) {
    if (py > horizon - height * 0.72) continue;
    ctx.beginPath();
    ctx.moveTo(px - 26, py + 34); ctx.lineTo(px, py); ctx.lineTo(px + 26, py + 34);
    ctx.lineTo(px + 9, py + 25); ctx.lineTo(px, py + 34); ctx.lineTo(px - 10, py + 24);
    ctx.closePath(); ctx.fill();
  }
}

// Project a world point (lateral x, course z, altitude) to the screen.
export function project(w, h, horizon, s, wx, wz, walt) {
  const dz = Math.max(1, wz - s.z);
  const scale = 620 / dz;
  return {
    x: w / 2 + (wx - s.x) * scale,
    y: horizon + (s.alt - walt) * scale * 0.30 + 46 * scale,
    scale, dz,
  };
}

function drawFieldsRiverTown(ctx, w, h, horizon, s) {
  const seg = 420;
  const startSeg = Math.floor(s.z / seg);
  // Patchwork fields rushing beneath the aircraft.
  const fieldColours = ['#7da453', '#a8bf5f', '#c9b458', '#5d8a46', '#93b96a', '#b5a04e'];
  for (let i = 14; i >= 0; i--) {
    const z0 = (startSeg + i) * seg, z1 = z0 + seg;
    for (let lane = -3; lane < 3; lane++) {
      const x0 = lane * 520, x1 = x0 + 520;
      const a = project(w, h, horizon, s, x0, z0, 0), b = project(w, h, horizon, s, x1, z0, 0);
      const c = project(w, h, horizon, s, x1, z1, 0), d = project(w, h, horizon, s, x0, z1, 0);
      if (a.y < horizon - 4 && c.y < horizon - 4) continue;
      ctx.fillStyle = fieldColours[Math.abs(startSeg + i * 3 + lane * 7) % fieldColours.length];
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(58,84,40,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    }
  }
  // The winding river, a bright ribbon through the fields.
  ctx.strokeStyle = '#4f9fc4'; ctx.lineCap = 'round';
  for (let i = 16; i >= 1; i--) {
    const z0 = s.z + i * 300, z1 = z0 + 300;
    const rx0 = Math.sin(z0 / 1500) * 620 - 420, rx1 = Math.sin(z1 / 1500) * 620 - 420;
    const a = project(w, h, horizon, s, rx0, z0, 0), b = project(w, h, horizon, s, rx1, z1, 0);
    ctx.lineWidth = Math.min(64, Math.max(1.5, 90 * a.scale));
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,245,255,0.7)';
  for (let i = 16; i >= 1; i--) {
    const z0 = s.z + i * 300, z1 = z0 + 300;
    const rx0 = Math.sin(z0 / 1500) * 620 - 420, rx1 = Math.sin(z1 / 1500) * 620 - 420;
    const a = project(w, h, horizon, s, rx0, z0, 0), b = project(w, h, horizon, s, rx1, z1, 0);
    ctx.lineWidth = Math.min(20, Math.max(0.8, 26 * a.scale));
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // Town of Emberford: little houses with lit windows beside the river.
  for (let i = 0; i < 46; i++) {
    const hz = Math.floor(s.z / 5200) * 5200 + 2600 + seeded(i + 90) * 1700;
    const hx = 520 + seeded(i + 40) * 620;
    const p = project(w, h, horizon, s, hx, hz, 0);
    if (p.dz < 60 || p.dz > 5200 || p.y < horizon) continue;
    const bw = Math.max(2, 90 * p.scale), bh = Math.max(2, 62 * p.scale);
    ctx.fillStyle = ['#e8dcc4', '#d9c3a5', '#cbb59a'][i % 3];
    ctx.fillRect(p.x - bw / 2, p.y - bh, bw, bh);
    ctx.fillStyle = '#9c4a38';
    ctx.beginPath(); ctx.moveTo(p.x - bw * 0.62, p.y - bh); ctx.lineTo(p.x, p.y - bh * 1.55);
    ctx.lineTo(p.x + bw * 0.62, p.y - bh); ctx.closePath(); ctx.fill();
    if (bw > 9) { ctx.fillStyle = '#ffd977'; ctx.fillRect(p.x - bw * 0.22, p.y - bh * 0.62, bw * 0.18, bh * 0.24); }
  }
  // Pine trees scattered on both valley sides.
  for (let i = 0; i < 70; i++) {
    const tz = s.z + ((seeded(i + 7) * 5200 + (i * 173) % 5200) % 5200) + 120;
    const tx = (seeded(i + 31) - 0.5) * 2600;
    if (Math.abs(tx) < 240) continue;
    const p = project(w, h, horizon, s, tx, tz, 0);
    if (p.dz < 260 || p.y < horizon || p.y > h + 40) continue;
    const th = Math.min(90, Math.max(2, 120 * p.scale));
    ctx.fillStyle = '#2f5d33';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - th); ctx.lineTo(p.x - th * 0.32, p.y); ctx.lineTo(p.x + th * 0.32, p.y);
    ctx.closePath(); ctx.fill();
  }
}
