// Kebun Senja — bootstrap: canvas setup, the loop, input wiring, ?shot scenes.
// One job: start the game and keep it drawing; the rules live elsewhere.

import { VIEW } from './config.js';
import { freshState } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const state = shotName ? stageShot(shotName) : freshState();
const mouse = { x: -100, y: -100 };

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const point = toCanvas(event);
  mouse.x = point.x;
  mouse.y = point.y;
});

canvas.addEventListener('pointerdown', (event) => {
  const point = toCanvas(event);
  handleClick(state, point.x, point.y);
  announce();
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  if (handleKey(state, event.key)) announce();
});

function announce() {
  const mature = state.plots.filter((p) => p.crop && p.crop.growth >= 2).length;
  statusEl.textContent = `Hari ${state.day}. Koin ${state.coins}. ${mature} tanaman tumbuh. ${state.toast}`;
}

function frame(now) {
  // Staged screenshot scenes keep their toast on screen.
  if (!shotName && state.toast && Date.now() > state.toastUntil) state.toast = '';
  render(ctx, state, mouse, now);
  requestAnimationFrame(frame);
}

// Exposed for scripted playtests: the live state and the same actions a
// player uses, so a test can plant, water, harvest and end days by hand.
window.KebunSenja = { state, handleClick, handleKey, stageShot };

fitCanvas();
window.addEventListener('resize', fitCanvas);
announce();
requestAnimationFrame(frame);
