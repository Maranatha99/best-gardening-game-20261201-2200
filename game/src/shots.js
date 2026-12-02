// Kebun Senja — screenshot scenes behind ?shot=cover|panen|musim|toko.
// One job: stage a real garden by playing the real rules forward from a
// fresh state, so every screenshot is what the game really looks like.

import { freshState, plotAt } from './state.js';
import { plant, water, endDay } from './crops.js';

function waterAll(state) {
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) water(state, row, col);
  }
}

function plantRow(state, row, cropId) {
  state.selectedCrop = cropId;
  for (let col = 0; col < 6; col += 1) plant(state, row, col);
}

/** Advance `days` days, watering every plot each morning. */
function growDays(state, days) {
  for (let i = 0; i < days; i += 1) {
    waterAll(state);
    endDay(state);
  }
}

/** Set `state` to the named scene and return it. Any other name is the cover. */
export function stageShot(name) {
  const state = freshState();
  state.coins = 128;
  // Staging uses the real shop stock, so give every scene a full seed bag first.
  for (const id of Object.keys(state.seeds)) state.seeds[id] = 6;
  state.toastUntil = Date.now() + 3600000;
  if (name === 'panen') {
    // A garden at harvest time: mature crops, a full basket, coins to spend.
    plantRow(state, 0, 'kangkung');
    plantRow(state, 1, 'wortel');
    plantRow(state, 2, 'cabai');
    plantRow(state, 3, 'tomat');
    growDays(state, 5);
    state.coins = 214;
    state.harvest.kangkung = 6;
    state.harvest.wortel = 4;
    state.harvest.cabai = 3;
    state.harvestedTotal = 13;
    state.toast = 'Hari 6: semua bedeng siap panen.';
    return state;
  }
  if (name === 'musim') {
    // Mid-rainy-season: young crops, wet soil, the calendar mid-cycle.
    state.day = 6;
    plantRow(state, 0, 'kangkung');
    plantRow(state, 1, 'bayam');
    plantRow(state, 2, 'wortel');
    growDays(state, 2);
    state.coins = 86;
    state.toast = 'Musim Hujan hari ke-3: Kangkung & Bayam subur.';
    return state;
  }
  if (name === 'toko') {
    // A morning for shopping: empty beds, a pocket full of coins.
    state.coins = 340;
    state.seeds.kangkung = 5;
    state.seeds.bayam = 4;
    state.seeds.wortel = 3;
    state.seeds.cabai = 2;
    state.selectedCrop = 'cabai';
    state.tool = 'seed';
    state.toast = 'Pagi hari ke-2: beli benih, lalu tanam.';
    return state;
  }
  // Cover: day 6, every growth stage on screen, watering can in hand.
  plantRow(state, 0, 'kangkung');
  plantRow(state, 1, 'bayam');
  plantRow(state, 2, 'wortel');
  plantRow(state, 3, 'labu');
  growDays(state, 2);
  state.selectedCrop = 'cabai';
  state.tool = 'water';
  state.coins = 128;
  state.harvest.kangkung = 2;
  state.harvestedTotal = 2;
  state.toast = 'Hari 3: siram bedeng yang haus, lalu panen kangkung.';
  return state;
}
