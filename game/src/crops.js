// crops.js — everything the garden can grow: the crop catalogue, the four
// seasons and the weather. All names, colours and numbers are original.
export const CROPS = [
  {
    id: 'pea', name: 'Pip Pea', days: 2, cost: 3, sell: 8, level: 1,
    season: 'spring', blurb: 'Quick and cheerful',
    leaf: '#57a83a', stem: '#3f8a2c', fruit: '#9fe870', fruitDark: '#6fc24a',
  },
  {
    id: 'carrot', name: 'Amber Carrot', days: 3, cost: 5, sell: 14, level: 1,
    season: 'autumn', blurb: 'Sweet under the soil',
    leaf: '#3e9b4f', stem: '#2f7d3d', fruit: '#f08a1d', fruitDark: '#d96f0a',
  },
  {
    id: 'chili', name: 'Ember Chili', days: 3, cost: 7, sell: 20, level: 2,
    season: 'summer', blurb: 'A little fire',
    leaf: '#2f8f3e', stem: '#23702f', fruit: '#e33b2f', fruitDark: '#b3271e',
  },
  {
    id: 'melon', name: 'Honey Melon', days: 4, cost: 8, sell: 24, level: 3,
    season: 'summer', blurb: 'Big, round, patient',
    leaf: '#4da34a', stem: '#3a7d38', fruit: '#a8d94e', fruitDark: '#7fb32e',
  },
  {
    id: 'berry', name: 'Star Berry', days: 5, cost: 12, sell: 40, level: 4,
    season: 'spring', blurb: 'Rare, starry, worth it',
    leaf: '#5b7bc4', stem: '#42589b', fruit: '#8a5fd0', fruitDark: '#6a3fb0',
  },
  {
    id: 'gourd', name: 'Moon Gourd', days: 6, cost: 15, sell: 55, level: 5,
    season: 'winter', blurb: 'Hardy as moonlight',
    leaf: '#3f9d8f', stem: '#2e7a6e', fruit: '#7fd4c8', fruitDark: '#4fb3a4',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export const SEASONS = [
  { id: 'spring', name: 'Spring', star: 'pea', grass: '#8ecf6a', grassDark: '#79bd58', sky: '#cfeec0' },
  { id: 'summer', name: 'Summer', star: 'chili', grass: '#7cc35a', grassDark: '#68ad4b', sky: '#ffe9a8' },
  { id: 'autumn', name: 'Autumn', star: 'carrot', grass: '#a8b45e', grassDark: '#939f4e', sky: '#f7c98f' },
  { id: 'winter', name: 'Winter', star: 'gourd', grass: '#9db98a', grassDark: '#8aa878', sky: '#cfe4f7' },
];

export const SEASON_DAYS = 10;

export const WEATHER = {
  sunny: { name: 'Sunny', dry: 45, growth: 1 },
  cloudy: { name: 'Cloudy', dry: 25, growth: 1 },
  rainy: { name: 'Rainy', dry: -100, growth: 1 },
  storm: { name: 'Storm', dry: -100, growth: 1 },
};

// Weighted weather table per season: [weather, weight].
export const SEASON_WEATHER = {
  spring: [['sunny', 5], ['cloudy', 3], ['rainy', 3], ['storm', 1]],
  summer: [['sunny', 7], ['cloudy', 2], ['rainy', 2], ['storm', 1]],
  autumn: [['sunny', 4], ['cloudy', 4], ['rainy', 3], ['storm', 1]],
  winter: [['sunny', 3], ['cloudy', 4], ['rainy', 2], ['storm', 2]],
};

export function pickWeather(seasonId, rand) {
  const table = SEASON_WEATHER[seasonId];
  let total = 0;
  for (const [, w] of table) total += w;
  let roll = rand() * total;
  for (const [name, w] of table) {
    roll -= w;
    if (roll <= 0) return name;
  }
  return 'sunny';
}

// Growth stage of a planted crop: 0 seed, 1 sprout, 2 growing, 3 mature.
export function growthStage(crop) {
  if (!crop) return -1;
  if (crop.growth <= 0) return 0;
  if (crop.growth >= crop.days) return 3;
  if (crop.growth >= Math.ceil(crop.days * 0.6)) return 2;
  return 1;
}

export function isMature(crop) {
  return !!crop && crop.growth >= crop.days;
}
