// Kebun Senja — configuration: palette, crops, seasons, layout.
// One job: every number the rest of the game reads lives here.

export const VIEW = { width: 1280, height: 800 };

export const PALETTE = {
  skyTop: '#FFE9B8',
  skyBottom: '#FFD9A0',
  panel: '#FFF6E0',
  panelEdge: '#E3C98F',
  ink: '#4A3220',
  inkSoft: '#7A5A38',
  soilDry: '#A97A4E',
  soilWet: '#6B4226',
  soilEdge: '#5A3A22',
  leaf: '#5E8C4A',
  leafDark: '#3E5C3A',
  gold: '#E8A93D',
  goldDark: '#C07F1F',
  water: '#5FA8C9',
  waterDark: '#3E7FA3',
  danger: '#C65A3A',
  ok: '#6FA85C',
};

// Six crops. days = watered days to maturity. sell = base coins per harvest.
export const CROPS = [
  { id: 'kangkung', name: 'Kangkung', days: 2, seedPrice: 5, sell: 12, leaf: '#4E9B47', fruit: '#7CC46A', bonus: 'Hujan' },
  { id: 'bayam', name: 'Bayam', days: 2, seedPrice: 6, sell: 14, leaf: '#3F8F5F', fruit: '#8FD694', bonus: 'Hujan' },
  { id: 'wortel', name: 'Wortel', days: 3, seedPrice: 10, sell: 24, leaf: '#5E8C4A', fruit: '#E07B39', bonus: 'Pancaroba' },
  { id: 'cabai', name: 'Cabai', days: 4, seedPrice: 15, sell: 38, leaf: '#4A7A3A', fruit: '#D43D2A', bonus: 'Kemarau' },
  { id: 'tomat', name: 'Tomat', days: 5, seedPrice: 20, sell: 50, leaf: '#4E7A35', fruit: '#E84A3A', bonus: 'Panen Raya' },
  { id: 'labu', name: 'Labu', days: 7, seedPrice: 30, sell: 90, leaf: '#6B8F3A', fruit: '#E8A93D', bonus: 'Panen Raya' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Four seasons, 5 days each, in order. bonus: crops that sell for 1.5x.
export const SEASONS = [
  { name: 'Kemarau', days: 5, tint: '#F2A950', note: 'Cabai panen manis' },
  { name: 'Hujan', days: 5, tint: '#6FA8C9', note: 'Kangkung & Bayam subur' },
  { name: 'Pancaroba', days: 5, tint: '#C98FA8', note: 'Wortel tumbuh cepat' },
  { name: 'Panen Raya', days: 5, tint: '#E8A93D', note: 'Tomat & Labu mahal' },
];

export const SEASON_DAYS = 5;
export const CYCLE_DAYS = SEASONS.length * SEASON_DAYS; // 20
export const TARGET_COINS = 500;
export const START_COINS = 40;
export const COLS = 6;
export const ROWS = 4;
export const MOISTURE_AFTER_WATER = 100;
export const MOISTURE_DRAIN_PER_DAY = 45;
export const MOISTURE_NEEDED_TO_GROW = 30;

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  garden: { x: 24, y: 84, w: 752, h: 664 },
  panel: { x: 800, y: 84, w: 456, h: 664 },
  hintBar: { x: 0, y: 764, w: 1280, h: 36 },
};
