// Lantern Skies — main loop: input, flight, terrain, aircraft, HUD, screens.
import { newFlight, stepFlight, ROUTES } from './flight-model.js';
import { drawSkyTerrain } from './terrain.js';
import { drawTargetRings, drawRunway } from './target-rings-runway.js';
import { drawAircraftChaseView } from './aircraft-chase-view.js';
import { drawInstruments, drawHud, drawCockpitFrame } from './cockpit-instruments-hud.js';
import { drawTitleScreen, drawEndScreen, drawPause } from './screens.js';
import { startAudio, updateEngine, ringChime, stallBuzz, successFanfare, crashThud } from './sound-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let W = 0, H = 0;
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize); resize();

let s = newFlight(1);
const input = {
  left: false, right: false, up: false, down: false, yaw: 0,
  throttleUp: false, throttleDown: false, mouseRoll: 0, mousePitch: 0,
};
let lastRingsHit = 0, lastMissed = 0, stallTimer = 0, ended = false;

function startFlight() {
  const route = s.route, view = s.view, muted = s.muted;
  s = newFlight(route); s.view = view; s.muted = muted; s.mode = 'flying';
  lastRingsHit = 0; lastMissed = 0; ended = false;
  startAudio();
  status.textContent = 'Airborne over Ember Valley. Fly through the glowing target rings, then land on the runway.';
}

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyR: 'throttleUp', KeyF: 'throttleDown',
};
window.addEventListener('keydown', (e) => {
  if (KEYMAP[e.code]) { input[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.code === 'KeyQ') input.yaw = -1;
  if (e.code === 'KeyE') input.yaw = 1;
  if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
    const route = Number(e.code.slice(-1)) - 1;
    if (s.mode === 'title') { const view = s.view; s = newFlight(route); s.view = view; }
  }
  if (e.code === 'Enter' || e.code === 'Space') {
    if (s.mode === 'title' || s.mode === 'success' || s.mode === 'crash') startFlight();
    e.preventDefault();
  }
  if (e.code === 'KeyC') s.view = s.view === 'chase' ? 'cockpit' : 'chase';
  if (e.code === 'KeyP' && s.mode === 'flying') s.paused = !s.paused;
  if (e.code === 'KeyM') s.muted = !s.muted;
});
window.addEventListener('keyup', (e) => {
  if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
  if (e.code === 'KeyQ' && input.yaw < 0) input.yaw = 0;
  if (e.code === 'KeyE' && input.yaw > 0) input.yaw = 0;
});

// Mouse: drag to steer (roll + pitch), wheel for throttle, click to start.
let dragging = false, dragX = 0, dragY = 0;
canvas.addEventListener('pointerdown', (e) => {
  startAudio();
  if (s.mode === 'title' || s.mode === 'success' || s.mode === 'crash') { startFlight(); return; }
  dragging = true; dragX = e.clientX; dragY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  input.mouseRoll = Math.max(-0.8, Math.min(0.8, (e.clientX - dragX) / 160));
  input.mousePitch = Math.max(-0.55, Math.min(0.55, (dragY - e.clientY) / 180));
});
window.addEventListener('pointerup', () => { dragging = false; input.mouseRoll = 0; input.mousePitch = 0; });
canvas.addEventListener('wheel', (e) => {
  s.throttle = Math.max(0, Math.min(1, s.throttle - Math.sign(e.deltaY) * 0.06));
  e.preventDefault();
}, { passive: false });

// Deterministic screenshot scenes: ?shot=title|flight|ring|success
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'flight' || shot === 'ring' || shot === 'success') {
  s = newFlight(1); s.mode = 'flying';
  s.z = shot === 'ring' ? 1420 : 1150;
  s.x = shot === 'ring' ? 40 : 30;
  s.alt = shot === 'ring' ? 1210 : 1240;
  s.speed = 132; s.throttle = 0.72; s.roll = 0.34; s.pitch = 0.12;
  s.heading = 48; s.verticalSpeed = 240; s.time = 37; s.score = 410; s.ringsHit = 1;
  s.rings[0].passed = true;
  if (shot === 'success') {
    s.mode = 'success'; s.z = s.runwayZ + 120; s.x = 24; s.alt = 60;
    s.speed = 74; s.throttle = 0.18; s.roll = 0.04; s.pitch = 0.02;
    s.ringsHit = 7; s.score = 3480; s.time = 96; s.landingGrade = 'Feather landing';
    s.rings.forEach((r, i) => { r.passed = i < 7; });
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (!shot) stepFlight(s, input, dt);
  else if (s.mode === 'flying') { s.z += dt * 30; } // gentle drift for screenshots

  // Sound reactions to ring results, stall and the ending.
  const missed = s.rings.filter((r) => r.missed).length;
  if (s.ringsHit > lastRingsHit) { ringChime(true); lastRingsHit = s.ringsHit; }
  if (missed > lastMissed) { ringChime(false); lastMissed = missed; }
  stallTimer -= dt;
  if (s.stall && s.mode === 'flying' && stallTimer <= 0 && !s.muted) { stallBuzz(); stallTimer = 0.55; }
  if (!ended && (s.mode === 'success' || s.mode === 'crash')) {
    ended = true;
    if (!s.muted) (s.mode === 'success' ? successFanfare : crashThud)();
    status.textContent = s.mode === 'success' ? `Landed. Score ${s.score}.` : `Crashed. Score ${s.score}.`;
  }
  updateEngine(s.throttle, s.speed, s.muted, s.mode === 'flying');

  // Render: terrain, runway, target rings, aircraft, instruments, HUD.
  ctx.save();
  if (s.view === 'cockpit' && s.mode !== 'title') {
    ctx.translate(W / 2, H / 2); ctx.rotate(-s.roll * 0.35); ctx.translate(-W / 2, -H / 2);
  }
  const horizon = drawSkyTerrain(ctx, W, H, s, t);
  drawRunway(ctx, W, H, horizon, s, t);
  drawTargetRings(ctx, W, H, horizon, s, t);
  ctx.restore();

  if (s.view === 'chase') drawAircraftChaseView(ctx, W, H, s, t);
  else drawCockpitFrame(ctx, W, H, s);
  drawInstruments(ctx, W, H, s);
  drawHud(ctx, W, H, s, ROUTES[s.route].name);
  if (s.mode === 'title') drawTitleScreen(ctx, W, H, s, t);
  if (s.mode === 'success' || s.mode === 'crash') drawEndScreen(ctx, W, H, s);
  if (s.paused) drawPause(ctx, W, H);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
