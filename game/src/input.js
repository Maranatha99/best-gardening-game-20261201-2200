// Kebun Senja — pointer and keyboard input.
// One job: turn clicks and keys into game actions (never draw, never rule).

import { CROPS } from './config.js';
import { plant, water, harvest, endDay, isMature } from './crops.js';
import { buySeed, sellHarvest } from './shop.js';
import { hitTest } from './render.js';
import { unlockAudio, soundPlant, soundWater, soundHarvest, soundCoin, soundError } from './audio.js';

function setToast(state, message) {
  state.toast = message;
  state.toastUntil = Date.now() + 4000;
}

/** Handle one canvas click at canvas coordinates. */
export function handleClick(state, x, y) {
  unlockAudio();
  const hit = hitTest(state, x, y);
  if (hit.kind === 'plot') {
    const plot = state.plots[hit.row * 6 + hit.col];
    if (isMature(plot)) {
      const id = harvest(state, hit.row, hit.col);
      soundHarvest();
      setToast(state, `Panen ${id} masuk inventaris.`);
      return;
    }
    if (state.tool === 'water') {
      water(state, hit.row, hit.col);
      soundWater();
      return;
    }
    const message = plant(state, hit.row, hit.col);
    if (message) {
      soundError();
      setToast(state, message);
    } else {
      soundPlant();
    }
    return;
  }
  if (hit.kind === 'tool') {
    state.tool = hit.id;
    return;
  }
  if (hit.kind === 'select') {
    state.selectedCrop = hit.id;
    state.tool = 'seed';
    return;
  }
  if (hit.kind === 'buy') {
    const message = buySeed(state, hit.id);
    if (message) {
      soundError();
      setToast(state, message);
    } else {
      soundCoin();
      state.selectedCrop = hit.id;
      state.tool = 'seed';
    }
    return;
  }
  if (hit.kind === 'sell') {
    const earned = sellHarvest(state);
    if (earned > 0) {
      soundCoin();
      setToast(state, `Panen terjual: +${earned} koin.`);
      if (!state.targetReached && state.coins >= 500) state.targetReached = true;
    } else {
      soundError();
      setToast(state, 'Belum ada panen untuk dijual.');
    }
    return;
  }
  if (hit.kind === 'endday') {
    const summary = endDay(state);
    setToast(state, summary);
  }
}

/** Handle one key press. Returns true when the key did something. */
export function handleKey(state, key) {
  if (key >= '1' && key <= '6') {
    state.selectedCrop = CROPS[Number(key) - 1].id;
    state.tool = 'seed';
    return true;
  }
  if (key === 'w' || key === 'W') {
    state.tool = state.tool === 'water' ? 'seed' : 'water';
    return true;
  }
  if (key === ' ') {
    const summary = endDay(state);
    setToast(state, summary);
    return true;
  }
  if (key === 'j' || key === 'J') {
    const earned = sellHarvest(state);
    if (earned > 0) {
      soundCoin();
      setToast(state, `Panen terjual: +${earned} koin.`);
      if (!state.targetReached && state.coins >= 500) state.targetReached = true;
    } else {
      setToast(state, 'Belum ada panen untuk dijual.');
    }
    return true;
  }
  return false;
}
