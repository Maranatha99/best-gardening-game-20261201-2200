// Kebun Senja — tiny WebAudio sounds, no audio files.
// One job: a blip for planting, a splash for watering, a chime for harvest.

let context = null;

function ctx() {
  if (context) return context;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  context = new AC();
  return context;
}

function tone(freq, when, length, type, gain) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + when);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + length);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + length + 0.05);
}

export function unlockAudio() {
  const ac = ctx();
  if (ac && ac.state === 'suspended') ac.resume();
}

export function soundPlant() {
  tone(320, 0, 0.09, 'sine', 0.12);
  tone(480, 0.06, 0.1, 'sine', 0.1);
}

export function soundWater() {
  const ac = ctx();
  if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * 0.25, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.25;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1200;
  src.connect(filter).connect(ac.destination);
  src.start();
}

export function soundHarvest() {
  tone(660, 0, 0.12, 'triangle', 0.14);
  tone(880, 0.09, 0.16, 'triangle', 0.14);
}

export function soundCoin() {
  tone(990, 0, 0.08, 'square', 0.06);
  tone(1320, 0.07, 0.12, 'square', 0.06);
}

export function soundError() {
  tone(140, 0, 0.12, 'sawtooth', 0.06);
}
