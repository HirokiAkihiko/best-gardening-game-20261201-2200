// Kebun Senja — input: mouse clicks and keyboard, mapped to world actions
// and to the sidebar's buttons. Hit-testing lives here, rules live in world.
import { GARDEN, SIDEBAR, CROPS, CROP_ORDER, TOOLS } from './config.js';
import {
  plotAt, applyTool, buySeed, sellAll, advanceDay, newWorld, say, basketLines,
} from './world.js';

function inRect(x, y, rx, ry, rw, rh) {
  return x >= rx && x < rx + rw && y >= ry && y < ry + rh;
}

export function sidebarHit(world, x, y) {
  const { x: sx, y: sy, w } = SIDEBAR;
  // Tool rows (must mirror render.js drawSidebar exactly).
  let cy = sy + 28 + 34;
  for (const id of ['plant', 'water', 'harvest', 'weed']) {
    if (inRect(x, y, sx + 14, cy - 18, w - 28, 26)) {
      world.tool = id;
      say(world, `Perkakas: ${TOOLS[id].name} — ${TOOLS[id].hint}.`);
      return true;
    }
    cy += 30;
  }
  // Seed shop rows.
  cy += 26 + 28;
  for (const id of CROP_ORDER) {
    if (inRect(x, y, sx + 14, cy - 16, w - 28, 42)) {
      world.selectedCrop = id;
      world.tool = 'plant';
      const err = buySeed(world, id);
      if (err) say(world, err);
      return true;
    }
    cy += 48;
  }
  // Basket title + lines, then the sell-all button.
  cy += 26 + basketLines(world) * 20 + 6;
  if (inRect(x, y, sx + 14, cy - 16, w - 28, 34)) {
    const err = sellAll(world);
    if (err) say(world, err);
    return true;
  }
  cy += 48;
  if (inRect(x, y, sx + 14, cy - 16, w - 28, 34)) {
    advanceDay(world);
    return true;
  }
  return false;
}

export function handleClick(world, x, y, onSound) {
  if (world.over) return;
  if (sidebarHit(world, x, y)) { onSound('click'); return; }
  const hit = plotAt(world, x, y);
  if (!hit) return;
  const err = applyTool(world, hit.index);
  if (err) {
    say(world, err);
    onSound('deny');
  } else {
    onSound(world.tool === 'water' ? 'water' : world.tool === 'harvest' ? 'harvest' : 'plant');
  }
}

export function handleKey(world, key, onSound) {
  const k = key.toLowerCase();
  if (k === 'r') {
    const fresh = newWorld(world.seed);
    Object.assign(world, fresh);
    say(world, 'Musim baru dimulai — tanam benih pertamamu!');
    return;
  }
  if (k === 'p') { world.paused = !world.paused; return; }
  if (k === 'm') { world.muted = !world.muted; say(world, world.muted ? 'Suara dimatikan.' : 'Suara dinyalakan.'); return; }
  if (world.over || world.paused) return;
  if (k === ' ') { advanceDay(world); onSound('day'); return; }
  if (k === 's') { const err = sellAll(world); if (err) say(world, err); else onSound('sell'); return; }
  const seedIndex = ['1', '2', '3', '4'].indexOf(k);
  if (seedIndex >= 0) {
    world.selectedCrop = CROP_ORDER[seedIndex];
    world.tool = 'plant';
    say(world, `Benih dipilih: ${CROPS[CROP_ORDER[seedIndex]].name}.`);
    return;
  }
  if (k === 'q') { world.tool = 'water'; say(world, 'Perkakas: Siram.'); return; }
  if (k === 'e') { world.tool = 'harvest'; say(world, 'Perkakas: Panen.'); return; }
  if (k === 'f') { world.tool = 'weed'; say(world, 'Perkakas: Cabut Gulma.'); return; }
}

export function canvasPos(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height),
  };
}
