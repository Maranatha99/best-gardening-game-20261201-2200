// Kebun Senja — the game state: plots, coins, inventory, day and season.
// One job: own the shape of a save and the fresh-start values.

import { COLS, ROWS, START_COINS, CROPS } from './config.js';

export function freshPlot() {
  return { crop: null, moisture: 0 };
}

export function freshState() {
  const plots = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) plots.push(freshPlot());
  }
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 0;
    harvest[crop.id] = 0;
  }
  seeds.kangkung = 3;
  seeds.bayam = 2;
  seeds.wortel = 1;
  return {
    day: 1,
    coins: START_COINS,
    plots,
    seeds,
    harvest,
    selectedCrop: 'kangkung',
    tool: 'seed', // 'seed' or 'water'
    harvestedTotal: 0,
    targetReached: false,
    toast: '',
    toastUntil: 0,
  };
}

export function plotAt(state, row, col) {
  return state.plots[row * COLS + col];
}
