// render.js — draws the whole game on one canvas: the garden, the HUD
// (top bar, season calendar, seed shop, harvest basket, tool belt) and the
// title / pause / season-summary / year-end overlays.
import {
  W, H, TOP_BAR, CALENDAR, LEFT_PANEL, GARDEN, BOTTOM_BAR,
  BED_COLS, BED_ROWS, bedRect, plotRect, pointInRect,
  END_DAY_BTN, PAUSE_BTN, MUTE_BTN, SELL_BTN, seedCardRect, toolButtonRect,
  TOOLS, centreButton,
} from './layout.js';
import { CROPS, SEASONS, SEASON_DAYS, WEATHER, cropById, growthStage, isMature } from './crops.js';
import { seasonOf, starCropOf, xpNeeded, sellPrice, basketValue, basketCount, plotHint } from './state.js';
import { drawCrop, drawWeatherIcon, drawWeed, drawPest, drawHeldTool } from './plants.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function panel(ctx, x, y, w, h, fill = '#fff8e7') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// Deterministic speckles so the grass does not shimmer between frames.
function hash2(x, y) {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export function render(game, time) {
  const canvas = game.canvas;
  const ctx = canvas.getContext('2d');
  const season = seasonOf(game);
  drawBackground(ctx, game, season, time);
  drawGarden(ctx, game, season, time);
  drawTopBar(ctx, game, season);
  drawCalendar(ctx, game, season);
  drawSeedShop(ctx, game, season);
  drawBasket(ctx, game);
  drawToolbelt(ctx, game);
  drawToasts(ctx, game);
  if (game.screen === 'title') drawTitle(ctx, game, time);
  else if (game.screen === 'paused') drawPaused(ctx, game);
  else if (game.screen === 'summary') drawSummary(ctx, game);
  else if (game.screen === 'yearend') drawYearEnd(ctx, game);
  if (game.screen === 'playing') drawCursor(ctx, game, time);
}

function drawBackground(ctx, game, season, time) {
  // Sky-tinted grass across the whole canvas.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = season.grassDark;
  const cell = 46;
  for (let gy = 0; gy < H / cell; gy++) {
    for (let gx = 0; gx < W / cell; gx++) {
      if ((gx + gy) % 2 === 0) ctx.fillRect(gx * cell, gy * cell, cell, cell);
    }
  }
  ctx.restore();
  // Grass tufts and tiny flowers, placed by hash so they never move.
  for (let i = 0; i < 260; i++) {
    const x = hash2(i, 1) * W;
    const y = 104 + hash2(i, 2) * (H - 110);
    if (x > GARDEN.x - 6 && x < GARDEN.x + GARDEN.w + 6 && y > GARDEN.y - 6 && y < GARDEN.y + GARDEN.h + 6) continue;
    if (x < LEFT_PANEL.x + LEFT_PANEL.w + 4 && y > LEFT_PANEL.y) continue;
    if (y > BOTTOM_BAR.y - 4 && x > BOTTOM_BAR.x) continue;
    const kind = hash2(i, 3);
    if (kind < 0.12) {
      ctx.fillStyle = ['#ff8fb3', '#ffd94d', '#ffffff'][i % 3];
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(46, 110, 38, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y - 7);
      ctx.moveTo(x + 2, y);
      ctx.lineTo(x + 5, y - 8);
      ctx.stroke();
    }
  }
}

function drawGarden(ctx, game, season, time) {
  for (let bed = 0; bed < BED_COLS * BED_ROWS; bed++) {
    const b = bedRect(bed);
    // Wooden bed frame.
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fill();
    ctx.fillStyle = '#a9743f';
    rr(ctx, b.x + 4, b.y + 4, b.w - 8, b.h - 8, 9);
    ctx.fill();
    for (let p = 0; p < 4; p++) {
      const r = plotRect(bed, p);
      const plot = game.plots[bed * 4 + p];
      drawPlot(ctx, game, plot, r, time);
    }
  }
}

function drawPlot(ctx, game, plot, r, time) {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  if (!plot.tilled) {
    // Wild grass with tufts.
    ctx.fillStyle = '#79bd58';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#4d8a34';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const x = r.x + 24 + i * 32 + hash2(r.x, i) * 10;
      ctx.beginPath();
      ctx.moveTo(x, r.y + r.h - 18);
      ctx.lineTo(x - 3, r.y + r.h - 30);
      ctx.moveTo(x + 4, r.y + r.h - 18);
      ctx.lineTo(x + 7, r.y + r.h - 32);
      ctx.stroke();
    }
  } else {
    // Tilled soil: darker when moist, with furrows.
    ctx.fillStyle = plot.moisture >= 30 ? '#6b4423' : '#9c6b3f';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {
      const y = r.y + (r.h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(r.x + 10, y);
      ctx.lineTo(r.x + r.w - 10, y);
      ctx.stroke();
    }
  }
  if (plot.crop) {
    const crop = cropById(plot.crop.id);
    const stage = growthStage(plot.crop);
    drawCrop(ctx, crop, stage, cx, cy, 1.05, time);
  }
  if (plot.weed) drawWeed(ctx, r.x + 18, r.y + r.h - 12, 1.1);
  if (plot.pest) drawPest(ctx, r.x + r.w - 26, r.y + 30, 1.1, time);
  // Moisture droplet: blue when watered, pale outline when thirsty.
  if (plot.tilled) {
    const dx = r.x + 14;
    const dy = r.y + r.h - 14;
    ctx.fillStyle = plot.moisture >= 30 ? '#4a90d9' : 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(dx, dy - 7);
    ctx.quadraticCurveTo(dx + 6, dy + 1, dx, dy + 5);
    ctx.quadraticCurveTo(dx - 6, dy + 1, dx, dy - 7);
    ctx.fill();
  }
  // Hover highlight.
  if (game.hover && game.hover.index === game.plots.indexOf(plot) && game.screen === 'playing') {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
    ctx.stroke();
  }
}

function drawTopBar(ctx, game, season) {
  ctx.fillStyle = '#33582e';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = '#24401f';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y + TOP_BAR.h - 4, TOP_BAR.w, 4);
  text(ctx, 'Sunnybrook Hollow', 16, 36, 26, '#ffe9a8', 'left', true);
  // Coins and XP.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(300, 28, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8860b';
  text(ctx, '$', 300, 33, 15, '#b8860b', 'center', true);
  text(ctx, `${game.coins}`, 318, 36, 22, '#ffffff', 'left', true);
  text(ctx, `Lv ${game.level}`, 420, 36, 18, '#cfeec0', 'left', true);
  // XP bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 480, 20, 130, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#9fe870';
  rr(ctx, 480, 20, Math.max(10, 130 * (game.xp / xpNeeded(game.level))), 14, 7);
  ctx.fill();
  text(ctx, `${game.xp}/${xpNeeded(game.level)} XP`, 480, 52, 12, '#cfeec0', 'left');
  // Day / season / weather, right side.
  text(ctx, `${season.name}  ·  Day ${game.day}/${SEASON_DAYS}`, 640, 36, 20, '#ffffff', 'left', true);
  drawWeatherIcon(ctx, game.weather, 845, 28, 13);
  text(ctx, WEATHER[game.weather].name, 868, 36, 15, '#cfeec0', 'left');
  // Buttons.
  drawButton(ctx, END_DAY_BTN, 'End Day', game.mouse, '#e8b64c', '#5d3d22');
  drawButton(ctx, PAUSE_BTN, game.screen === 'paused' ? '▶' : 'II', game.mouse, '#fff8e7', '#33582e');
  drawButton(ctx, MUTE_BTN, game.muted ? '✕' : '♪', game.mouse, '#fff8e7', '#33582e');
}

function drawButton(ctx, r, label, mouse, fill, color) {
  const hovered = pointInRect(mouse.x, mouse.y, r);
  ctx.fillStyle = hovered ? '#ffe9a8' : fill;
  rr(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 6, label.length > 6 ? 16 : 18, color, 'center', true);
}

function drawCalendar(ctx, game, season) {
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(CALENDAR.x, CALENDAR.y, CALENDAR.w, CALENDAR.h);
  ctx.fillStyle = '#e8d9a0';
  ctx.fillRect(CALENDAR.x, CALENDAR.y + CALENDAR.h - 3, CALENDAR.w, 3);
  text(ctx, `${season.name} season`, 16, CALENDAR.y + 29, 18, '#5d3d22', 'left', true);
  const star = starCropOf(game);
  // Ten day cells with their weather.
  const cellW = 58;
  const startX = 200;
  for (let d = 0; d < SEASON_DAYS; d++) {
    const x = startX + d * (cellW + 6);
    const y = CALENDAR.y + 5;
    const isToday = d + 1 === game.day;
    const wx = d < game.forecast.length ? game.forecast[d] : 'sunny';
    ctx.fillStyle = isToday ? '#ffd94d' : '#f3e9c8';
    rr(ctx, x, y, cellW, 34, 7);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    text(ctx, `${d + 1}`, x + 10, y + 23, 15, '#5d3d22', 'left', true);
    drawWeatherIcon(ctx, wx, x + 40, y + 17, 9);
  }
  text(ctx, `Star crop: ${star.name} pays double!`, 850, CALENDAR.y + 29, 17, '#8a5a2b', 'left', true);
}

function drawSeedShop(ctx, game, season) {
  const p = LEFT_PANEL;
  panel(ctx, p.x, p.y, p.w, 496);
  text(ctx, 'Seed Shop', p.x + 12, p.y + 26, 18, '#5d3d22', 'left', true);
  text(ctx, 'click a seed to buy it', p.x + 12, p.y + 44, 11, '#8a7a5a', 'left');
  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const r = seedCardRect(i);
    const locked = game.level < crop.level;
    const selected = game.seedId === crop.id && game.tool === 'seeds';
    const hovered = pointInRect(game.mouse.x, game.mouse.y, r);
    ctx.fillStyle = selected ? '#ffe9a8' : hovered ? '#fdf3d0' : '#ffffff';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#b8860b' : '#d9c48f';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (locked) {
      ctx.globalAlpha = 0.45;
    }
    drawCrop(ctx, crop, 3, r.x + 26, r.y + r.h / 2 + 12, 0.38, 0);
    ctx.globalAlpha = 1;
    const starMark = crop.id === season.star ? ' ★' : '';
    text(ctx, crop.name + starMark, r.x + 50, r.y + 17, 13, crop.id === season.star ? '#8a6d00' : '#3d2c14', 'left', true);
    text(ctx, `${crop.days}d · sells ${sellPrice(game, crop)} coins`, r.x + 50, r.y + 33, 11, '#8a7a5a', 'left');
    text(ctx, `${crop.cost} coins`, r.x + 50, r.y + 49, 11, '#b8860b', 'left', true);
    if (locked) {
      text(ctx, `Lv ${crop.level}`, r.x + r.w - 10, r.y + 49, 11, '#b05555', 'right', true);
    } else {
      const owned = game.seeds[crop.id] || 0;
      text(ctx, owned > 0 ? `x${owned} seeds` : 'none yet', r.x + r.w - 10, r.y + 49, 11, owned > 0 ? '#3f8a2c' : '#b05555', 'right');
    }
  }
}

function drawBasket(ctx, game) {
  const p = LEFT_PANEL;
  const y = p.y + 508;
  panel(ctx, p.x, y, p.w, 176);
  text(ctx, 'Harvest Basket', p.x + 12, y + 26, 18, '#5d3d22', 'left', true);
  const entries = Object.entries(game.basket).filter(([, n]) => n > 0);
  if (entries.length === 0) {
    text(ctx, 'Nothing harvested yet.', p.x + 12, y + 52, 13, '#8a7a5a', 'left');
    text(ctx, 'Ripe crops glow gold —', p.x + 12, y + 72, 13, '#8a7a5a', 'left');
    text(ctx, 'pick them with the basket.', p.x + 12, y + 92, 13, '#8a7a5a', 'left');
  } else {
    let row = 0;
    for (const [id, count] of entries) {
      const crop = cropById(id);
      const yy = y + 50 + row * 22;
      drawCrop(ctx, crop, 3, p.x + 26, yy + 10, 0.3, 0);
      text(ctx, `${crop.name} x${count}`, p.x + 44, yy + 6, 13, '#3d2c14', 'left');
      row++;
    }
  }
  const value = basketValue(game);
  const disabled = value <= 0;
  const hovered = !disabled && pointInRect(game.mouse.x, game.mouse.y, SELL_BTN);
  ctx.fillStyle = disabled ? '#d9d2c0' : hovered ? '#ffe9a8' : '#e8b64c';
  rr(ctx, SELL_BTN.x, SELL_BTN.y, SELL_BTN.w, SELL_BTN.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, disabled ? 'Sell Harvest' : `Sell Harvest (+${value})`, SELL_BTN.x + SELL_BTN.w / 2, SELL_BTN.y + 26, 15, '#5d3d22', 'center', true);
}

function drawToolbelt(ctx, game) {
  const labels = { hoe: 'Hoe [1]', seeds: 'Seeds [2]', can: 'Water Can [3]', basket: 'Basket [4]' };
  for (let i = 0; i < TOOLS.length; i++) {
    const tool = TOOLS[i];
    const r = toolButtonRect(i);
    const selected = game.tool === tool;
    const hovered = pointInRect(game.mouse.x, game.mouse.y, r);
    ctx.fillStyle = selected ? '#ffd94d' : hovered ? '#fdf3d0' : '#fff8e7';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#b8860b' : '#8a5a2b';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    ctx.save();
    ctx.translate(r.x + 26, r.y + 30);
    ctx.scale(0.75, 0.75);
    drawHeldTool(ctx, tool, 0, 0, 0);
    ctx.restore();
    text(ctx, labels[tool], r.x + 54, r.y + 34, 13, '#3d2c14', 'left', true);
  }
  // Hint line on the right of the belt.
  const hint = game.hover && game.screen === 'playing'
    ? plotHint(game, game.hover.index)
    : toolHint(game);
  text(ctx, hint, BOTTOM_BAR.x + 700, BOTTOM_BAR.y + 30, 15, '#5d3d22', 'left');
  text(ctx, `${basketCount(game)} in basket · Space: End Day · P: Pause`, BOTTOM_BAR.x + 700, BOTTOM_BAR.y + 50, 12, '#8a7a5a', 'left');
}

function toolHint(game) {
  switch (game.tool) {
    case 'hoe': return 'Hoe: till wild grass, pull weeds. Click a plot.';
    case 'seeds': return `Seeds: plant ${cropById(game.seedId).name}. Click tilled soil.`;
    case 'can': return 'Watering can: click a plot to soak it. Watered crops grow.';
    case 'basket': return 'Basket: click a ripe, glowing crop to harvest it.';
    default: return '';
  }
}

function drawToasts(ctx, game) {
  let y = CALENDAR.y + CALENDAR.h + 14;
  for (const t of game.toasts) {
    const alpha = Math.min(1, t.life);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `bold 15px ${FONT}`;
    const w = ctx.measureText(t.text).width + 24;
    ctx.fillStyle = 'rgba(40, 50, 30, 0.85)';
    rr(ctx, (W - w) / 2, y, w, 28, 14);
    ctx.fill();
    text(ctx, t.text, W / 2, y + 19, 15, t.color, 'center', true);
    ctx.restore();
    y += 34;
  }
}

function drawCursor(ctx, game, time) {
  const m = game.mouse;
  if (m.x < GARDEN.x || m.x > GARDEN.x + GARDEN.w || m.y < GARDEN.y || m.y > GARDEN.y + GARDEN.h) return;
  drawHeldTool(ctx, game.tool, m.x + 14, m.y + 10, time);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.62)';
  ctx.fillRect(0, 0, W, H);
}

function overlayPanel(ctx, x, y, w, h) {
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(232, 182, 76, 0.35)';
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 12);
  ctx.stroke();
}

function drawTitle(ctx, game, time) {
  dim(ctx);
  overlayPanel(ctx, 290, 110, 700, 560);
  text(ctx, 'Sunnybrook Hollow', 640, 190, 52, '#33582e', 'center', true);
  text(ctx, 'A tiny garden, four seasons, one watering can.', 640, 228, 19, '#8a5a2b', 'center');
  const lines = [
    'Till the soil with the hoe, plant seeds, and keep them watered.',
    'Crops grow day by day — ripe ones glow gold. Harvest them,',
    'sell the basket, and buy more seeds. Each season crowns a',
    'star crop that pays double. Weeds choke, grubs nibble,',
    'rain soaks everything for free. Four seasons make a year.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 280 + i * 26, 17, '#3d2c14', 'center'));
  text(ctx, 'Mouse: click plots and buttons  ·  1-4: tools  ·  Space: end day', 640, 470, 16, '#5d3d22', 'center', true);
  text(ctx, 'P: pause  ·  M: mute the garden tune', 640, 496, 16, '#5d3d22', 'center', true);
  const pulse = 0.7 + 0.3 * Math.sin(time * 3);
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, 'Click anywhere to start digging', 640, 580, 22, '#b8860b', 'center', true);
  ctx.restore();
  text(ctx, 'An original game — its art, tunes and names are its own.', 640, 640, 13, '#8a7a5a', 'center');
}

function drawPaused(ctx, game) {
  dim(ctx);
  overlayPanel(ctx, 440, 300, 400, 160);
  text(ctx, 'Paused', 640, 360, 36, '#33582e', 'center', true);
  text(ctx, 'Press P or click to keep gardening', 640, 405, 16, '#5d3d22', 'center');
}

function drawSummary(ctx, game) {
  dim(ctx);
  const s = game.summary;
  overlayPanel(ctx, 390, 150, 500, 480);
  text(ctx, `${s.season} is over!`, 640, 215, 36, '#33582e', 'center', true);
  const rows = [
    ['Seeds planted', `${s.planted}`],
    ['Crops harvested', `${s.harvested}`],
    ['Coins earned', `${s.earned}`],
    [`${s.star} harvested (star crop)`, `${s.starHarvested}`],
    ['Star crop bonus', `+${s.bonus} coins`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 270 + i * 38;
    text(ctx, label, 430, y, 18, '#3d2c14', 'left');
    text(ctx, value, 850, y, 18, '#b8860b', 'right', true);
  });
  const btn = centreButton(560, 260, 52);
  const hovered = pointInRect(game.mouse.x, game.mouse.y, btn);
  ctx.fillStyle = hovered ? '#ffe9a8' : '#e8b64c';
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, game.season + 1 >= SEASONS.length ? 'Finish the Year' : 'Begin Next Season', 640, btn.y + 34, 19, '#5d3d22', 'center', true);
}

function drawYearEnd(ctx, game) {
  dim(ctx);
  const y = game.year;
  overlayPanel(ctx, 390, 130, 500, 520);
  text(ctx, 'A Year in the Garden', 640, 195, 34, '#33582e', 'center', true);
  text(ctx, 'Four seasons of digging, watering and harvesting.', 640, 228, 16, '#8a5a2b', 'center');
  const rows = [
    ['Final score', `${y.score}`],
    ['Coins in hand', `${y.coins}`],
    ['Coins earned all year', `${y.earned}`],
    ['Seeds planted', `${y.planted}`],
    ['Crops harvested', `${y.harvested}`],
    ['Best crop', y.bestCrop],
    ['Gardener level', `${y.level}`],
  ];
  rows.forEach(([label, value], i) => {
    const yy = 280 + i * 38;
    text(ctx, label, 430, yy, 18, '#3d2c14', 'left');
    text(ctx, value, 850, yy, 18, '#b8860b', 'right', true);
  });
  const btn = centreButton(570, 260, 52);
  const hovered = pointInRect(game.mouse.x, game.mouse.y, btn);
  ctx.fillStyle = hovered ? '#ffe9a8' : '#e8b64c';
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'Play Again', 640, btn.y + 34, 19, '#5d3d22', 'center', true);
}
