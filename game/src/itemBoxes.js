// Item box rows across the track: glowing crates a kart drives through to
// roll an item, with comeback-weighted odds by race position.
import { pointAtProgress } from './harborCircuit.js';
import { pickWeighted } from './rng.js';

export const ITEM_BOX_ROWS = [0.16, 0.38, 0.57, 0.79];
export function placeItemBoxes(line) {
  const boxes = [];
  for (const frac of ITEM_BOX_ROWS) {
    for (const lateral of [-64, -32, 0, 32, 64]) {
      const p = pointAtProgress(line, line.length * frac, lateral);
      boxes.push({ x: p.x, y: p.y, lateral, angle: p.angle, active: true, respawnT: 0, spin: frac * 9 + lateral });
    }
  }
  return boxes;
}
export const BOOST_PAD_SPOTS = [
  { frac: 0.055, lateral: -34 }, { frac: 0.30, lateral: 38 }, { frac: 0.485, lateral: 0 },
  { frac: 0.68, lateral: -40 }, { frac: 0.90, lateral: 34 },
];
export function placeBoostPads(line) {
  return BOOST_PAD_SPOTS.map((spot) => {
    const p = pointAtProgress(line, line.length * spot.frac, spot.lateral);
    return { x: p.x, y: p.y, angle: p.angle, lateral: spot.lateral };
  });
}
// Position-weighted item table: leaders defend, tail-enders get comebacks.
export function rollItem(rng, position) {
  const table = position <= 2
    ? [{ value: 'soap', weight: 34 }, { value: 'shield', weight: 30 }, { value: 'turbo', weight: 26 }, { value: 'drone', weight: 10 }]
    : position <= 5
      ? [{ value: 'turbo', weight: 32 }, { value: 'drone', weight: 26 }, { value: 'shield', weight: 18 }, { value: 'soap', weight: 16 }, { value: 'foghorn', weight: 8 }]
      : [{ value: 'turbo', weight: 36 }, { value: 'drone', weight: 30 }, { value: 'foghorn', weight: 18 }, { value: 'shield', weight: 16 }];
  return pickWeighted(rng, table);
}
export function updateItemBoxes(race, dt) {
  for (const box of race.boxes) {
    box.spin += dt * 2.4;
    if (!box.active) {
      box.respawnT -= dt;
      if (box.respawnT <= 0) box.active = true;
      continue;
    }
    for (const kart of race.karts) {
      if (kart.item || kart.finished) continue;
      const dx = kart.x - box.x, dy = kart.y - box.y;
      if (dx * dx + dy * dy < 43 * 43) {
        box.active = false;
        box.respawnT = 2.5;
        kart.item = rollItem(race.rng, kart.position);
        kart.itemCount = kart.item === 'turbo' ? 3 : 1;
        kart.itemCooldown = 0.9;
        kart.stats.itemsPicked++;
        race.events.push({ type: 'itemPickup', kart, item: kart.item });
        break;
      }
    }
  }
  for (const pad of race.pads) {
    for (const kart of race.karts) {
      const dx = kart.x - pad.x, dy = kart.y - pad.y;
      if (dx * dx + dy * dy < 40 * 40 && kart.boostT < 0.55) {
        kart.boostT = 0.85;
        race.events.push({ type: 'boostPad', kart });
      }
    }
  }
}
