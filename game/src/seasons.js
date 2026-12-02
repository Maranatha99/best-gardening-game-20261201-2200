// Kebun Senja — the season calendar: 4 seasons, 5 days each, cycling.
// One job: answer which season a day falls in and which crops it rewards.

import { SEASONS, SEASON_DAYS, CYCLE_DAYS, CROP_BY_ID } from './config.js';

export function seasonOf(day) {
  const index = Math.floor(((day - 1) % CYCLE_DAYS) / SEASON_DAYS);
  return SEASONS[index];
}

export function seasonIndexOf(day) {
  return Math.floor(((day - 1) % CYCLE_DAYS) / SEASON_DAYS);
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}

/** Sell price of one harvest of `crop` on `day` (1.5x when the season rewards it). */
export function sellPrice(cropId, day) {
  const crop = CROP_BY_ID[cropId];
  const season = seasonOf(day);
  return crop.bonus === season.name ? Math.round(crop.sell * 1.5) : crop.sell;
}

/** Is this crop boosted by today's season? */
export function isBoosted(cropId, day) {
  return CROP_BY_ID[cropId].bonus === seasonOf(day).name;
}
