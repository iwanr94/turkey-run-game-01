// Tom's Great Escape — tuning, zones and palette (one place for every number).
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 460;
export const TURKEY_X = 220;

export const GRAVITY = 2600;
export const JUMP_V = -880;
export const SLIDE_TIME = 0.45;
export const INVULN_TIME = 1.2;
export const HIDE_TIME = 1.5;

export const FINISH_M = 1800; // metres to freedom
export const PX_PER_M = 50;

export const START_LIVES = 3;
export const START_GAP = 260; // px between turkey and farmer at the start
export const MAX_GAP = 320;
export const GAP_DRIFT = 3; // px/s the farmer gains just by keeping up
export const GAP_STUMBLE = 70; // px the farmer gains when Tom trips
export const GAP_CORN = 8; // px the farmer loses per corn
export const GAP_HIDE = 30; // px the farmer loses per second hidden

export const CORN_SCORE = 10;
export const ZONE_BONUS = 100;

// Zones: the run gets faster and meaner as Tom crosses farm, barn, kitchen.
export const ZONES = [
  {
    name: 'FARMYARD', from: 0, to: 600,
    speed: 260, sky: ['#ffd98a', '#f7b95c'], grass: '#7fae4c', dirt: '#c98d4b',
    obstacles: ['fence', 'pumpkin'],
  },
  {
    name: 'BARN', from: 600, to: 1200,
    speed: 300, sky: ['#e8a56b', '#c97e42'], grass: '#8a6b3a', dirt: '#a9713a',
    obstacles: ['fence', 'pumpkin', 'hay'],
  },
  {
    name: 'KITCHEN', from: 1200, to: 1800,
    speed: 340, sky: ['#d98a5f', '#a85c33'], grass: '#9c7a4d', dirt: '#8a5a30',
    obstacles: ['fence', 'pumpkin', 'oven', 'knife'],
  },
];

export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6b421e',
  turkeyHead: '#c98d4b',
  turkeyWattle: '#c0392b',
  turkeyBeak: '#e67e22',
  turkeyTail: ['#a5672e', '#c98d4b', '#7a4a21'],
  farmerShirt: '#b03a2e',
  farmerOveralls: '#2e5fa3',
  farmerSkin: '#e8b88a',
  farmerHat: '#d9b64a',
  fence: '#8a5a2b',
  pumpkin: '#e67e22',
  pumpkinDark: '#ca6f1e',
  oven: '#5d6d7e',
  ovenGlow: '#f39c12',
  knifeBlade: '#d5d8dc',
  hay: '#e6c65a',
  hayDark: '#c9a227',
  corn: '#f1c40f',
  cornHusk: '#58a447',
  hudBg: 'rgba(43, 29, 18, 0.72)',
  hudText: '#ffe9b8',
  warn: '#ff5a3c',
};
