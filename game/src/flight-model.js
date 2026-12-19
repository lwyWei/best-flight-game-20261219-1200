// Flight model: pitch, roll, yaw, throttle, stall and crash physics.
export const ROUTES = [
  { name: 'Calm Dawn', wind: 0, rings: 6, gust: 0 },
  { name: 'Valley Breeze', wind: 6, rings: 8, gust: 0.35 },
  { name: 'Ember Gusts', wind: 13, rings: 10, gust: 0.8 },
];

export function makeTargetRings(routeIndex) {
  const count = ROUTES[routeIndex].rings;
  const rings = [];
  for (let i = 0; i < count; i++) {
    rings.push({
      z: 900 + i * 850,
      x: Math.sin(i * 1.7 + routeIndex) * 260,
      alt: 1050 + Math.sin(i * 2.3) * 300,
      radius: 190,
      passed: false,
      missed: false,
    });
  }
  return rings;
}

export function newFlight(routeIndex) {
  return {
    mode: 'title', // title | flying | success | crash
    route: routeIndex,
    view: 'chase', // chase | cockpit
    x: 0, z: 0, alt: 1050,
    heading: 42, pitch: 0, roll: 0,
    speed: 118, throttle: 0.62, verticalSpeed: 0,
    score: 0, ringsHit: 0, time: 0, stall: false,
    message: '', messageUntil: 0, paused: false, muted: false,
    rings: makeTargetRings(routeIndex),
    runwayZ: 900 + ROUTES[routeIndex].rings * 850 + 700,
    landingGrade: '',
  };
}

export function stepFlight(s, input, dt) {
  if (s.mode !== 'flying' || s.paused) return;
  const route = ROUTES[s.route];
  s.time += dt;

  // Throttle: R/F keys or mouse wheel set engine power.
  if (input.throttleUp) s.throttle = Math.min(1, s.throttle + dt * 0.55);
  if (input.throttleDown) s.throttle = Math.max(0, s.throttle - dt * 0.55);

  // Roll banks the aircraft; banked turns change heading. Q/E add yaw.
  const rollTarget = (input.left ? -0.85 : 0) + (input.right ? 0.85 : 0) + input.mouseRoll;
  s.roll += (rollTarget - s.roll) * Math.min(1, dt * 4.2);
  s.heading = (s.heading + s.roll * 34 * dt + input.yaw * 16 * dt + 360) % 360;

  // Pitch: climb trades speed, descent gains it.
  const pitchTarget = (input.up ? 0.55 : 0) + (input.down ? -0.55 : 0) + input.mousePitch;
  s.pitch += (pitchTarget - s.pitch) * Math.min(1, dt * 3.4);

  const engineSpeed = 42 + s.throttle * 128;
  s.speed += (engineSpeed - s.speed) * dt * 0.55 - s.pitch * 26 * dt;
  s.speed = Math.max(28, Math.min(205, s.speed));

  // Stall: too slow and the nose drops, lift fades, warning lights.
  s.stall = s.speed < 62;
  const lift = s.stall ? -620 : s.pitch * s.speed * 7.2;
  s.verticalSpeed += (lift - s.verticalSpeed) * Math.min(1, dt * 2.6);
  s.alt += s.verticalSpeed * dt / 10;

  // Forward progress along the valley course plus lateral drift and wind.
  const gust = Math.sin(s.time * 1.7) * route.gust * 14;
  s.z += s.speed * dt * 4.4;
  s.x += (s.roll * s.speed * 1.15 + route.wind + gust) * dt;
  s.x = Math.max(-1150, Math.min(1150, s.x));
  s.alt = Math.min(3400, s.alt);

  // Target rings: pass near the centre while crossing the ring plane.
  for (const ring of s.rings) {
    if (ring.passed || ring.missed) continue;
    if (s.z >= ring.z) {
      const dx = s.x - ring.x, da = s.alt - ring.alt;
      const dist = Math.hypot(dx, da);
      if (dist < ring.radius) {
        ring.passed = true;
        s.ringsHit++;
        const centreBonus = Math.round(120 * (1 - dist / ring.radius));
        s.score += 300 + centreBonus;
        s.message = centreBonus > 80 ? 'Dead centre! +' + (300 + centreBonus) : 'Ring cleared! +' + (300 + centreBonus);
      } else {
        ring.missed = true;
        s.message = 'Ring missed — line up the next one';
      }
      s.messageUntil = s.time + 2.4;
    }
    break; // only the next ring is judged
  }

  // Ground contact: a gentle touchdown on the runway wins, anything else crashes.
  if (s.alt <= 60) {
    const onRunway = s.z > s.runwayZ - 500 && s.z < s.runwayZ + 900 && Math.abs(s.x) < 150;
    const gentle = s.verticalSpeed > -260 && s.speed < 132 && Math.abs(s.roll) < 0.35;
    if (onRunway && gentle && s.ringsHit >= Math.ceil(s.rings.length / 2)) {
      s.mode = 'success';
      s.alt = 60;
      const ringPart = s.ringsHit * 100;
      const smooth = Math.max(0, 400 - Math.round(Math.abs(s.verticalSpeed)));
      const centred = Math.max(0, 300 - Math.round(Math.abs(s.x) * 1.6));
      s.score += ringPart + smooth + centred;
      s.landingGrade = smooth > 300 && centred > 220 ? 'Feather landing' : smooth > 180 ? 'Smooth landing' : 'Firm arrival';
    } else {
      s.mode = 'crash';
      s.message = onRunway ? 'Too fast or too steep for the runway' : 'Terrain strike in Ember Valley';
    }
  }
  if (s.z > s.runwayZ + 2600 && s.mode === 'flying') {
    s.mode = 'crash';
    s.message = 'You overshot the valley airstrip';
  }
}

export function nextRing(s) {
  return s.rings.find((r) => !r.passed && !r.missed) || null;
}
