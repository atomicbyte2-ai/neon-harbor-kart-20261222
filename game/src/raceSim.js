// One grand prix: grid slots, countdown, the fixed-step race simulation,
// finish order, championship points and the best-lap ghost trace.
import { TRACKS, buildCenterline, pointAtProgress, harborDecor } from './harborCircuit.js';
import { RACERS, aiInput, rubberBandFactor } from './aiRacers.js';
import { makeKart, stepKart, bumpKarts } from './kartPhysics.js';
import { placeItemBoxes, placeBoostPads, updateItemBoxes } from './itemBoxes.js';
import { useItem, updateItemEffects } from './itemEffects.js';
import { unwrapProgress, updateLap, rankKarts, CHAMPIONSHIP_POINTS } from './lapCounter.js';
import { mulberry32 } from './rng.js';

export const GRID_ORDER = [1, 2, 3, 4, 5, 0, 6, 7]; // player starts P6, earns the win
export function createRace(trackIndex, seed) {
  const track = TRACKS[trackIndex % TRACKS.length];
  const line = buildCenterline(track);
  const rng = mulberry32(seed >>> 0);
  const karts = GRID_ORDER.map((racerIdx, slot) => {
    const kart = makeKart(RACERS[racerIdx], slot);
    const row = Math.floor(slot / 2), col = slot % 2;
    const s = -46 - row * 60;
    const lateral = col === 0 ? -40 : 40;
    const p = pointAtProgress(line, s, lateral);
    kart.x = p.x; kart.y = p.y; kart.angle = p.angle;
    kart.progress = s;
    kart.lastS = ((s % line.length) + line.length) % line.length;
    kart.sampleHint = Math.floor(kart.lastS / line.length * line.samples.length);
    kart.aiOffset = (rng() - 0.5) * 56;
    kart.aiSkill = RACERS[racerIdx].skill;
    kart.position = slot + 1;
    return kart;
  });
  const race = {
    track, trackIndex, line, rng, karts,
    player: karts.find((k) => k.racer.player),
    boxes: placeItemBoxes(line), pads: placeBoostPads(line),
    slicks: [], drones: [], events: [], finishOrder: [],
    decor: harborDecor(track, line),
    state: 'countdown', countT: 3.6, time: 0, fogFlash: 0,
    currentLapTrace: [], bestLapTrace: null, traceT: 0,
    positionFlash: null, lastPlayerPosition: 6, seed,
  };
  race.standings = rankKarts(karts);
  return race;
}
export function countdownNumber(race) {
  if (race.state !== 'countdown') return 0;
  return Math.max(1, Math.ceil(race.countT - 0.6));
}
export function stepRace(race, playerInput, dt) {
  race.events.length = 0;
  if (race.state === 'countdown') {
    race.countT -= dt;
    if (playerInput.throttle > 0 && race.countT > 0.25 && !race.player.falseStart) {
      race.player.falseStart = true;
      race.events.push({ type: 'falseStartWarning', kart: race.player });
    }
    if (race.countT <= 0) {
      race.state = 'racing';
      race.time = 0;
      for (const kart of race.karts) kart.lapStart = 0;
      if (race.player.falseStart) race.player.slowT = 1.1;
      race.events.push({ type: 'go' });
    }
    return race.events;
  }
  if (race.state === 'paused') return race.events;
  race.time += dt;
  const inputs = new Map();
  for (const kart of race.karts) {
    if (kart.racer.player) inputs.set(kart, playerInput);
    else {
      kart.aiSkill = kart.racer.skill * rubberBandFactor(kart, race.player);
      inputs.set(kart, aiInput(kart, race, dt));
    }
  }
  for (const kart of race.karts) {
    const input = inputs.get(kart);
    if (input.useItem) useItem(race, kart);
    const near = stepKart(kart, input, dt, race.line, race.events);
    unwrapProgress(kart, near.s, race.line.length);
    updateLap(kart, race);
  }
  for (let i = 0; i < race.karts.length; i++) {
    for (let j = i + 1; j < race.karts.length; j++) bumpKarts(race.karts[i], race.karts[j], race.events);
  }
  updateItemBoxes(race, dt);
  updateItemEffects(race, dt);
  const standings = rankKarts(race.karts);
  if (race.player.position !== race.lastPlayerPosition && race.state === 'racing') {
    race.positionFlash = {
      delta: race.lastPlayerPosition - race.player.position,
      position: race.player.position, t: 1.6,
    };
    race.lastPlayerPosition = race.player.position;
  }
  if (race.positionFlash) {
    race.positionFlash.t -= dt;
    if (race.positionFlash.t <= 0) race.positionFlash = null;
  }
  race.traceT += dt;
  if (race.traceT >= 0.1 && !race.player.finished) {
    race.traceT = 0;
    race.currentLapTrace.push({ x: race.player.x, y: race.player.y, angle: race.player.angle });
  }
  if (race.player.finished && race.state === 'racing') {
    race.state = 'finished';
    race.events.push({ type: 'playerFinished', place: race.player.position });
  }
  race.standings = standings;
  return race.events;
}
export function ghostPosition(race) {
  if (!race.bestLapTrace || race.bestLapTrace.length < 4 || race.player.lap < 2) return null;
  const idx = Math.floor((race.time - race.player.lapStart) / 0.1);
  return race.bestLapTrace[Math.min(idx, race.bestLapTrace.length - 1)] || null;
}
export function raceResults(race) {
  const standings = rankKarts(race.karts);
  return standings.map((kart, i) => ({
    place: i + 1, kart, points: CHAMPIONSHIP_POINTS[i],
    time: kart.finishTime, bestLap: kart.bestLap,
  }));
}
export function playerGrade(race) {
  const p = race.player;
  const score = (9 - p.position) * 12 + p.stats.drifts * 2 + p.stats.itemsUsed * 2 - p.stats.hits * 6;
  if (p.position === 1 && score >= 92) return 'S';
  if (score >= 78) return 'A';
  if (score >= 58) return 'B';
  if (score >= 38) return 'C';
  return 'D';
}
