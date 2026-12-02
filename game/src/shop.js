// Kebun Senja — the seed shop and the harvest market.
// One job: coins in, seeds out; harvest in, coins out.

import { CROP_BY_ID } from './config.js';
import { sellPrice } from './seasons.js';

/** Buy one seed of `cropId`. Returns a message or ''. */
export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seedPrice) return 'Koin kurang — panen dulu.';
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  return '';
}

/** Coins the whole harvest is worth today (season bonus included). */
export function harvestValue(state) {
  let total = 0;
  for (const id of Object.keys(state.harvest)) {
    total += state.harvest[id] * sellPrice(id, state.day);
  }
  return total;
}

/** Sell every harvested crop. Returns the coins earned. */
export function sellHarvest(state) {
  const value = harvestValue(state);
  if (value <= 0) return 0;
  for (const id of Object.keys(state.harvest)) state.harvest[id] = 0;
  state.coins += value;
  return value;
}
