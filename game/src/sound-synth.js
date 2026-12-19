// Synthesized sound: engine hum, ring chime, stall buzzer, landing thud.
// No audio files; everything is WebAudio oscillators and noise.
let ctx = null, engineOsc = null, engineGain = null, windGain = null;

export function startAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
    // Wind: filtered noise whose level follows airspeed.
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource(); noise.buffer = buffer; noise.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700;
    windGain = ctx.createGain(); windGain.gain.value = 0.0;
    noise.connect(bp).connect(windGain).connect(ctx.destination);
    noise.start();
  } catch { ctx = null; }
}

export function updateEngine(throttle, speed, muted, flying) {
  if (!ctx || !engineOsc) return;
  const on = flying && !muted;
  engineOsc.frequency.setTargetAtTime(52 + throttle * 88, ctx.currentTime, 0.08);
  engineGain.gain.setTargetAtTime(on ? 0.028 + throttle * 0.05 : 0, ctx.currentTime, 0.1);
  windGain.gain.setTargetAtTime(on ? Math.min(0.05, speed / 4200) : 0, ctx.currentTime, 0.15);
}

function tone(freq, dur, type, vol, delay = 0, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function ringChime(good) {
  if (good) { tone(880, 0.35, 'sine', 0.16); tone(1318, 0.45, 'sine', 0.14, 0.09); tone(1760, 0.5, 'triangle', 0.10, 0.18); }
  else tone(220, 0.4, 'triangle', 0.12, 0, 160);
}
export function stallBuzz() { tone(196, 0.22, 'square', 0.05); }
export function successFanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'triangle', 0.15, i * 0.14));
}
export function crashThud() { tone(90, 0.8, 'sine', 0.3, 0, 38); tone(140, 0.5, 'triangle', 0.16, 0.03, 60); }
