// User-controlled Cinema Sound Design Engine (Web Audio API — zero external files, NO autoplay)
let ctx = null;

function getCtx() {
  if (sessionStorage.getItem("mk_muted") === "true") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

export function playSparkle() {
  const c = getCtx(); if (!c) return;
  const now = c.currentTime;
  [880, 1174.66, 1396.91, 1760].forEach((f, i) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f, now + i * 0.06);
    g.gain.setValueAtTime(0.0001, now + i * 0.06);
    g.gain.exponentialRampToValueAtTime(0.045, now + i * 0.06 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.45);
    o.connect(g); g.connect(c.destination);
    o.start(now + i * 0.06); o.stop(now + i * 0.06 + 0.48);
  });
}

export function playShutter() {
  const c = getCtx(); if (!c) return;
  const len = Math.floor(c.sampleRate * 0.055);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf; f.type = "bandpass"; f.frequency.value = 1800;
  g.gain.value = 0.09;
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start();
}

export function playHeartbeat() {
  const c = getCtx(); if (!c) return;
  const now = c.currentTime;
  [0, 0.24].forEach((offset, idx) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(idx === 0 ? 78 : 64, now + offset);
    o.frequency.exponentialRampToValueAtTime(38, now + offset + 0.16);
    g.gain.setValueAtTime(0.0001, now + offset);
    g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.16 : 0.1, now + offset + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);
    o.connect(g); g.connect(c.destination);
    o.start(now + offset); o.stop(now + offset + 0.25);
  });
}

export function playEnvelope() {
  const c = getCtx(); if (!c) return;
  const len = Math.floor(c.sampleRate * 0.18);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf; f.type = "highpass"; f.frequency.value = 900; g.gain.value = 0.035;
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start();
}

export function playCelebration() {
  const c = getCtx(); if (!c) return;
  const now = c.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(freq, now + i * 0.09);
    g.gain.setValueAtTime(0.0001, now + i * 0.09);
    g.gain.exponentialRampToValueAtTime(0.06, now + i * 0.09 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.7);
    o.connect(g); g.connect(c.destination);
    o.start(now + i * 0.09); o.stop(now + i * 0.09 + 0.72);
  });
}

let engineOsc = null, engineGain = null;
export function toggleEngineHum() {
  if (engineOsc) {
    try {
      engineGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      engineOsc.stop(ctx.currentTime + 0.55);
    } catch {}
    engineOsc = null; engineGain = null;
    return false;
  }
  const c = getCtx(); if (!c) return false;
  const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
  o.type = "sawtooth"; o.frequency.setValueAtTime(48, c.currentTime);
  o.frequency.linearRampToValueAtTime(72, c.currentTime + 1.8);
  o.frequency.linearRampToValueAtTime(56, c.currentTime + 3.2);
  f.type = "lowpass"; f.frequency.value = 140;
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 0.7);
  o.connect(f); f.connect(g); g.connect(c.destination);
  o.start();
  engineOsc = o; engineGain = g;
  return true;
}
