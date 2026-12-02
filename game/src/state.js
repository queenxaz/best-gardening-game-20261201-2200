// state.js — the garden's rules: planting, watering, harvesting, the day
// and season cycle, coins, XP and levels. No drawing and no input here.
import { CROPS, SEASONS, SEASON_DAYS, WEATHER, cropById, pickWeather, isMature } from './crops.js';

export const PLOT_COUNT = 24;

export function createGame() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({ tilled: false, crop: null, moisture: 0, weed: false, pest: false });
  }
  const game = {
    screen: 'title', // title | playing | paused | summary | yearend
    season: 0,
    day: 1,
    coins: 40,
    xp: 0,
    level: 1,
    seeds: { pea: 3, carrot: 2, chili: 0, melon: 0, berry: 0, gourd: 0 },
    basket: {},
    plots,
    weather: 'sunny',
    forecast: ['sunny', 'cloudy', 'sunny'],
    tool: 'can',
    seedId: 'pea',
    muted: false,
    hover: null, // { bed, plot, index, rect } or null
    mouse: { x: -100, y: -100 },
    toasts: [],
    sparkle: 0, // animation clock
    summary: null, // season summary data while screen === 'summary'
    year: null, // year-end data while screen === 'yearend'
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, seasons: 0, bestCrop: null, bestCropCount: 0 },
    seasonStats: { planted: 0, harvested: 0, earned: 0, starHarvested: 0 },
    message: '',
    rand: Math.random,
  };
  game.forecast = [pickWeather('spring', game.rand), pickWeather('spring', game.rand), pickWeather('spring', game.rand)];
  game.weather = game.forecast[0];
  return game;
}

export function seasonOf(game) {
  return SEASONS[game.season];
}

export function starCropOf(game) {
  return cropById(seasonOf(game).star);
}

export function xpNeeded(level) {
  return level * 25;
}

export function addXp(game, amount) {
  game.xp += amount;
  while (game.xp >= xpNeeded(game.level)) {
    game.xp -= xpNeeded(game.level);
    game.level += 1;
    toast(game, `Level ${game.level}! New seeds unlocked`, '#ffd94d');
  }
}

export function toast(game, text, color = '#ffffff') {
  game.toasts.push({ text, color, life: 2.4 });
  if (game.toasts.length > 5) game.toasts.shift();
}

export function sellPrice(game, crop) {
  const star = crop.id === seasonOf(game).star;
  return crop.sell * (star ? 2 : 1);
}

export function basketValue(game) {
  let total = 0;
  for (const [id, count] of Object.entries(game.basket)) {
    total += sellPrice(game, cropById(id)) * count;
  }
  return total;
}

export function basketCount(game) {
  return Object.values(game.basket).reduce((a, b) => a + b, 0);
}

// --- Tool actions on one plot. Returns a sound key or '' when nothing happened.
export function applyTool(game, index) {
  const plot = game.plots[index];
  if (!plot) return '';
  // A pest is shooed before any other work on that plot.
  if (plot.pest) {
    plot.pest = false;
    addXp(game, 1);
    toast(game, 'Pest shooed!', '#ffe08a');
    return 'pest';
  }
  if (game.tool === 'hoe') {
    if (plot.weed) {
      plot.weed = false;
      addXp(game, 1);
      toast(game, 'Weed pulled', '#b8e986');
      return 'hoe';
    }
    if (plot.crop) return 'error';
    if (!plot.tilled) {
      plot.tilled = true;
      plot.moisture = 20;
      addXp(game, 1);
      return 'hoe';
    }
    return 'error';
  }
  if (game.tool === 'seeds') {
    if (!plot.tilled || plot.crop || plot.weed) return 'error';
    const crop = cropById(game.seedId);
    if (game.level < crop.level) {
      toast(game, `${crop.name} unlocks at level ${crop.level}`, '#ff9d9d');
      return 'error';
    }
    if ((game.seeds[crop.id] || 0) <= 0) {
      toast(game, `No ${crop.name} seeds — buy some first`, '#ff9d9d');
      return 'error';
    }
    game.seeds[crop.id] -= 1;
    plot.crop = { id: crop.id, days: crop.days, growth: 0 };
    game.stats.planted += 1;
    game.seasonStats.planted += 1;
    addXp(game, 2);
    return 'plant';
  }
  if (game.tool === 'can') {
    if (!plot.tilled) return 'error';
    if (plot.moisture >= 100) return 'error';
    plot.moisture = 100;
    game.stats.watered += 1;
    addXp(game, 1);
    return 'water';
  }
  if (game.tool === 'basket') {
    if (!plot.crop || !isMature(plot.crop)) return 'error';
    const crop = cropById(plot.crop.id);
    game.basket[crop.id] = (game.basket[crop.id] || 0) + 1;
    game.stats.harvested += 1;
    game.seasonStats.harvested += 1;
    if (crop.id === seasonOf(game).star) game.seasonStats.starHarvested += 1;
    const count = (game.stats[crop.id] || 0) + 1;
    game.stats[crop.id] = count;
    if (count > game.stats.bestCropCount) {
      game.stats.bestCropCount = count;
      game.stats.bestCrop = crop.name;
    }
    plot.crop = null;
    addXp(game, 5);
    toast(game, `Harvested ${crop.name} (+${sellPrice(game, crop)} when sold)`, '#ffd94d');
    return 'harvest';
  }
  return '';
}

export function buySeed(game, cropId) {
  const crop = cropById(cropId);
  if (game.level < crop.level) {
    toast(game, `${crop.name} unlocks at level ${crop.level}`, '#ff9d9d');
    return 'error';
  }
  if (game.coins < crop.cost) {
    toast(game, `Not enough coins for ${crop.name} seeds`, '#ff9d9d');
    return 'error';
  }
  game.coins -= crop.cost;
  game.seeds[cropId] = (game.seeds[cropId] || 0) + 1;
  game.seedId = cropId;
  game.tool = 'seeds';
  return 'coin';
}

export function sellBasket(game) {
  const value = basketValue(game);
  if (value <= 0) return 'error';
  game.coins += value;
  game.stats.earned += value;
  game.seasonStats.earned += value;
  game.basket = {};
  toast(game, `Sold harvest for ${value} coins`, '#ffd94d');
  return 'coin';
}

// --- The day cycle. Returns a list of event keys for sounds.
export function endDay(game) {
  const events = [];
  const season = seasonOf(game);
  const weather = WEATHER[game.weather];
  let grown = 0;
  let thirsty = 0;
  for (const plot of game.plots) {
    // Rain and storms soak every plot; other weather dries them out.
    if (weather.dry < 0) plot.moisture = 100;
    else plot.moisture = Math.max(0, plot.moisture - weather.dry);
    if (plot.crop) {
      if (plot.weed) {
        // Weeds choke growth.
      } else if (plot.pest) {
        plot.crop.growth = Math.max(0, plot.crop.growth - 1);
      } else if (plot.moisture >= 30) {
        const inSeason = plot.crop.id === season.star || cropById(plot.crop.id).season === season.id;
        if (inSeason || game.rand() < 0.5) {
          plot.crop.growth = Math.min(plot.crop.days, plot.crop.growth + 1);
          grown += 1;
        }
      } else {
        thirsty += 1;
      }
    }
  }
  // Weeds sprout on random plots, pests visit a random planted plot.
  const weedSpots = 1 + Math.floor(game.rand() * 2);
  for (let i = 0; i < weedSpots; i++) {
    const plot = game.plots[Math.floor(game.rand() * game.plots.length)];
    if (!plot.weed && (!plot.crop || game.rand() < 0.5)) plot.weed = true;
  }
  if (game.rand() < 0.55) {
    const planted = game.plots.filter((p) => p.crop && !p.pest);
    if (planted.length > 0) planted[Math.floor(game.rand() * planted.length)].pest = true;
  }
  if (game.weather === 'storm') {
    const planted = game.plots.filter((p) => p.crop);
    if (planted.length > 0 && game.rand() < 0.5) {
      const victim = planted[Math.floor(game.rand() * planted.length)];
      victim.crop.growth = Math.max(0, victim.crop.growth - 1);
      toast(game, 'The storm battered a crop!', '#ffb3b3');
    }
  }
  if (grown > 0) events.push('grow');
  if (thirsty > 0) toast(game, `${thirsty} crop${thirsty > 1 ? 's' : ''} went thirsty — water them!`, '#ffb3b3');

  game.day += 1;
  if (game.day > SEASON_DAYS) {
    return finishSeason(game, events);
  }
  // Roll the forecast forward.
  game.forecast.shift();
  game.forecast.push(pickWeather(season.id, game.rand));
  game.weather = game.forecast[0];
  toast(game, `Day ${game.day} of ${season.name} — ${WEATHER[game.weather].name}`, '#ffffff');
  return events;
}

function finishSeason(game, events) {
  const season = seasonOf(game);
  const star = starCropOf(game);
  const bonus = game.seasonStats.starHarvested * 10;
  game.coins += bonus;
  game.stats.earned += bonus;
  game.summary = {
    season: season.name,
    star: star.name,
    planted: game.seasonStats.planted,
    harvested: game.seasonStats.harvested,
    earned: game.seasonStats.earned,
    starHarvested: game.seasonStats.starHarvested,
    bonus,
  };
  game.seasonStats = { planted: 0, harvested: 0, earned: 0, starHarvested: 0 };
  game.stats.seasons += 1;
  game.screen = 'summary';
  events.push('season');
  return events;
}

export function nextSeason(game) {
  game.season += 1;
  game.day = 1;
  if (game.season >= SEASONS.length) {
    game.year = {
      coins: game.coins,
      harvested: game.stats.harvested,
      earned: game.stats.earned,
      planted: game.stats.planted,
      bestCrop: game.stats.bestCrop || '—',
      level: game.level,
      score: game.coins + game.stats.earned + game.stats.harvested * 5 + game.level * 20,
    };
    game.screen = 'yearend';
    return;
  }
  const season = seasonOf(game);
  game.forecast = [pickWeather(season.id, game.rand), pickWeather(season.id, game.rand), pickWeather(season.id, game.rand)];
  game.weather = game.forecast[0];
  game.screen = 'playing';
  toast(game, `${season.name} begins — star crop: ${starCropOf(game).name}`, '#ffd94d');
}

export function restartGame(game) {
  const fresh = createGame();
  for (const key of Object.keys(fresh)) game[key] = fresh[key];
  game.screen = 'playing';
}

// What the hint bar says about the plot under the mouse.
export function plotHint(game, index) {
  const plot = game.plots[index];
  if (plot.pest) return 'A grub is nibbling here — click to shoo it away!';
  if (plot.weed) return 'Weeds! Use the hoe to pull them.';
  if (plot.crop) {
    const crop = cropById(plot.crop.id);
    if (isMature(plot.crop)) return `${crop.name} is ripe — harvest it with the basket!`;
    const water = plot.moisture >= 30 ? 'well watered' : 'thirsty';
    return `${crop.name}: ${plot.crop.growth}/${crop.days} days grown, ${water}.`;
  }
  if (plot.tilled) return 'Tilled soil — plant a seed here.';
  return 'Wild grass — till it with the hoe first.';
}
