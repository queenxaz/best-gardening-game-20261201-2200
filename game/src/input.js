// input.js — mouse and keyboard: every click and keypress, routed to the
// button, seed card, tool or plot it lands on. No drawing and no rules here
// beyond which action a click means.
import {
  GARDEN, END_DAY_BTN, PAUSE_BTN, MUTE_BTN, SELL_BTN,
  seedCardRect, toolButtonRect, TOOLS, plotIndexAt, pointInRect, centreButton,
} from './layout.js';
import { CROPS, SEASONS } from './crops.js';
import {
  applyTool, buySeed, sellBasket, endDay, nextSeason, restartGame,
} from './state.js';
import { playSound, unlockAudio, startMusic, setMuted } from './audio.js';

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function playEvents(events) {
  for (const e of events) playSound(e);
}

export function attachInput(canvas, game) {
  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPos(canvas, event);
    game.mouse = pos;
    game.hover = game.screen === 'playing' ? plotIndexAt(pos.x, pos.y) : null;
    const overGarden = pos.x >= GARDEN.x && pos.x < GARDEN.x + GARDEN.w
      && pos.y >= GARDEN.y && pos.y < GARDEN.y + GARDEN.h;
    canvas.style.cursor = game.screen === 'playing' && overGarden ? 'none' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    game.mouse = { x: -100, y: -100 };
    game.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    unlockAudio();
    const pos = canvasPos(canvas, event);
    game.mouse = pos;
    if (game.screen === 'title') {
      game.screen = 'playing';
      playSound('click');
      startMusic();
      return;
    }
    if (game.screen === 'paused') {
      game.screen = 'playing';
      playSound('click');
      return;
    }
    if (game.screen === 'summary') {
      const btn = centreButton(560, 260, 52);
      if (pointInRect(pos.x, pos.y, btn)) {
        playSound('click');
        nextSeason(game);
      }
      return;
    }
    if (game.screen === 'yearend') {
      const btn = centreButton(570, 260, 52);
      if (pointInRect(pos.x, pos.y, btn)) {
        playSound('click');
        restartGame(game);
      }
      return;
    }
    if (game.screen !== 'playing') return;

    // Top-bar buttons.
    if (pointInRect(pos.x, pos.y, END_DAY_BTN)) {
      playEvents(endDay(game));
      playSound('click');
      return;
    }
    if (pointInRect(pos.x, pos.y, PAUSE_BTN)) {
      game.screen = 'paused';
      playSound('click');
      return;
    }
    if (pointInRect(pos.x, pos.y, MUTE_BTN)) {
      game.muted = !game.muted;
      setMuted(game.muted);
      playSound('click');
      return;
    }
    // Seed shop cards: buy one seed and select it.
    for (let i = 0; i < CROPS.length; i++) {
      if (pointInRect(pos.x, pos.y, seedCardRect(i))) {
        playSound(buySeed(game, CROPS[i].id));
        return;
      }
    }
    // Sell the harvest basket.
    if (pointInRect(pos.x, pos.y, SELL_BTN)) {
      playSound(sellBasket(game));
      return;
    }
    // Tool belt.
    for (let i = 0; i < TOOLS.length; i++) {
      if (pointInRect(pos.x, pos.y, toolButtonRect(i))) {
        game.tool = TOOLS[i];
        playSound('click');
        return;
      }
    }
    // Garden plots.
    const hit = plotIndexAt(pos.x, pos.y);
    if (hit) {
      playSound(applyTool(game, hit.index));
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      game.muted = !game.muted;
      setMuted(game.muted);
      return;
    }
    if (game.screen === 'title' && (key === 'enter' || key === ' ')) {
      unlockAudio();
      game.screen = 'playing';
      startMusic();
      return;
    }
    if (key === 'p' || key === 'escape') {
      if (game.screen === 'playing') game.screen = 'paused';
      else if (game.screen === 'paused') game.screen = 'playing';
      return;
    }
    if (game.screen !== 'playing') return;
    if (key === ' ') {
      event.preventDefault();
      playEvents(endDay(game));
      return;
    }
    const toolIndex = ['1', '2', '3', '4'].indexOf(key);
    if (toolIndex !== -1) {
      game.tool = TOOLS[toolIndex];
      playSound('click');
      return;
    }
    const seedKeys = ['q', 'w', 'e', 'r', 't', 'y'];
    const seedIndex = seedKeys.indexOf(key);
    if (seedIndex !== -1 && seedIndex < CROPS.length) {
      game.seedId = CROPS[seedIndex].id;
      game.tool = 'seeds';
      playSound('click');
    }
  });
}
