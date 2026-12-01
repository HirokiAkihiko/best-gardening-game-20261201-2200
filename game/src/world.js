// Kebun Senja — world: the garden's state and every rule that changes it.
// The renderer only draws this state; input only calls these functions.
import {
  CROPS, CROP_ORDER, GARDEN, SEASONS, TOTAL_DAYS, START_COINS,
  WATER_PER_CAN, WEED_CHANCE, WEATHER,
} from './config.js';
import { makeRng, rollWeather } from './random.js';

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 30, weed: false, wilted: false, dryDays: 0 };
}

export function newWorld(seed = 7) {
  const plots = [];
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i += 1) plots.push(emptyPlot());
  return {
    seed,
    day: 1,
    coins: START_COINS,
    seeds: { wortel: 3, tomat: 2, stroberi: 1, labu: 0 },
    basket: { wortel: 0, tomat: 0, stroberi: 0, labu: 0 },
    plots,
    selectedCrop: 'wortel',
    tool: 'plant',
    weather: 'cerah',
    over: false,
    paused: false,
    muted: false,
    log: ['Selamat datang di Kebun Senja — tanam benih pertamamu!'],
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, earned: 0 },
    mouse: { x: 640, y: 360, inside: false },
    flash: null,
    rng: makeRng(seed),
  };
}

export function seasonOf(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASONS[0].days));
  return SEASONS[index];
}

export function seasonDay(day) {
  return ((day - 1) % SEASONS[0].days) + 1;
}

export function isRipe(plot) {
  if (!plot.crop) return false;
  return plot.growth >= CROPS[plot.crop].days;
}

export function stageOf(plot) {
  if (!plot.crop) return 0;
  const crop = CROPS[plot.crop];
  const ratio = plot.growth / crop.days;
  if (ratio <= 0) return 1;
  if (ratio < 0.4) return 2;
  if (ratio < 0.75) return 3;
  if (ratio < 1) return 4;
  return 5;
}

export function sellPriceOf(cropId, day) {
  const crop = CROPS[cropId];
  const bonus = seasonOf(day).id === crop.favourite ? 1.5 : 1;
  return Math.round(crop.sellPrice * bonus);
}

export function say(world, text) {
  world.log.unshift(text);
  if (world.log.length > 4) world.log.length = 4;
}

export function plotAt(world, x, y) {
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const px = GARDEN.x + col * (GARDEN.plotW + GARDEN.gap);
      const py = GARDEN.y + row * (GARDEN.plotH + GARDEN.gap);
      if (x >= px && x < px + GARDEN.plotW && y >= py && y < py + GARDEN.plotH) {
        return { index: row * GARDEN.cols + col, plot: world.plots[row * GARDEN.cols + col], x: px, y: py };
      }
    }
  }
  return null;
}

export function plant(world, index) {
  const plot = world.plots[index];
  if (world.over) return 'Musim sudah berakhir — tekan R untuk berkebun lagi.';
  if (plot.crop) return 'Bedeng ini sudah ditanami.';
  if (plot.weed) return 'Cabut dulu gulmanya.';
  const cropId = world.selectedCrop;
  if (world.seeds[cropId] <= 0) return `Tidak ada benih ${CROPS[cropId].name} — beli dulu di toko benih.`;
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 40);
  plot.wilted = false;
  plot.dryDays = 0;
  world.stats.planted += 1;
  world.flash = { kind: 'plant', index, t: 0 };
  say(world, `${CROPS[cropId].name} ditanam — siram agar tumbuh.`);
  return null;
}

export function water(world, index) {
  const plot = world.plots[index];
  if (world.over) return 'Musim sudah berakhir.';
  if (!plot.crop) return 'Tidak ada tanaman untuk disiram.';
  if (plot.moisture >= 95) return 'Tanah sudah basah kuyup.';
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_CAN);
  plot.wilted = false;
  plot.dryDays = 0;
  world.stats.watered += 1;
  world.flash = { kind: 'water', index, t: 0 };
  say(world, `Disiram — kelembapan bedeng naik ke ${Math.round(plot.moisture)}%.`);
  return null;
}

export function harvest(world, index) {
  const plot = world.plots[index];
  if (world.over) return 'Musim sudah berakhir.';
  if (!plot.crop) return 'Bedeng ini kosong.';
  if (!isRipe(plot)) return `${CROPS[plot.crop].name} belum matang — tunggu ${CROPS[plot.crop].days - plot.growth} hari lagi.`;
  world.basket[plot.crop] += 1;
  world.stats.harvested += 1;
  say(world, `${CROPS[plot.crop].name} dipanen! Jual di keranjang untuk koin.`);
  world.flash = { kind: 'harvest', index, t: 0 };
  world.plots[index] = emptyPlot();
  world.plots[index].moisture = 45;
  return null;
}

export function clearWeed(world, index) {
  const plot = world.plots[index];
  if (!plot.weed) return 'Tidak ada gulma di sini.';
  plot.weed = false;
  world.flash = { kind: 'weed', index, t: 0 };
  say(world, 'Gulma dicabut — bedeng siap ditanami lagi.');
  return null;
}

export function applyTool(world, index) {
  if (world.tool === 'plant') return plant(world, index);
  if (world.tool === 'water') return water(world, index);
  if (world.tool === 'harvest') return harvest(world, index);
  return clearWeed(world, index);
}

export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.coins < crop.seedPrice) return `Koin tidak cukup — benih ${crop.name} seharga ${crop.seedPrice}.`;
  world.coins -= crop.seedPrice;
  world.seeds[cropId] += 1;
  say(world, `Beli 1 benih ${crop.name} (${crop.seedPrice} koin).`);
  return null;
}

export function sellAll(world) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = world.basket[id];
    if (!n) continue;
    const price = sellPriceOf(id, world.day);
    total += n * price;
    count += n;
    world.basket[id] = 0;
  }
  if (!count) return 'Keranjang kosong — panen dulu.';
  world.coins += total;
  world.stats.sold += count;
  world.stats.earned += total;
  say(world, `Terjual ${count} hasil panen — +${total} koin!`);
  return null;
}

export function advanceDay(world) {
  if (world.over) return;
  const weather = world.weather;
  const info = WEATHER[weather];
  for (let i = 0; i < world.plots.length; i += 1) {
    const plot = world.plots[i];
    if (info.rain) {
      plot.moisture = 100;
    } else {
      plot.moisture = Math.max(0, plot.moisture - info.dry);
    }
    if (plot.crop) {
      if (plot.moisture > 20) {
        plot.growth = Math.min(CROPS[plot.crop].days, plot.growth + 1);
        plot.wilted = false;
        plot.dryDays = 0;
      } else {
        plot.dryDays += 1;
        plot.wilted = true;
        if (plot.dryDays >= 2) {
          say(world, `${CROPS[plot.crop].name} layu dan mati karena kekeringan.`);
          world.plots[i] = emptyPlot();
          continue;
        }
      }
    }
    if (!plot.crop && !plot.weed && world.rng() < WEED_CHANCE) plot.weed = true;
  }
  if (world.day >= TOTAL_DAYS) {
    world.over = true;
    say(world, 'Musim berkebun selesai! Lihat hasil panenmu.');
    return;
  }
  world.day += 1;
  world.weather = rollWeather(world.rng);
  say(world, `Hari ${world.day} — ${seasonOf(world.day).name}, cuaca ${WEATHER[world.weather].name.toLowerCase()}.`);
}

export function basketValue(world) {
  let total = 0;
  for (const id of CROP_ORDER) total += world.basket[id] * sellPriceOf(id, world.day);
  return total;
}

// How many basket lines the sidebar draws (at least one, the empty note),
// so the renderer and the click hit-test agree on where the buttons sit.
export function basketLines(world) {
  let n = 0;
  for (const id of CROP_ORDER) if (world.basket[id]) n += 1;
  return Math.max(1, n);
}

export function finalGrade(world) {
  const score = world.coins + world.stats.earned;
  if (world.coins >= 400) return { title: 'PANEN RAYA!', note: 'Kebunmu legendaris — pasar berebut hasilmu.' };
  if (world.coins >= 250) return { title: 'Petani Handal', note: 'Panen melimpah, pelanggan setia berdatangan.' };
  if (world.coins >= 120) return { title: 'Kebun Subur', note: 'Hasil bagus — musim depan tanam lebih berani.' };
  return { title: 'Tukang Kebun Pemula', note: 'Tanah sudah hangat — coba tanam labu musim depan.' };
}
