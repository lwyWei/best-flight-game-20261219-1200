// The aircraft in chase view: a detailed little lantern-plane, banking.
export function drawAircraftChaseView(ctx, w, h, s, t) {
  const cx = w / 2, cy = h * 0.63 - s.pitch * 26;
  const sc = Math.min(w, h) / 720;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(s.roll * 0.55);
  ctx.scale(sc, sc);

  // Soft shadow far below is skipped in chase view; motion streaks instead.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [ox, oy, len] of [[-300, -30, 90], [300, -24, 90], [-250, 46, 64], [250, 52, 64]]) {
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + (ox < 0 ? -len : len), oy); ctx.stroke();
  }

  // Main wing (behind fuselage), warm cream with ember tips.
  const wing = ctx.createLinearGradient(-330, 0, 330, 0);
  wing.addColorStop(0, '#e4572e'); wing.addColorStop(0.18, '#f6e3c2');
  wing.addColorStop(0.5, '#fdf3da'); wing.addColorStop(0.82, '#f6e3c2'); wing.addColorStop(1, '#e4572e');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-330, 26); ctx.quadraticCurveTo(-180, -14, -46, -6);
  ctx.lineTo(46, -6); ctx.quadraticCurveTo(180, -14, 330, 26);
  ctx.quadraticCurveTo(190, 44, 46, 30); ctx.lineTo(-46, 30);
  ctx.quadraticCurveTo(-190, 44, -330, 26); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,30,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  // Aileron lines and navigation lights.
  ctx.strokeStyle = 'rgba(120,70,30,0.35)';
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sx * 150, 6); ctx.lineTo(sx * 300, 28); ctx.stroke();
    ctx.fillStyle = sx < 0 ? '#ff4444' : '#37e08b';
    ctx.beginPath(); ctx.arc(sx * 326, 26, 8 + Math.sin(t * 7) * 1.6, 0, 7); ctx.fill();
  }

  // Tailplane and fin.
  ctx.fillStyle = '#f6e3c2';
  ctx.beginPath();
  ctx.moveTo(-118, 128); ctx.quadraticCurveTo(0, 106, 118, 128);
  ctx.quadraticCurveTo(60, 146, 0, 140); ctx.quadraticCurveTo(-60, 146, -118, 128);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(-13, 140); ctx.quadraticCurveTo(-16, 66, 0, 44);
  ctx.quadraticCurveTo(16, 66, 13, 140); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, 84, 9, 0, 7); ctx.fill(); // lantern emblem on the fin

  // Fuselage: tapered body from nose (top) to tail (bottom of frame).
  const body = ctx.createLinearGradient(-52, 0, 52, 0);
  body.addColorStop(0, '#d9c39a'); body.addColorStop(0.5, '#fdf3da'); body.addColorStop(1, '#cbb086');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -128);
  ctx.quadraticCurveTo(50, -96, 52, -20);
  ctx.quadraticCurveTo(48, 70, 26, 138);
  ctx.quadraticCurveTo(0, 152, -26, 138);
  ctx.quadraticCurveTo(-48, 70, -52, -20);
  ctx.quadraticCurveTo(-50, -96, 0, -128);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,30,0.5)'; ctx.stroke();
  // Ember cheatline.
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(-51, 6); ctx.quadraticCurveTo(0, 22, 51, 6);
  ctx.lineTo(49, 26); ctx.quadraticCurveTo(0, 42, -49, 26); ctx.closePath(); ctx.fill();

  // Canopy glass with a sky reflection and the pilot's helmet.
  const glass = ctx.createLinearGradient(0, -92, 0, -18);
  glass.addColorStop(0, '#bfe6f7'); glass.addColorStop(1, '#3d7ea6');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -56, 34, 44, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f2f6fa';
  ctx.beginPath(); ctx.arc(0, -48, 15, Math.PI, 0); ctx.fill(); // helmet
  ctx.fillStyle = '#e4572e'; ctx.fillRect(-15, -52, 30, 5);      // helmet stripe
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-13, -76, 9, 20, -0.4, 0, 7); ctx.fill();

  // Nose, spinner and blurred propeller disc.
  ctx.fillStyle = 'rgba(230,238,244,0.30)';
  ctx.beginPath(); ctx.ellipse(0, -132, 96, 15, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(90,90,90,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -132, 96, 15, 0, 0, 7); ctx.stroke();
  const bladeA = t * (14 + s.throttle * 30);
  ctx.strokeStyle = 'rgba(60,48,38,0.8)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const off of [0, Math.PI]) {
    ctx.beginPath(); ctx.moveTo(0, -132);
    ctx.lineTo(Math.cos(bladeA + off) * 92, -132 + Math.sin(bladeA + off) * 13); ctx.stroke();
  }
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.ellipse(0, -132, 15, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -134, 5, 0, 7); ctx.fill();

  // Landing gear legs and wheels.
  ctx.strokeStyle = '#5a4a38'; ctx.lineWidth = 6;
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sx * 34, 52); ctx.lineTo(sx * 74, 96); ctx.stroke();
    ctx.fillStyle = '#2c2c30';
    ctx.beginPath(); ctx.ellipse(sx * 78, 104, 13, 17, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9ced4';
    ctx.beginPath(); ctx.arc(sx * 78, 104, 6, 0, 7); ctx.fill();
  }
  ctx.restore();
}
