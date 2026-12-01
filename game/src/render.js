// Kebun Senja — render: every pixel on the canvas is drawn here, from the
// world state only. No images, no fonts from the network — shapes and text.
import {
  CANVAS, GARDEN, SIDEBAR, CROPS, CROP_ORDER, SEASONS, TOTAL_DAYS,
  SEASON_BONUS, GOAL_COINS, TOOLS, TOOL_ORDER, WEATHER,
} from './config.js';
import { seasonOf, seasonDay, isRipe, stageOf, sellPriceOf, basketValue, basketLines, finalGrade } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, colour, align = 'left', bold = false) {
  ctx.fillStyle = colour;
  ctx.font = `${bold ? '700' : '400'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function drawPlant(ctx, cx, baseY, crop, stage, wilted, t) {
  const sway = wilted ? 0 : Math.sin(t / 500 + cx) * 2;
  if (stage === 1) {
    ctx.fillStyle = '#8a6d3b';
    for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.arc(cx + dx, baseY - 4, 3, 0, Math.PI * 2); ctx.fill(); }
    return;
  }
  const leaf = crop.leaf;
  const stemH = stage === 2 ? 16 : stage === 3 ? 30 : stage === 4 ? 42 : 46;
  ctx.strokeStyle = wilted ? '#8a7a4a' : '#2f7d3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - stemH / 2, cx + sway * 1.5, baseY - stemH);
  ctx.stroke();
  ctx.fillStyle = wilted ? '#9a8a4a' : leaf;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 12, baseY - stemH * 0.55, 12, 6, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 2) return;
  // The crop itself, drawn differently per kind so each is recognisable.
  ctx.fillStyle = crop.colour;
  if (crop.id === 'wortel') {
    // Carrot root: wide at the top, tapering down into the soil.
    ctx.beginPath();
    ctx.moveTo(cx - 7, baseY - stemH - 16);
    ctx.lineTo(cx + 7, baseY - stemH - 16);
    ctx.lineTo(cx, baseY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b34a12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 3, baseY - stemH - 8); ctx.lineTo(cx + 3, baseY - stemH - 8); ctx.stroke();
  } else if (crop.id === 'tomat') {
    for (const [dx, dy, r] of [[-9, -stemH - 4, 7], [9, -stemH - 8, 7], [0, -stemH - 14, 8]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.id === 'stroberi') {
    ctx.beginPath();
    ctx.moveTo(cx, baseY - stemH - 20);
    ctx.quadraticCurveTo(cx + 11, baseY - stemH - 6, cx, baseY - stemH + 2);
    ctx.quadraticCurveTo(cx - 11, baseY - stemH - 6, cx, baseY - stemH - 20);
    ctx.fill();
    ctx.fillStyle = '#fff';
    for (const [dx, dy] of [[-4, -12], [4, -10], [0, -6]]) { ctx.fillRect(cx + dx - 1, baseY + dy, 2, 2); }
  } else {
    ctx.beginPath();
    ctx.ellipse(cx, baseY - stemH - 6, 15, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, baseY - stemH - 16); ctx.quadraticCurveTo(cx + 3, baseY - stemH - 22, cx + 6, baseY - stemH - 20); ctx.stroke();
  }
  if (stage === 5) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, baseY - stemH - 8, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawPlot(ctx, world, index, t) {
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  const x = GARDEN.x + col * (GARDEN.plotW + GARDEN.gap);
  const y = GARDEN.y + row * (GARDEN.plotH + GARDEN.gap);
  const plot = world.plots[index];
  const season = seasonOf(world.day);
  ctx.fillStyle = plot.moisture > 60 ? '#5d4126' : plot.moisture > 20 ? '#7a5230' : '#9c7448';
  roundRect(ctx, x, y, GARDEN.plotW, GARDEN.plotH, 12);
  ctx.fill();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + 10, y + i * 38); ctx.lineTo(x + GARDEN.plotW - 10, y + i * 38); ctx.stroke();
  }
  const cx = x + GARDEN.plotW / 2;
  const baseY = y + GARDEN.plotH - 34;
  if (plot.weed) {
    ctx.fillStyle = '#5a7d3a';
    for (const [dx, h] of [[-30, 26], [-10, 34], [12, 28], [32, 22]]) {
      ctx.beginPath(); ctx.moveTo(cx + dx, baseY); ctx.lineTo(cx + dx - 5, baseY - h); ctx.lineTo(cx + dx + 5, baseY - h); ctx.closePath(); ctx.fill();
    }
    text(ctx, '🌿 gulma!', cx, y + 22, 13, '#e8f5d0', 'center', true);
  } else if (plot.crop) {
    const crop = CROPS[plot.crop];
    drawPlant(ctx, cx, baseY, crop, stageOf(plot), plot.wilted, t);
    text(ctx, `${crop.emoji} ${crop.name}`, cx, y + 22, 14, '#fff', 'center', true);
    const label = isRipe(plot) ? 'SIAP PANEN ✓' : plot.wilted ? 'LAYU — siram!' : `tumbuh ${plot.growth}/${crop.days} hari`;
    text(ctx, label, cx, y + 40, 12, isRipe(plot) ? '#ffd23f' : plot.wilted ? '#ffb3a0' : '#ffe9c9', 'center');
  } else {
    text(ctx, 'bedeng kosong', cx, y + 26, 13, 'rgba(255,255,255,0.75)', 'center');
    text(ctx, 'klik untuk menanam', cx, y + 44, 11, 'rgba(255,255,255,0.55)', 'center');
  }
  // Moisture bar along the bottom of the bed.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, x + 12, y + GARDEN.plotH - 18, GARDEN.plotW - 24, 8, 4);
  ctx.fill();
  ctx.fillStyle = plot.moisture > 60 ? '#4aa3df' : plot.moisture > 20 ? '#7fc4e8' : '#d8a24a';
  roundRect(ctx, x + 12, y + GARDEN.plotH - 18, (GARDEN.plotW - 24) * plot.moisture / 100, 8, 4);
  ctx.fill();
  text(ctx, `💧 ${Math.round(plot.moisture)}%`, x + 14, y + GARDEN.plotH - 24, 11, '#fff');
  if (world.flash && world.flash.index === index && world.flash.t < 600) {
    ctx.strokeStyle = 'rgba(255,210,63,0.9)';
    ctx.lineWidth = 4;
    roundRect(ctx, x - 2, y - 2, GARDEN.plotW + 4, GARDEN.plotH + 4, 14);
    ctx.stroke();
  }
}

function drawGardener(ctx, world, t) {
  const { x, y } = world.mouse;
  if (!world.mouse.inside) return;
  const bob = Math.sin(t / 300) * 2;
  // Gardener: hat, body, and the watering can in hand — always visible.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.ellipse(x, y - 52 + bob, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a93c';
  ctx.beginPath(); ctx.arc(x, y - 56 + bob, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a7d5a';
  roundRect(ctx, x - 13, y - 46 + bob, 26, 30, 8); ctx.fill();
  ctx.fillStyle = '#f6d8a8';
  ctx.beginPath(); ctx.arc(x, y - 34 + bob, 7, 0, Math.PI * 2); ctx.fill();
  // Watering can in the gardener's hand.
  ctx.fillStyle = '#3f8fbf';
  roundRect(ctx, x + 12, y - 30 + bob, 22, 16, 4); ctx.fill();
  ctx.strokeStyle = '#3f8fbf'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 34, y - 26 + bob); ctx.lineTo(x + 46, y - 12 + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 26 + bob); ctx.lineTo(x + 4, y - 30 + bob); ctx.stroke();
  if (world.tool === 'water') {
    ctx.fillStyle = 'rgba(74,163,223,0.85)';
    for (let i = 0; i < 5; i += 1) {
      const dy = ((t / 12 + i * 9) % 26);
      ctx.beginPath(); ctx.arc(x + 44 + (i % 2) * 4, y - 10 + dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  const label = world.tool === 'plant' ? `🌱 ${CROPS[world.selectedCrop].name}` : TOOLS[world.tool].name;
  text(ctx, label, x, y + 26, 13, '#fff', 'center', true);
}

function drawCalendar(ctx, world) {
  const x0 = 620;
  const y0 = 14;
  text(ctx, '📅 Musim', x0, y0 + 14, 13, '#fff', 'left', true);
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    const s = seasonOf(d);
    const cx = x0 + 78 + (d - 1) * 28;
    ctx.fillStyle = d === world.day ? '#ffd23f' : s.sky;
    roundRect(ctx, cx, y0, 24, 30, 6);
    ctx.fill();
    ctx.strokeStyle = d === world.day ? '#7a5a00' : 'rgba(0,0,0,0.25)';
    ctx.lineWidth = d === world.day ? 3 : 1;
    ctx.stroke();
    text(ctx, String(d), cx + 12, y0 + 21, 12, '#333', 'center', d === world.day);
  }
  const season = seasonOf(world.day);
  text(ctx, `${season.emoji} ${season.name} · hari ${seasonDay(world.day)}/4 · ${WEATHER[world.weather].emoji} ${WEATHER[world.weather].name}`, x0 + 78, y0 + 48, 12, '#eaf7e0');
}

function drawSidebar(ctx, world) {
  const { x, y, w } = SIDEBAR;
  ctx.fillStyle = 'rgba(20,40,24,0.55)';
  roundRect(ctx, x, y, w, SIDEBAR.h, 14);
  ctx.fill();
  let cy = y + 28;
  text(ctx, '🧰 Perkakas  (1–4)', x + 16, cy, 15, '#ffd23f', 'left', true);
  cy += 34;
  for (const id of TOOL_ORDER) {
    const tool = TOOLS[id];
    const active = world.tool === id;
    ctx.fillStyle = active ? '#ffd23f' : 'rgba(255,255,255,0.12)';
    roundRect(ctx, x + 14, cy - 18, w - 28, 26, 8);
    ctx.fill();
    text(ctx, `${tool.key} · ${tool.name}`, x + 26, cy, 14, active ? '#333' : '#fff', 'left', active);
    cy += 30;
  }
  text(ctx, TOOLS[world.tool].hint, x + 16, cy, 12, '#cfe8c0');
  cy += 26;
  text(ctx, '🌱 Toko Benih — klik untuk beli', x + 16, cy, 15, '#ffd23f', 'left', true);
  cy += 28;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const fav = seasonOf(world.day).id === crop.favourite;
    const active = world.tool === 'plant' && world.selectedCrop === id;
    ctx.fillStyle = active ? 'rgba(255,210,63,0.25)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, x + 14, cy - 16, w - 28, 42, 8);
    ctx.fill();
    text(ctx, `${crop.emoji} ${crop.name} — ${crop.days} hari`, x + 26, cy, 14, '#fff', 'left', true);
    text(ctx, `benih ${crop.seedPrice} · jual ${sellPriceOf(id, world.day)}${fav ? ' ★ musim!' : ''}`, x + 26, cy + 15, 12, fav ? '#ffd23f' : '#cfe8c0');
    text(ctx, `punya ${world.seeds[id]}`, x + w - 26, cy + 4, 13, '#fff', 'right', true);
    cy += 48;
  }
  text(ctx, '🧺 Keranjang Panen', x + 16, cy, 15, '#ffd23f', 'left', true);
  cy += 26;
  let any = false;
  for (const id of CROP_ORDER) {
    if (!world.basket[id]) continue;
    any = true;
    text(ctx, `${CROPS[id].emoji} ${CROPS[id].name} ×${world.basket[id]}`, x + 26, cy, 14, '#fff');
    text(ctx, `${world.basket[id] * sellPriceOf(id, world.day)} koin`, x + w - 26, cy, 13, '#ffe9a8', 'right');
    cy += 20;
  }
  if (!any) { text(ctx, 'Masih kosong — panen tanaman matang.', x + 26, cy, 12, '#cfe8c0'); cy += 20; }
  cy += 6;
  ctx.fillStyle = '#ffd23f';
  roundRect(ctx, x + 14, cy - 16, w - 28, 34, 9);
  ctx.fill();
  text(ctx, `💰 JUAL SEMUA  (S) — ${basketValue(world)} koin`, x + w / 2, cy + 7, 14, '#333', 'center', true);
  cy += 48;
  ctx.fillStyle = '#7fb069';
  roundRect(ctx, x + 14, cy - 16, w - 28, 34, 9);
  ctx.fill();
  text(ctx, '🌙 AKHIRI HARI  (Spasi)', x + w / 2, cy + 7, 14, '#12351a', 'center', true);
  cy += 44;
  text(ctx, `Target: ${GOAL_COINS} koin sebelum hari ${TOTAL_DAYS} berakhir.`, x + 16, cy, 12, '#eaf7e0');
  cy += 20;
  text(ctx, `Ditanam ${world.stats.planted} · disiram ${world.stats.watered} · dipanen ${world.stats.harvested}`, x + 16, cy, 12, '#cfe8c0');
}

export function drawWorld(ctx, world, t) {
  const season = seasonOf(world.day);
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS.height);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(1, season.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  // Top bar.
  ctx.fillStyle = 'rgba(20,50,26,0.82)';
  ctx.fillRect(0, 0, CANVAS.width, 64);
  text(ctx, '🌻 Kebun Senja', 20, 40, 26, '#ffd23f', 'left', true);
  text(ctx, `🪙 ${world.coins} koin`, 250, 40, 20, '#fff', 'left', true);
  text(ctx, `Hari ${world.day}/${TOTAL_DAYS}`, 420, 40, 18, '#eaf7e0', 'left', true);
  drawCalendar(ctx, world);
  // Beds.
  for (let i = 0; i < world.plots.length; i += 1) drawPlot(ctx, world, i, t);
  drawSidebar(ctx, world);
  drawGardener(ctx, world, t);
  // Log line at the bottom of the garden.
  text(ctx, world.log[0] || '', GARDEN.x + 4, 688, 14, '#fff');
  if (world.paused) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    text(ctx, '⏸ Jeda — tekan P untuk lanjut', CANVAS.width / 2, 360, 30, '#fff', 'center', true);
  }
  if (world.over) {
    const grade = finalGrade(world);
    ctx.fillStyle = 'rgba(10,30,14,0.78)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    text(ctx, '🌻 Musim Berkebun Selesai', CANVAS.width / 2, 260, 34, '#ffd23f', 'center', true);
    text(ctx, grade.title, CANVAS.width / 2, 320, 28, '#fff', 'center', true);
    text(ctx, grade.note, CANVAS.width / 2, 356, 16, '#eaf7e0', 'center');
    text(ctx, `Koin akhir: ${world.coins}  ·  Dipanen: ${world.stats.harvested}  ·  Terjual: ${world.stats.sold} (${world.stats.earned} koin)`, CANVAS.width / 2, 400, 16, '#fff', 'center');
    text(ctx, 'Tekan R untuk berkebun musim baru', CANVAS.width / 2, 440, 16, '#ffd23f', 'center', true);
  }
}
