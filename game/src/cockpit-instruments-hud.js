// Cockpit instruments and the HUD: altitude, speed, heading, vertical
// speed and throttle, all lit and readable in every screenshot.
function panel(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = 'rgba(13,22,36,0.78)'; ctx.fill();
  ctx.strokeStyle = 'rgba(140,200,240,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
}

function gauge(ctx, cx, cy, r, label, valueText, frac, colour) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
  ctx.fillStyle = '#101c2c'; ctx.fill();
  ctx.strokeStyle = '#7fb2d9'; ctx.lineWidth = 2.5; ctx.stroke();
  // Tick marks around the dial.
  ctx.strokeStyle = 'rgba(220,238,250,0.8)'; ctx.lineWidth = 1.6;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7));
    ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
    ctx.stroke();
  }
  const needle = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = colour; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(needle) * (r - 10), cy + Math.sin(needle) * (r - 10)); ctx.stroke();
  ctx.fillStyle = '#eaf4fc'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fc6e8'; ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText(label, cx, cy + r * 0.52);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(valueText, cx, cy + r * 0.52 + 17);
  ctx.restore();
}

export function drawInstruments(ctx, w, h, s) {
  const pw = Math.min(620, w * 0.72), ph = 118;
  const x = (w - pw) / 2, y = h - ph - 14;
  panel(ctx, x, y, pw, ph, 16);
  const cy = y + ph / 2 - 6, r = 44;
  const step = pw / 5;
  gauge(ctx, x + step * 0.5, cy, r, 'AIRSPEED KT', String(Math.round(s.speed)), s.speed / 200, '#ffd166');
  gauge(ctx, x + step * 1.5, cy, r, 'ALTITUDE FT', String(Math.round(s.alt)), s.alt / 3400, '#7be0a3');
  // Heading compass card.
  const hx = x + step * 2.5;
  ctx.save();
  ctx.beginPath(); ctx.arc(hx, cy, r, 0, 7);
  ctx.fillStyle = '#101c2c'; ctx.fill();
  ctx.strokeStyle = '#7fb2d9'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#eaf4fc'; ctx.textAlign = 'center';
  ctx.font = 'bold 13px system-ui, sans-serif';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 - s.heading) * Math.PI / 180 - Math.PI / 2;
    ctx.fillStyle = i === 0 ? '#ff8a5c' : '#cfe6f7';
    ctx.fillText(dirs[i], hx + Math.cos(a) * (r - 15), cy + Math.sin(a) * (r - 15) + 4);
  }
  ctx.fillStyle = '#ffb63e';
  ctx.beginPath(); ctx.moveTo(hx, cy - r + 3); ctx.lineTo(hx - 6, cy - r + 15); ctx.lineTo(hx + 6, cy - r + 15);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(String(Math.round(s.heading)).padStart(3, '0') + '°', hx, cy + 5);
  ctx.fillStyle = '#9fc6e8'; ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText('HEADING', hx, cy + r * 0.52);
  ctx.restore();
  gauge(ctx, x + step * 3.5, cy, r, 'VERT SPEED', (s.verticalSpeed >= 0 ? '+' : '') + Math.round(s.verticalSpeed),
    0.5 + s.verticalSpeed / 1600, '#59c7e8');
  // Throttle lever bar, lit green to red.
  const tx = x + step * 4.5;
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = '#9fc6e8'; ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText('THROTTLE', tx, cy + r * 0.52 + 17);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(Math.round(s.throttle * 100) + '%', tx, cy + r * 0.52);
  const barH = 58, barY = cy - barH / 2 - 14;
  ctx.fillStyle = '#101c2c'; ctx.strokeStyle = '#7fb2d9'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(tx - 13, barY, 26, barH, 6); ctx.fill(); ctx.stroke();
  const grad = ctx.createLinearGradient(0, barY + barH, 0, barY);
  grad.addColorStop(0, '#37e08b'); grad.addColorStop(0.7, '#ffd166'); grad.addColorStop(1, '#ff6b4a');
  ctx.fillStyle = grad;
  const fillH = barH * s.throttle;
  ctx.beginPath(); ctx.roundRect(tx - 9, barY + barH - fillH, 18, fillH, 4); ctx.fill();
  ctx.restore();
  if (s.stall && s.mode === 'flying') {
    ctx.save(); ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(200,30,30,0.92)';
    ctx.beginPath(); ctx.roundRect(w / 2 - 92, y - 46, 184, 34, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText('⚠ STALL — NOSE DOWN', w / 2, y - 23);
    ctx.restore();
  }
}

export function drawHud(ctx, w, h, s, routeName) {
  ctx.save();
  panel(ctx, 16, 14, 392, 64, 12);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(`ALT ${Math.round(s.alt)} ft   SPD ${Math.round(s.speed)} kt   HDG ${String(Math.round(s.heading)).padStart(3, '0')}°`, 30, 42);
  ctx.font = '600 14px system-ui, sans-serif'; ctx.fillStyle = '#bfe0f5';
  const mins = Math.floor(s.time / 60), secs = Math.floor(s.time % 60);
  ctx.fillText(`${routeName} · rings ${s.ringsHit}/${s.rings.length} · score ${s.score} · ${mins}:${String(secs).padStart(2, '0')}`, 30, 66);

  panel(ctx, w - 268, 14, 252, 64, 12);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 18px system-ui, sans-serif';
  const phase = s.ringsHit >= Math.ceil(s.rings.length / 2) && !s.rings.some((r) => !r.passed && !r.missed)
    ? 'LAND ON THE RUNWAY' : 'FLY THE NEXT RING';
  ctx.fillText(phase, w - 32, 42);
  ctx.fillStyle = '#bfe0f5'; ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText(s.view === 'chase' ? 'chase view · C = cockpit' : 'cockpit view · C = chase', w - 32, 64);

  if (s.message && s.time < s.messageUntil) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(13,22,36,0.55)';
    const tw = ctx.measureText(s.message).width;
    ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2 - 18, 92, tw + 36, 46, 12); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(s.message, w / 2, 124);
  }
  ctx.restore();
}

// Cockpit view: dashboard coaming and nose over the terrain.
export function drawCockpitFrame(ctx, w, h, s) {
  ctx.save();
  const dashY = h * 0.80;
  ctx.fillStyle = '#22303f';
  ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(0, dashY + 30);
  ctx.quadraticCurveTo(w / 2, dashY - 46, w, dashY + 30);
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#46586a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, dashY + 30);
  ctx.quadraticCurveTo(w / 2, dashY - 46, w, dashY + 30); ctx.stroke();
  // Nose cowling ahead.
  const nose = ctx.createLinearGradient(w / 2 - 90, 0, w / 2 + 90, 0);
  nose.addColorStop(0, '#d9c39a'); nose.addColorStop(0.5, '#fdf3da'); nose.addColorStop(1, '#cbb086');
  ctx.fillStyle = nose;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 96, dashY + 24);
  ctx.quadraticCurveTo(w / 2 - 40, dashY - 58, w / 2, dashY - 64);
  ctx.quadraticCurveTo(w / 2 + 40, dashY - 58, w / 2 + 96, dashY + 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.ellipse(w / 2, dashY - 62, 17, 9, 0, 0, 7); ctx.fill();
  // Window pillars.
  ctx.strokeStyle = 'rgba(34,48,63,0.9)'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, h * 0.30); ctx.lineTo(w * 0.10, dashY + 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w - 6, h * 0.30); ctx.lineTo(w * 0.90, dashY + 16); ctx.stroke();
  ctx.restore();
}
