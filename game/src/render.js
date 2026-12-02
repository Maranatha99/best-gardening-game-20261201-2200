// Kebun Senja — everything the player sees, drawn on one canvas.
// One job: turn the state into a picture (beds, plants, panels, calendar).
// Hit-testing lives here too, so input and drawing never disagree.

import { VIEW, PALETTE, CROPS, CROP_BY_ID, SEASONS, SEASON_DAYS, CYCLE_DAYS, TARGET_COINS, COLS, ROWS, LAYOUT } from './config.js';
import { growthStage, isMature } from './crops.js';
import { seasonOf, seasonIndexOf, dayInSeason, sellPrice, isBoosted } from './seasons.js';
import { harvestValue } from './shop.js';
import { mulberry32 } from './random.js';

const PLOT_W = 112;
const PLOT_H = 140;
const GAP_X = 13;
const GAP_Y = 26;

export function plotRect(row, col) {
  return {
    x: LAYOUT.garden.x + col * (PLOT_W + GAP_X),
    y: LAYOUT.garden.y + 8 + row * (PLOT_H + GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

// Panel section rectangles (shared with input.js through hitTest).
const TOOL_BUTTONS = [
  { id: 'seed', x: 816, y: 96, w: 208, h: 44, label: 'Benih' },
  { id: 'water', x: 1040, y: 96, w: 200, h: 44, label: 'Siram' },
];
const SHOP_Y = 168;
const SHOP_ROW_H = 42;
const SELL_BUTTON = { x: 816, y: 566, w: 424, h: 44 };
const END_DAY_BUTTON = { x: 816, y: 640, w: 424, h: 56 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 600} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, angle, length, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -length / 2, length * 0.32, length / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, plot, rect, now) {
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 26;
  const stage = growthStage(plot);
  const crop = CROP_BY_ID[plot.crop.id];
  const jitter = mulberry32(plot.crop.id.charCodeAt(0) * 31 + Math.round(rect.x) + Math.round(rect.y));
  const sway = Math.sin(now / 900 + rect.x) * 2;
  if (stage === 0) {
    ctx.fillStyle = '#E8D9A8';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - 12 + i * 12, base - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const height = stage === 1 ? 22 : stage === 2 ? 40 : stage === 3 ? 56 : 68;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - height / 2, cx + sway, base - height);
  ctx.stroke();
  const leaves = stage === 1 ? 2 : stage === 2 ? 4 : 6;
  for (let i = 0; i < leaves; i += 1) {
    const angle = -Math.PI / 2 + (jitter() - 0.5) * 2.4 + (i % 2 === 0 ? -0.5 : 0.5);
    const ly = base - height * (0.35 + (i / leaves) * 0.6);
    leaf(ctx, cx + sway * (i / leaves), ly, angle, 16 + stage * 4, i % 2 === 0 ? crop.leaf : PALETTE.leafDark);
  }
  if (stage >= 3) {
    const fruits = stage === 3 ? 2 : 4;
    for (let i = 0; i < fruits; i += 1) {
      const fx = cx - 16 + jitter() * 32;
      const fy = base - height * (0.55 + jitter() * 0.4);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(fx, fy, stage === 3 ? 5 : 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 4) {
    ctx.fillStyle = 'rgba(255, 240, 170, 0.9)';
    for (let i = 0; i < 3; i += 1) {
      const sx = cx - 20 + jitter() * 40;
      const sy = base - height - 8 + jitter() * 20;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
}

function drawWateringCan(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  roundRect(ctx, -14, -8, 28, 20, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(26, -12);
  ctx.lineTo(26, -6);
  ctx.lineTo(12, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, 2, 8, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawTopBar(ctx, state) {
  const bar = LAYOUT.topBar;
  const grad = ctx.createLinearGradient(0, 0, 0, bar.h);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  text(ctx, 'KEBUN SENJA', 24, 26, 26, PALETTE.ink, 800);
  text(ctx, 'Panen di Atas Langit', 24, 50, 13, PALETTE.inkSoft, 500);
  // Season calendar: 4 chips with day dots.
  const season = seasonOf(state.day);
  const calX = 400;
  SEASONS.forEach((s, i) => {
    const x = calX + i * 148;
    const active = i === seasonIndexOf(state.day);
    ctx.fillStyle = active ? '#FFFFFF' : 'rgba(255,255,255,0.55)';
    ctx.strokeStyle = active ? PALETTE.goldDark : PALETTE.panelEdge;
    ctx.lineWidth = active ? 2.5 : 1;
    roundRect(ctx, x, 10, 140, 44, 10);
    ctx.fill();
    ctx.stroke();
    text(ctx, s.name, x + 70, 22, 13, PALETTE.ink, active ? 800 : 600, 'center');
    for (let d = 0; d < SEASON_DAYS; d += 1) {
      const filled = i < seasonIndexOf(state.day) || (active && d < dayInSeason(state.day));
      ctx.fillStyle = filled ? s.tint : '#E8DCC2';
      ctx.beginPath();
      ctx.arc(x + 40 + d * 12, 40, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  text(ctx, `Hari ${state.day}`, 340, 32, 20, PALETTE.ink, 800, 'right');
  // Coins and target.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(1064, 24, 11, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'K', 1064, 24, 13, '#7A5200', 800, 'center');
  text(ctx, `${state.coins} koin`, 1082, 24, 18, PALETTE.ink, 700);
  ctx.fillStyle = '#E8DCC2';
  roundRect(ctx, 1040, 40, 216, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 1040, 40, Math.min(216, (216 * state.coins) / TARGET_COINS), 10, 5);
  ctx.fill();
  text(ctx, `Target ${TARGET_COINS}`, 1256, 32, 12, PALETTE.inkSoft, 600, 'right');
  if (state.targetReached) {
    ctx.fillStyle = 'rgba(200, 120, 30, 0.95)';
    roundRect(ctx, 400, 60, 480, 26, 13);
    ctx.fill();
    text(ctx, 'PANEN RAYA! Target 500 koin tercapai', 640, 73, 14, '#FFF6E0', 800, 'center');
  }
}

function drawGarden(ctx, state, now) {
  const g = LAYOUT.garden;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  roundRect(ctx, g.x - 8, g.y - 8, g.w + 16, g.h + 16, 14);
  ctx.fill();
  ctx.stroke();
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const plot = state.plots[row * COLS + col];
      const rect = plotRect(row, col);
      const wet = plot.moisture >= 30;
      ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soilDry;
      ctx.strokeStyle = PALETTE.soilEdge;
      ctx.lineWidth = 2;
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
      ctx.fill();
      ctx.stroke();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      for (let f = 1; f <= 3; f += 1) {
        ctx.beginPath();
        ctx.moveTo(rect.x + 8, rect.y + (rect.h / 4) * f);
        ctx.lineTo(rect.x + rect.w - 8, rect.y + (rect.h / 4) * f);
        ctx.stroke();
      }
      if (plot.crop) {
        drawPlant(ctx, plot, rect, now);
        if (isMature(plot)) {
          ctx.strokeStyle = PALETTE.gold;
          ctx.lineWidth = 3;
          roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 14);
          ctx.stroke();
          text(ctx, 'PANEN!', rect.x + rect.w / 2, rect.y + 16, 12, '#FFF3D6', 800, 'center');
        } else if (!wet) {
          text(ctx, 'haus', rect.x + rect.w / 2, rect.y + 16, 12, '#FFE9B8', 700, 'center');
        }
        const crop = CROP_BY_ID[plot.crop.id];
        text(ctx, crop.name, rect.x + rect.w / 2, rect.y + rect.h - 12, 11, '#FFF3D6', 600, 'center');
      } else {
        text(ctx, '+ tanam', rect.x + rect.w / 2, rect.y + rect.h / 2, 13, 'rgba(255,246,224,0.75)', 600, 'center');
      }
      // Moisture bar.
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      roundRect(ctx, rect.x + 8, rect.y + rect.h - 8, rect.w - 16, 5, 2.5);
      ctx.fill();
      if (plot.moisture > 0) {
        ctx.fillStyle = PALETTE.water;
        roundRect(ctx, rect.x + 8, rect.y + rect.h - 8, ((rect.w - 16) * plot.moisture) / 100, 5, 2.5);
        ctx.fill();
      }
    }
  }
}

function drawPanel(ctx, state) {
  const p = LAYOUT.panel;
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  roundRect(ctx, p.x - 8, p.y - 8, p.w + 16, p.h + 16, 14);
  ctx.fill();
  ctx.stroke();
  text(ctx, 'ALAT', 816, 84, 13, PALETTE.inkSoft, 800);
  for (const button of TOOL_BUTTONS) {
    const active = state.tool === button.id;
    ctx.fillStyle = active ? PALETTE.gold : '#FFFFFF';
    ctx.strokeStyle = active ? PALETTE.goldDark : PALETTE.panelEdge;
    ctx.lineWidth = active ? 2.5 : 1;
    roundRect(ctx, button.x, button.y, button.w, button.h, 10);
    ctx.fill();
    ctx.stroke();
    if (button.id === 'water') drawWateringCan(ctx, button.x + 24, button.y + 24, 0.7, active ? '#7A5200' : PALETTE.waterDark);
    else {
      const crop = CROP_BY_ID[state.selectedCrop];
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.arc(button.x + 28, button.y + 22, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, button.id === 'seed' ? `Benih: ${CROP_BY_ID[state.selectedCrop].name}` : 'Siram (W)', button.x + 48, button.y + 23, 15, PALETTE.ink, active ? 800 : 600);
  }
  // Seed shop.
  text(ctx, 'TOKO BENIH — klik baris untuk memilih, Beli untuk stok', 816, 158, 13, PALETTE.inkSoft, 800);
  CROPS.forEach((crop, i) => {
    const y = SHOP_Y + i * SHOP_ROW_H;
    const selected = state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#FFF0C8' : '#FFFFFF';
    ctx.strokeStyle = selected ? PALETTE.goldDark : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, 816, y, 424, 36, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(834, y + 18, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(834, y + 18, 4, 0, Math.PI * 2);
    ctx.fill();
    const boost = isBoosted(crop.id, state.day) ? ' ★ musim' : '';
    text(ctx, `${crop.name}${boost}`, 850, y + 18, 14, PALETTE.ink, selected ? 800 : 600);
    text(ctx, `${crop.days} hari`, 1010, y + 18, 13, PALETTE.inkSoft, 500);
    text(ctx, `${crop.seedPrice} koin`, 1075, y + 18, 13, PALETTE.ink, 600);
    text(ctx, `×${state.seeds[crop.id]}`, 1140, y + 18, 13, PALETTE.ink, 600);
    ctx.fillStyle = PALETTE.leaf;
    roundRect(ctx, 1170, y + 6, 58, 24, 6);
    ctx.fill();
    text(ctx, 'Beli', 1199, y + 19, 13, '#FFFFFF', 700, 'center');
  });
  // Inventory.
  text(ctx, 'INVENTARIS PANEN', 816, 440, 13, PALETTE.inkSoft, 800);
  CROPS.forEach((crop, i) => {
    const x = 816 + i * 72;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = PALETTE.panelEdge;
    roundRect(ctx, x, 452, 64, 40, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 14, 472, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `×${state.harvest[crop.id]}`, x + 40, 472, 14, PALETTE.ink, 700, 'center');
  });
  text(ctx, `Total panen: ${state.harvestedTotal}`, 816, 510, 13, PALETTE.inkSoft, 600);
  // Sell.
  const value = harvestValue(state);
  ctx.fillStyle = value > 0 ? PALETTE.gold : '#D8C9A8';
  roundRect(ctx, SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h, 10);
  ctx.fill();
  text(ctx, value > 0 ? `Jual Semua Panen (+${value} koin)` : 'Jual Semua Panen — belum ada panen', 1028, SELL_BUTTON.y + 23, 15, value > 0 ? '#7A5200' : PALETTE.inkSoft, 800, 'center');
  text(ctx, `Musim ${seasonOf(state.day).name} — ${seasonOf(state.day).note}.`, 816, 616, 12, PALETTE.inkSoft, 500);
  text(ctx, 'Tanaman musim ini dijual 1,5x.', 816, 630, 12, PALETTE.inkSoft, 500);
  // End day.
  ctx.fillStyle = PALETTE.leafDark;
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 12);
  ctx.fill();
  text(ctx, 'Akhiri Hari (Spasi)', 1028, END_DAY_BUTTON.y + 29, 18, '#FFFFFF', 800, 'center');
  // Toast.
  if (state.toast) text(ctx, state.toast, 816, 722, 13, PALETTE.ink, 600);
}

export function render(ctx, state, mouse, now) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#FFE3A6');
  sky.addColorStop(1, '#FFC98A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawTopBar(ctx, state);
  drawGarden(ctx, state, now);
  drawPanel(ctx, state);
  text(ctx, 'Klik bedeng: tanam / siram / panen  •  1-6 pilih benih  •  W siram  •  Spasi akhiri hari  •  J jual panen', 640, 782, 13, PALETTE.inkSoft, 500, 'center');
  if (state.tool === 'water' && mouse) {
    drawWateringCan(ctx, mouse.x, mouse.y - 10, 1.1, PALETTE.waterDark);
    ctx.fillStyle = PALETTE.water;
    ctx.beginPath();
    ctx.arc(mouse.x + 22, mouse.y + 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mouse.x + 18, mouse.y + 14, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Where a canvas point lands: a plot, a tool, a shop row, a button, or nothing. */
export function hitTest(state, x, y) {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const rect = plotRect(row, col);
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return { kind: 'plot', row, col };
    }
  }
  for (const button of TOOL_BUTTONS) {
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) return { kind: 'tool', id: button.id };
  }
  for (let i = 0; i < CROPS.length; i += 1) {
    const rowY = SHOP_Y + i * SHOP_ROW_H;
    if (x >= 816 && x <= 1240 && y >= rowY && y <= rowY + 36) {
      if (x >= 1170 && x <= 1228) return { kind: 'buy', id: CROPS[i].id };
      return { kind: 'select', id: CROPS[i].id };
    }
  }
  if (x >= SELL_BUTTON.x && x <= SELL_BUTTON.x + SELL_BUTTON.w && y >= SELL_BUTTON.y && y <= SELL_BUTTON.y + SELL_BUTTON.h) return { kind: 'sell' };
  if (x >= END_DAY_BUTTON.x && x <= END_DAY_BUTTON.x + END_DAY_BUTTON.w && y >= END_DAY_BUTTON.y && y <= END_DAY_BUTTON.y + END_DAY_BUTTON.h) return { kind: 'endday' };
  return { kind: 'none' };
}
