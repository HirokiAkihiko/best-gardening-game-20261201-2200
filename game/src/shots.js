// Kebun Senja — screenshot scenes: each shot plays the real rules forward
// from a fresh garden for a fixed script, so the frame is what a real game
// looks like at that moment, and the same seed always gives the same frame.
import { CROP_ORDER } from './config.js';
import { newWorld, plant, water, harvest, advanceDay, sellAll } from './world.js';

function sow(world, cropId, indexes) {
  world.selectedCrop = cropId;
  world.tool = 'plant';
  for (const i of indexes) plant(world, i);
}

// A staged scene starts with a stocked seed pouch, like a gardener who
// bought seeds before the screenshot — the shop then still shows stock.
function stockSeeds(world) {
  world.seeds = { wortel: 4, tomat: 3, stroberi: 2, labu: 2 };
}

function soak(world, indexes) {
  world.tool = 'water';
  for (const i of indexes) water(world, i);
}

function waterAll(world) {
  for (let i = 0; i < world.plots.length; i += 1) {
    if (world.plots[i].crop) water(world, i);
  }
}

function day(world) {
  advanceDay(world);
  waterAll(world);
}

// Cover: day 3 of spring, beds at every stage, gardener mid-watering.
function stageCover(world) {
  stockSeeds(world);
  sow(world, 'wortel', [0, 4]);
  sow(world, 'tomat', [1, 5, 9]);
  sow(world, 'stroberi', [2, 6]);
  sow(world, 'labu', [3]);
  waterAll(world);
  day(world);
  sow(world, 'wortel', [8]);
  waterAll(world);
  day(world);
  waterAll(world);
  world.plots[7].weed = true;
  world.mouse = { x: 440, y: 678, inside: true };
  world.tool = 'water';
  return world;
}

// Watering: a young garden, can in hand, droplets over a thirsty bed.
function stageWater(world) {
  stockSeeds(world);
  sow(world, 'wortel', [0, 1, 4, 5]);
  sow(world, 'tomat', [2, 6]);
  sow(world, 'stroberi', [10]);
  waterAll(world);
  day(world);
  world.mouse = { x: 350, y: 290, inside: true };
  world.tool = 'water';
  return world;
}

// Harvest: ripe tomatoes and pumpkins, a full basket, coins already earned.
function stageHarvest(world) {
  stockSeeds(world);
  sow(world, 'tomat', [0, 1, 4, 5]);
  sow(world, 'labu', [2, 3]);
  sow(world, 'wortel', [8, 9]);
  waterAll(world);
  for (let d = 0; d < 5; d += 1) day(world);
  harvest(world, 0);
  harvest(world, 1);
  harvest(world, 8);
  world.basket.tomat += 2;
  world.basket.labu += 1;
  world.coins = 186;
  world.mouse = { x: 770, y: 300, inside: true };
  world.tool = 'harvest';
  return world;
}

// Autumn: the season has turned, pumpkins glow, calendar shows the change.
function stageAutumn(world) {
  stockSeeds(world);
  sow(world, 'labu', [0, 1, 2, 3]);
  sow(world, 'tomat', [4, 5]);
  sow(world, 'stroberi', [6]);
  sow(world, 'wortel', [8, 9, 10]);
  waterAll(world);
  for (let d = 0; d < 8; d += 1) day(world);
  harvest(world, 8);
  sellAll(world);
  world.mouse = { x: 774, y: 170, inside: true };
  world.tool = 'plant';
  world.selectedCrop = 'labu';
  return world;
}

const STAGES = { cover: stageCover, water: stageWater, harvest: stageHarvest, autumn: stageAutumn };

export function stageShot(name, seed = 7) {
  const world = newWorld(seed);
  const stage = STAGES[name] || STAGES.cover;
  stage(world);
  return world;
}
