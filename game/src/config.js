// Kebun Senja — tuning table: every number the garden runs on lives here,
// so the world, the shop and the renderer all agree on one source of truth.
export const CANVAS = { width: 1280, height: 720 };

export const GARDEN = {
  cols: 4,
  rows: 3,
  x: 24,
  y: 84,
  plotW: 204,
  plotH: 172,
  gap: 12,
};

export const SIDEBAR = { x: 896, y: 84, w: 360, h: 576 };

// Four crops, four different clocks. The choice that matters is always
// "plant the quick coin now, or the slow prize the season rewards".
export const CROPS = {
  wortel: {
    id: 'wortel', name: 'Wortel', emoji: '🥕', days: 2, seedPrice: 4,
    sellPrice: 14, favourite: 'semi', colour: '#e8632c', leaf: '#3f9e4d',
    blurb: 'Cepat panen, untung kecil',
  },
  tomat: {
    id: 'tomat', name: 'Tomat', emoji: '🍅', days: 3, seedPrice: 8,
    sellPrice: 26, favourite: 'panas', colour: '#d9382b', leaf: '#2f7d3a',
    blurb: 'Seimbang, buahnya lebat',
  },
  stroberi: {
    id: 'stroberi', name: 'Stroberi', emoji: '🍓', days: 4, seedPrice: 12,
    sellPrice: 40, favourite: 'panas', colour: '#e23b6e', leaf: '#3f9e4d',
    blurb: 'Manis, harga tinggi',
  },
  labu: {
    id: 'labu', name: 'Labu', emoji: '🎃', days: 5, seedPrice: 15,
    sellPrice: 55, favourite: 'gugur', colour: '#f08c1a', leaf: '#4a7d2e',
    blurb: 'Lambat, hadiah terbesar',
  },
};
export const CROP_ORDER = ['wortel', 'tomat', 'stroberi', 'labu'];

// Growth is drawn in five visible stages: seed, sprout, young, grown, ripe.
export const STAGES = ['benih', 'tunas', 'muda', 'dewasa', 'siap panen'];

export const SEASONS = [
  { id: 'semi', name: 'Semi', emoji: '🌸', sky: '#bfe3c0', ground: '#7fb069', days: 4 },
  { id: 'panas', name: 'Panas', emoji: '☀️', sky: '#ffe9a8', ground: '#a8b35a', days: 4 },
  { id: 'gugur', name: 'Gugur', emoji: '🍂', sky: '#f6c98f', ground: '#b08954', days: 4 },
  { id: 'dingin', name: 'Dingin', emoji: '❄️', sky: '#cfe4f2', ground: '#8fa8b8', days: 4 },
];
export const TOTAL_DAYS = 16;
export const SEASON_BONUS = 1.5;
export const START_COINS = 60;
export const GOAL_COINS = 400;
export const WATER_PER_CAN = 60;
export const DRY_PER_DAY = 35;
export const WEED_CHANCE = 0.22;

export const TOOLS = {
  plant: { id: 'plant', name: 'Tanam', key: '1', hint: 'Pilih benih, klik bedeng kosong' },
  water: { id: 'water', name: 'Siram', key: '2', hint: 'Klik bedeng untuk menyiram' },
  harvest: { id: 'harvest', name: 'Panen', key: '3', hint: 'Klik tanaman matang' },
  weed: { id: 'weed', name: 'Cabut Gulma', key: '4', hint: 'Klik gulma untuk mencabut' },
};
export const TOOL_ORDER = ['plant', 'water', 'harvest', 'weed'];

export const WEATHER = {
  cerah: { name: 'Cerah', emoji: '☀️', dry: 50, rain: false },
  berawan: { name: 'Berawan', emoji: '⛅', dry: 25, rain: false },
  hujan: { name: 'Hujan', emoji: '🌧️', dry: 0, rain: true },
};
