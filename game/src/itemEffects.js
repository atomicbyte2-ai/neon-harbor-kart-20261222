// The five harbor items and what they do when fired: turbo canisters, soap
// slicks, a homing harbor drone, a shield bubble and the fog horn.
import { spinOut } from './kartPhysics.js';
import { angleWrap, clamp } from './rng.js';

export const ITEMS = {
  turbo: { name: 'TURBO CANISTER', short: 'TURBO', color: '#ff9f1c', blurb: 'Triple boost, tap each.' },
  soap: { name: 'SOAP SLICK', short: 'SOAP', color: '#7bf1a8', blurb: 'Drop behind; rivals spin.' },
  drone: { name: 'HARBOR DRONE', short: 'DRONE', color: '#ff2fb3', blurb: 'Homes on the kart ahead.' },
  shield: { name: 'SHIELD BUBBLE', short: 'SHIELD', color: '#4cc9f0', blurb: 'Blocks one hit.' },
  foghorn: { name: 'FOG HORN', short: 'FOG HORN', color: '#ffe45e', blurb: 'Slows everyone ahead.' },
};
export const ITEM_ORDER = ['turbo', 'soap', 'drone', 'shield', 'foghorn'];

export function useItem(race, kart) {
  if (!kart.item || kart.spinT > 0 || kart.finished) return false;
  const item = kart.item;
  kart.stats.itemsUsed++;
  if (item === 'turbo') {
    kart.boostT = Math.max(kart.boostT, 1.05);
    kart.itemCount--;
    if (kart.itemCount <= 0) kart.item = null;
  } else if (item === 'soap') {
    race.slicks.push({
      x: kart.x - Math.cos(kart.angle) * 34, y: kart.y - Math.sin(kart.angle) * 34,
      lateral: kart.lateral, owner: kart, age: 0, life: 26,
    });
    kart.item = null; kart.itemCount = 0;
  } else if (item === 'drone') {
    const target = race.karts
      .filter((k) => k !== kart && !k.finished && k.progress > kart.progress)
      .sort((a, b) => a.progress - b.progress)[0] || null;
    race.drones.push({
      x: kart.x + Math.cos(kart.angle) * 30, y: kart.y + Math.sin(kart.angle) * 30,
      angle: kart.angle, speed: 560, owner: kart, target, life: 7,
    });
    kart.item = null; kart.itemCount = 0;
  } else if (item === 'shield') {
    kart.shieldT = 9;
    kart.item = null; kart.itemCount = 0;
  } else if (item === 'foghorn') {
    for (const other of race.karts) {
      if (other !== kart && other.progress > kart.progress && !other.finished) {
        if (other.shieldT > 0) { other.shieldT = 0; race.events.push({ type: 'shieldBlock', kart: other, cause: 'foghorn' }); }
        else other.fogT = Math.max(other.fogT, 2.6);
      }
    }
    race.fogFlash = 1;
    kart.item = null; kart.itemCount = 0;
  }
  kart.itemCooldown = 0.45;
  race.events.push({ type: 'itemUse', kart, item });
  return true;
}

export function updateItemEffects(race, dt) {
  for (const slick of race.slicks) {
    slick.age += dt;
    if (slick.age < 0.8) continue; // grace for the kart that dropped it
    for (const kart of race.karts) {
      if (kart === slick.owner && slick.age < 2.2) continue;
      const dx = kart.x - slick.x, dy = kart.y - slick.y;
      if (dx * dx + dy * dy < 27 * 27 && kart.spinT <= 0 && !kart.finished) {
        if (spinOut(kart, 1.15, race.events, 'soap')) slick.life = 0;
      }
    }
  }
  race.slicks = race.slicks.filter((s) => s.age < s.life);
  for (const drone of race.drones) {
    drone.life -= dt;
    if (!drone.target || drone.target.finished) {
      drone.target = race.karts
        .filter((k) => k !== drone.owner && !k.finished && k.progress > drone.owner.progress)
        .sort((a, b) => a.progress - b.progress)[0] || null;
    }
    if (drone.target) {
      const desired = Math.atan2(drone.target.y - drone.y, drone.target.x - drone.x);
      drone.angle += clamp(angleWrap(desired - drone.angle), -3.4 * dt, 3.4 * dt);
      const dx = drone.target.x - drone.x, dy = drone.target.y - drone.y;
      if (dx * dx + dy * dy < 30 * 30) {
        spinOut(drone.target, 1.3, race.events, 'drone');
        drone.life = 0;
        race.events.push({ type: 'droneHit', kart: drone.target });
      }
    }
    drone.x += Math.cos(drone.angle) * drone.speed * dt;
    drone.y += Math.sin(drone.angle) * drone.speed * dt;
    if (race.rng() < 0.85) race.events.push({ type: 'droneTrail', x: drone.x, y: drone.y });
  }
  race.drones = race.drones.filter((d) => d.life > 0);
  race.fogFlash = Math.max(0, (race.fogFlash || 0) - dt * 0.7);
}
