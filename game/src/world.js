// Tom's Great Escape — the course: seeded, so the same seed always builds
// the same run (screenshots and replays agree). Distance in metres.
import { FINISH_M, PX_PER_M, ZONES } from './config.js';

// Small deterministic RNG (mulberry32) — no Math.random in level gen.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function zoneAt(m) {
  return ZONES.find((z) => m >= z.from && m < z.to) || ZONES[ZONES.length - 1];
}

// Build the obstacle + corn list for one run. Obstacles are placed by metre
// mark with a minimum gap that stays jumpable at the zone's speed.
export function buildLevel(seed = 20261127) {
  const rand = mulberry32(seed);
  const items = [];
  let m = 90; // first 90 m are a clean runway
  while (m < FINISH_M - 60) {
    const zone = zoneAt(m);
    const gap = 46 + rand() * 42; // metres between hazards
    m += gap;
    if (m >= FINISH_M - 40) break;
    const roll = rand();
    let type;
    if (zone.name === 'KITCHEN' && roll < 0.30) type = 'oven';
    else if (zone.name === 'KITCHEN' && roll < 0.52) type = 'knife';
    else if (zone.name === 'BARN' && roll < 0.24) type = 'hay';
    else if (roll < 0.55) type = 'fence';
    else type = 'pumpkin';
    // Hay bales are hide spots, not hazards: never place two in a row.
    if (type === 'hay' && items.length && items[items.length - 1].type === 'hay') type = 'fence';
    items.push({ kind: 'obstacle', type, m });
    // Corn: an arc over jumpable hazards, a ground trail elsewhere.
    const cornRoll = rand();
    if ((type === 'fence' || type === 'pumpkin') && cornRoll < 0.7) {
      for (let i = -1; i <= 1; i++) items.push({ kind: 'corn', m: m + i * 2.2, h: 120 - Math.abs(i) * 42 });
    } else if (cornRoll < 0.5) {
      for (let i = 0; i < 3; i++) items.push({ kind: 'corn', m: m + 6 + i * 2.4, h: 26 });
    }
  }
  return items;
}

export function metresToPx(m) { return m * PX_PER_M; }
