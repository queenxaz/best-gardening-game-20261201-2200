// shots.js — deterministic states for the screenshots, driven by ?shot= in
// the page URL. Each preset stages the garden so one picture shows the whole
// game: beds at several growth stages, the watering can in hand, the seed
// and harvest inventories, and the season calendar.
//
// A plot spec is one of:
//   null            wild grass
//   'till'          tilled, empty
//   [cropId, growth, moisture]   a planted crop
//   [cropId, growth, moisture, 'weed' | 'pest']
import { cropById } from './crops.js';
import { plotRect } from './layout.js';

function applyPlot(game, index, spec) {
  const plot = game.plots[index];
  plot.tilled = false;
  plot.crop = null;
  plot.moisture = 0;
  plot.weed = false;
  plot.pest = false;
  if (spec === null) return;
  if (spec === 'till') {
    plot.tilled = true;
    plot.moisture = 40;
    return;
  }
  const [id, growth, moisture, extra] = spec;
  const crop = cropById(id);
  plot.tilled = true;
  plot.moisture = moisture;
  plot.crop = { id, days: crop.days, growth };
  if (extra === 'weed') plot.weed = true;
  if (extra === 'pest') plot.pest = true;
}

function fillPlots(game, specs) {
  for (let i = 0; i < specs.length && i < game.plots.length; i++) {
    applyPlot(game, i, specs[i]);
  }
}

function setMouseOverPlot(game, index) {
  const r = plotRect(Math.floor(index / 4), index % 4);
  game.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  game.hover = { bed: Math.floor(index / 4), plot: index % 4, index, rect: r };
}

// A lively garden for the title screen backdrop.
export function demoGarden(game) {
  fillPlots(game, [
    ['pea', 2, 90], ['carrot', 2, 80], ['pea', 1, 70], ['chili', 2, 90],
    ['melon', 3, 85], ['berry', 4, 75], ['carrot', 3, 95], ['pea', 2, 60],
    ['chili', 3, 100], ['melon', 2, 70], ['berry', 5, 80], ['gourd', 4, 65],
    ['carrot', 1, 55], ['pea', 2, 90], ['gourd', 6, 90], ['berry', 3, 70],
    ['melon', 4, 100], ['chili', 1, 60], ['pea', 0, 50], ['carrot', 3, 85],
    ['berry', 2, 75], ['gourd', 3, 80], ['melon', 1, 65], ['chili', 3, 95],
  ]);
}

const SHOTS = {
  // Cover: mid-spring, every growth stage on show, watering can in hand.
  cover(game) {
    game.season = 0;
    game.day = 6;
    game.weather = 'sunny';
    game.forecast = ['sunny', 'rainy', 'cloudy'];
    game.coins = 128;
    game.level = 3;
    game.xp = 12;
    game.seeds = { pea: 4, carrot: 3, chili: 2, melon: 1, berry: 0, gourd: 0 };
    game.basket = { pea: 3, carrot: 2 };
    game.tool = 'can';
    game.seedId = 'pea';
    fillPlots(game, [
      ['pea', 2, 100], ['carrot', 2, 90], ['pea', 1, 80], ['chili', 2, 100],
      ['melon', 3, 85], ['berry', 4, 75], ['carrot', 3, 100], ['pea', 2, 60],
      ['chili', 3, 100], ['melon', 2, 70], ['berry', 5, 80], ['gourd', 4, 65],
      ['carrot', 1, 55], ['pea', 2, 90], ['gourd', 6, 100], ['berry', 3, 70],
      ['melon', 4, 100], ['chili', 1, 60], ['pea', 0, 50], ['carrot', 3, 85],
      ['berry', 2, 75, 'weed'], ['gourd', 3, 80, 'pest'], ['melon', 1, 65], ['chili', 3, 100],
    ]);
    setMouseOverPlot(game, 14);
  },
  // Early spring: fresh tilled beds, seed packet in hand.
  plant(game) {
    game.season = 0;
    game.day = 1;
    game.weather = 'cloudy';
    game.forecast = ['cloudy', 'sunny', 'rainy'];
    game.coins = 40;
    game.level = 1;
    game.xp = 3;
    game.seeds = { pea: 5, carrot: 3, chili: 0, melon: 0, berry: 0, gourd: 0 };
    game.basket = {};
    game.tool = 'seeds';
    game.seedId = 'pea';
    fillPlots(game, [
      'till', 'till', ['pea', 0, 60], ['pea', 1, 70],
      'till', ['carrot', 0, 55], 'till', null,
      null, null, null, null,
      null, null, null, null,
      null, null, null, null,
      null, null, null, null,
    ]);
    setMouseOverPlot(game, 1);
  },
  // Late summer: ripe crops glowing, basket full.
  harvest(game) {
    game.season = 1;
    game.day = 8;
    game.weather = 'sunny';
    game.forecast = ['sunny', 'sunny', 'cloudy'];
    game.coins = 210;
    game.level = 4;
    game.xp = 20;
    game.seeds = { pea: 2, carrot: 4, chili: 3, melon: 2, berry: 1, gourd: 0 };
    game.basket = { pea: 6, carrot: 5, chili: 4, melon: 3 };
    game.tool = 'basket';
    game.seedId = 'chili';
    fillPlots(game, [
      ['chili', 3, 90], ['melon', 4, 85], ['chili', 3, 100], ['melon', 3, 70],
      ['carrot', 3, 95], ['pea', 2, 80], ['melon', 4, 100], ['chili', 2, 60],
      ['berry', 5, 85], ['melon', 4, 90], ['carrot', 3, 75], ['pea', 2, 65],
      ['chili', 3, 100], ['carrot', 2, 70], ['pea', 2, 90], ['melon', 4, 95],
      ['berry', 4, 80], ['chili', 3, 85], ['carrot', 3, 100], ['pea', 1, 55],
      ['melon', 2, 75], ['berry', 5, 90], ['chili', 1, 60], ['carrot', 3, 85],
    ]);
    setMouseOverPlot(game, 2);
  },
  // The season summary after a good spring.
  summary(game) {
    game.season = 0;
    game.day = 10;
    game.weather = 'rainy';
    game.forecast = ['rainy', 'sunny', 'sunny'];
    game.coins = 186;
    game.level = 3;
    game.xp = 8;
    game.seeds = { pea: 2, carrot: 2, chili: 1, melon: 1, berry: 0, gourd: 0 };
    game.basket = { pea: 2, carrot: 1 };
    game.tool = 'can';
    game.seedId = 'pea';
    game.summary = {
      season: 'Spring', star: 'Pip Pea',
      planted: 18, harvested: 14, earned: 96,
      starHarvested: 6, bonus: 60,
    };
    fillPlots(game, [
      ['pea', 2, 90], ['carrot', 3, 80], ['pea', 1, 70], ['chili', 2, 90],
      ['melon', 3, 85], ['berry', 4, 75], ['carrot', 3, 95], ['pea', 2, 60],
      ['chili', 3, 100], ['melon', 2, 70], ['berry', 5, 80], ['gourd', 4, 65],
      ['carrot', 1, 55], ['pea', 2, 90], ['gourd', 6, 90], ['berry', 3, 70],
      ['melon', 4, 100], ['chili', 1, 60], ['pea', 0, 50], ['carrot', 3, 85],
      ['berry', 2, 75], ['gourd', 3, 80], ['melon', 1, 65], ['chili', 3, 95],
    ]);
    game.screen = 'summary';
  },
};

export function applyShot(game, name) {
  const shot = SHOTS[name];
  if (!shot) return false;
  shot(game);
  if (game.screen !== 'summary') game.screen = 'playing';
  return true;
}
