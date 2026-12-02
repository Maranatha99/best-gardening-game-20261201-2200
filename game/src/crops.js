// Kebun Senja — crop rules: plant, water, grow overnight, harvest.
// One job: the rules that turn clicks and days into a garden.

import { CROP_BY_ID, MOISTURE_AFTER_WATER, MOISTURE_DRAIN_PER_DAY, MOISTURE_NEEDED_TO_GROW } from './config.js';
import { plotAt } from './state.js';

/** Growth stage 0..4 of a planted crop: 0 seed, 1 sprout, 2 growing, 3 almost, 4 mature. */
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROP_BY_ID[plot.crop.id];
  if (plot.crop.growth >= crop.days) return 4;
  return Math.min(3, Math.floor((plot.crop.growth / crop.days) * 4));
}

export function isMature(plot) {
  return plot.crop !== null && growthStage(plot) === 4;
}

/** Plant the selected seed in an empty plot. Returns a message or ''. */
export function plant(state, row, col) {
  const plot = plotAt(state, row, col);
  if (plot.crop) return 'Bedeng ini sudah ditanami.';
  if (state.seeds[state.selectedCrop] <= 0) return 'Benih habis — beli di toko benih.';
  state.seeds[state.selectedCrop] -= 1;
  plot.crop = { id: state.selectedCrop, growth: 0 };
  plot.moisture = 25;
  return '';
}

/** Water a plot: soil moisture jumps to full. */
export function water(state, row, col) {
  const plot = plotAt(state, row, col);
  plot.moisture = MOISTURE_AFTER_WATER;
  return '';
}

/** Harvest a mature crop into the inventory. Returns the crop id or ''. */
export function harvest(state, row, col) {
  const plot = plotAt(state, row, col);
  if (!isMature(plot)) return '';
  const id = plot.crop.id;
  state.harvest[id] += 1;
  state.harvestedTotal += 1;
  plot.crop = null;
  plot.moisture = 20;
  return id;
}

/**
 * End the day: watered crops grow one step, soil dries, the day advances.
 * Returns a short summary of what happened.
 */
export function endDay(state) {
  let grew = 0;
  let thirsty = 0;
  let ready = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    if (plot.moisture >= MOISTURE_NEEDED_TO_GROW) {
      plot.crop.growth += 1;
      grew += 1;
    } else {
      thirsty += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRAIN_PER_DAY);
    if (isMature(plot)) ready += 1;
  }
  state.day += 1;
  const parts = [];
  if (grew > 0) parts.push(`${grew} tanaman tumbuh`);
  if (thirsty > 0) parts.push(`${thirsty} tanaman haus — siram dulu`);
  if (ready > 0) parts.push(`${ready} siap panen`);
  return parts.length > 0 ? `Hari ${state.day}: ${parts.join(', ')}.` : `Hari ${state.day} dimulai.`;
}
