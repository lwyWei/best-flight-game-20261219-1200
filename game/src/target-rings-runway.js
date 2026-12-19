// Target rings and the valley runway: the goals the pilot flies toward.
import { project } from './terrain.js';
import { nextRing } from './flight-model.js';

export function drawTargetRings(ctx, w, h, horizon, s, t) {
  const upcoming = nextRing(s);
  // Far rings first so nearer ones overlap correctly.
  const visible = s.rings.filter((r) => !r.passed && !r.missed && r.z > s.z - 80 && r.z < s.z + 5600).slice().reverse();
  for (const ring of visible) {
    const p = project(w, h, horizon, s, ring.x, ring.z, ring.alt);
    const rx = Math.max(4, ring.radius * p.scale), ry = rx * 0.92;
    const isNext = ring === upcoming;
    const pulse = isNext ? 1 + Math.sin(t * 5) * 0.045 : 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    // Lantern glow halo.
    const glow = ctx.createRadialGradient(0, 0, rx * 0.4, 0, 0, rx * 1.5);
    glow.addColorStop(0, isNext ? 'rgba(255,190,70,0.16)' : 'rgba(120,220,255,0.07)');
    glow.addColorStop(1, 'rgba(255,190,70,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.5 * pulse, ry * 1.5 * pulse, 0, 0, 7); ctx.fill();
    // The ring itself: a thick torus band with lantern bulbs.
    ctx.lineWidth = Math.max(2.5, 26 * p.scale);
    ctx.strokeStyle = ring.passed ? '#57d977' : ring.missed ? 'rgba(150,150,150,0.5)' : isNext ? '#ffb63e' : '#59c7e8';
    ctx.beginPath(); ctx.ellipse(0, 0, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
    ctx.lineWidth = Math.max(1, 7 * p.scale);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.ellipse(0, 0, rx * pulse, ry * pulse, 0, 0, 7); ctx.stroke();
    const bulbs = 14;
    for (let i = 0; i < bulbs; i++) {
      const a = (i / bulbs) * Math.PI * 2 + t * (isNext ? 0.7 : 0.15);
      const bx = Math.cos(a) * rx * pulse, by = Math.sin(a) * ry * pulse;
      ctx.fillStyle = i % 2 ? '#fff2b0' : '#ff9d5c';
      ctx.beginPath(); ctx.arc(bx, by, Math.max(1.4, 9 * p.scale), 0, 7); ctx.fill();
    }
    // Centre marker on the next ring.
    if (isNext && rx > 26) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 0); ctx.lineTo(-4, 0); ctx.moveTo(4, 0); ctx.lineTo(14, 0);
      ctx.moveTo(0, -14); ctx.lineTo(0, -4); ctx.moveTo(0, 4); ctx.lineTo(0, 14);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawRunway(ctx, w, h, horizon, s, t) {
  const near = s.runwayZ - 500, far = s.runwayZ + 900;
  if (far < s.z - 100 || near > s.z + 6500) return;
  const a = project(w, h, horizon, s, -150, near, 0), b = project(w, h, horizon, s, 150, near, 0);
  const c = project(w, h, horizon, s, 150, far, 0), d = project(w, h, horizon, s, -150, far, 0);
  // Asphalt strip.
  ctx.fillStyle = '#3c4148';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
  ctx.closePath(); ctx.fill();
  // Threshold piano keys and centreline dashes.
  ctx.fillStyle = '#f4f6f8';
  for (let i = 0; i < 6; i++) {
    const x0 = -125 + i * 46;
    const p1 = project(w, h, horizon, s, x0, near + 30, 0), p2 = project(w, h, horizon, s, x0 + 24, near + 30, 0);
    const p3 = project(w, h, horizon, s, x0 + 24, near + 170, 0), p4 = project(w, h, horizon, s, x0, near + 170, 0);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
    ctx.closePath(); ctx.fill();
  }
  for (let z = near + 260; z < far - 80; z += 190) {
    const p1 = project(w, h, horizon, s, -9, z, 0), p2 = project(w, h, horizon, s, 9, z, 0);
    const p3 = project(w, h, horizon, s, 9, z + 95, 0), p4 = project(w, h, horizon, s, -9, z + 95, 0);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
    ctx.closePath(); ctx.fill();
  }
  // Edge lights twinkling along the strip, plus a windsock and hangar.
  for (let z = near; z <= far; z += 175) {
    for (const side of [-168, 168]) {
      const p = project(w, h, horizon, s, side, z, 0);
      const tw = 0.6 + 0.4 * Math.sin(t * 6 + z * 0.05);
      ctx.fillStyle = `rgba(255,214,110,${tw})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.6, 8 * p.scale), 0, 7); ctx.fill();
    }
  }
  const hangar = project(w, h, horizon, s, 430, s.runwayZ + 250, 0);
  if (hangar.dz > 80 && hangar.dz < 6500) {
    const hw = Math.max(4, 300 * hangar.scale), hh = Math.max(3, 150 * hangar.scale);
    ctx.fillStyle = '#7a8a99'; ctx.fillRect(hangar.x - hw / 2, hangar.y - hh, hw, hh);
    ctx.fillStyle = '#54636f';
    ctx.beginPath(); ctx.moveTo(hangar.x - hw * 0.58, hangar.y - hh);
    ctx.quadraticCurveTo(hangar.x, hangar.y - hh * 1.75, hangar.x + hw * 0.58, hangar.y - hh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e3942'; ctx.fillRect(hangar.x - hw * 0.3, hangar.y - hh * 0.72, hw * 0.6, hh * 0.72);
  }
}
