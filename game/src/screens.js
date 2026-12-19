// Title, help, success and crash screens drawn over the live valley.
import { ROUTES } from './flight-model.js';

function dim(ctx, w, h, alpha) { ctx.fillStyle = `rgba(8,16,30,${alpha})`; ctx.fillRect(0, 0, w, h); }

function card(ctx, w, h, cw, ch) {
  const x = (w - cw) / 2, y = (h - ch) / 2;
  ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 22);
  ctx.fillStyle = 'rgba(12,24,42,0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,182,62,0.75)'; ctx.lineWidth = 2.5; ctx.stroke();
  return { x, y };
}

export function drawTitleScreen(ctx, w, h, s, t) {
  dim(ctx, w, h, 0.28);
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8,16,30,0.45)';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText('LANTERN SKIES', w / 2 + 4, h * 0.20 + 4);
  const grad = ctx.createLinearGradient(0, h * 0.10, 0, h * 0.22);
  grad.addColorStop(0, '#fff3c4'); grad.addColorStop(1, '#ffb63e');
  ctx.fillStyle = grad;
  ctx.fillText('LANTERN SKIES', w / 2, h * 0.20);
  ctx.font = '600 25px system-ui, sans-serif'; ctx.fillStyle = '#eaf4fc';
  ctx.fillText('Ring Run over Ember Valley — thread the lantern rings, then land on the runway', w / 2, h * 0.20 + 42);

  const { x, y } = card(ctx, w, h, Math.min(760, w * 0.86), 300);
  const cy = y + 300 / 2;
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('CHOOSE YOUR ROUTE', w / 2, y + 42);
  ROUTES.forEach((route, i) => {
    const bx = x + 36 + i * ((Math.min(760, w * 0.86) - 72) / 3);
    const bw = (Math.min(760, w * 0.86) - 96) / 3;
    const chosen = s.route === i;
    ctx.beginPath(); ctx.roundRect(bx, y + 60, bw, 92, 14);
    ctx.fillStyle = chosen ? 'rgba(255,182,62,0.92)' : 'rgba(40,64,94,0.9)'; ctx.fill();
    ctx.strokeStyle = chosen ? '#fff3c4' : 'rgba(140,200,240,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = chosen ? '#2a1c05' : '#eaf4fc';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText(`${i + 1} · ${route.name}`, bx + bw / 2, y + 92);
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(`${route.rings} rings · wind ${route.wind} kt`, bx + bw / 2, y + 118);
    ctx.fillText(route.gust ? 'gusty crosswind' : 'smooth air', bx + bw / 2, y + 138);
  });
  ctx.fillStyle = '#d7e9f7'; ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText('← → or A/D roll into banked turns · ↑ ↓ or W/S pitch · Q/E yaw', w / 2, cy + 52);
  ctx.fillText('R/F throttle · mouse drag steers · wheel = throttle · C cockpit/chase · P pause · M mute', w / 2, cy + 80);
  ctx.fillStyle = '#9fc6e8'; ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('Clear at least half the rings, keep speed above the stall, and touch down gently on the lit runway.', w / 2, cy + 108);
  const pulse = 0.75 + Math.sin(t * 4) * 0.25;
  ctx.fillStyle = `rgba(255,209,102,${pulse})`; ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to take off', w / 2, y + 300 - 24);
  ctx.restore();
}

export function drawEndScreen(ctx, w, h, s) {
  const won = s.mode === 'success';
  dim(ctx, w, h, won ? 0.22 : 0.45);
  const { y } = card(ctx, w, h, Math.min(680, w * 0.84), 330);
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillStyle = won ? '#7be0a3' : '#ff8a5c';
  ctx.fillText(won ? '✦ LANDED! ✦' : 'DOWN IN THE VALLEY', w / 2, y + 78);
  ctx.font = '600 21px system-ui, sans-serif'; ctx.fillStyle = '#eaf4fc';
  ctx.fillText(won ? `${s.landingGrade} at the Ember Valley airstrip` : s.message, w / 2, y + 118);
  ctx.font = 'bold 30px system-ui, sans-serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText(`Score ${s.score}`, w / 2, y + 172);
  ctx.font = '600 18px system-ui, sans-serif'; ctx.fillStyle = '#d7e9f7';
  const mins = Math.floor(s.time / 60), secs = Math.floor(s.time % 60);
  ctx.fillText(`Rings ${s.ringsHit}/${s.rings.length} · flight time ${mins}:${String(secs).padStart(2, '0')} · final speed ${Math.round(s.speed)} kt · heading ${String(Math.round(s.heading)).padStart(3, '0')}°`, w / 2, y + 208);
  ctx.fillText(won ? 'The lanterns of Emberford light your way home.' : 'Shake off the dust — the valley rings are still glowing.', w / 2, y + 240);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to fly again', w / 2, y + 292);
  ctx.restore();
}

export function drawPause(ctx, w, h) {
  dim(ctx, w, h, 0.45);
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 52px system-ui, sans-serif';
  ctx.fillText('PAUSED', w / 2, h / 2);
  ctx.font = '600 20px system-ui, sans-serif'; ctx.fillStyle = '#d7e9f7';
  ctx.fillText('P to resume · arrows/WASD fly · R/F throttle · C view', w / 2, h / 2 + 44);
  ctx.restore();
}
