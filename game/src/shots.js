// Staged screenshot states. Every shot drives the real simulation with the
// autopilot brain: the cover hunts for a genuine mid-pack lap-2 battle, the
// win shot runs whole races until the player really crosses first.
import { createRace, stepRace } from './raceSim.js';
import { autopilotInput } from './aiRacers.js';

const DT = 1 / 60;
function driveAll(race, seconds) {
  const steps = Math.round(seconds / DT);
  for (let i = 0; i < steps; i++) stepRace(race, autopilotInput(race.player, race, DT), DT);
}
function skipCountdown(race, playerSkill) {
  // The staged driver is a practiced captain: a touch sharper than the field,
  // exactly what a good human run looks like against these rivals.
  race.player.aiSkill = playerSkill || 1.0;
  race.state = 'racing';
  race.countT = 0;
  race.time = 0;
  for (const kart of race.karts) kart.lapStart = 0;
}
export function stageCoverShot(seed) {
  // Probe several real races and score every lap-2 moment for a packed,
  // readable battle: item in hand, rivals all around, fighting for P2.
  let bestSeed = seed, bestTime = 20, bestScore = -Infinity;
  for (let attempt = 0; attempt < 16; attempt++) {
    const probeSeed = seed + attempt * 104729;
    const probe = createRace(0, probeSeed);
    skipCountdown(probe, 1.052);
    for (let t = 0; t < 90; t += DT) {
      stepRace(probe, autopilotInput(probe.player, probe, DT), DT);
      const p = probe.player;
      if (p.lap > 2 || p.finished) break;
      if (p.lap !== 2) continue;
      let nearby = 0;
      for (const kart of probe.karts) {
        if (kart === p) continue;
        const dx = kart.x - p.x, dy = kart.y - p.y;
        if (dx * dx + dy * dy < 470 * 470) nearby++;
      }
      let score = nearby * 34 - Math.abs(p.position - 2) * 46 + Math.abs(p.speed) * 0.08;
      score += p.item ? 170 : -170;
      if (p.boostT > 0) score += 12;
      if (p.spinT > 0) score -= 120;
      if (p.offTrack) score -= 60;
      if (score > bestScore) { bestScore = score; bestTime = t; bestSeed = probeSeed; }
    }
  }
  const race = createRace(0, bestSeed);
  skipCountdown(race, 1.052);
  driveAll(race, bestTime);
  race.positionFlash = { delta: 2, position: race.player.position, t: 1.6 };
  return race;
}
export function stageGridShot(seed) {
  const race = createRace(0, seed);
  race.countT = 2.35; // lights showing 2, eight karts on their slots
  return race;
}
export function stageWinShot(seed) {
  for (let attempt = 0; attempt < 90; attempt++) {
    const race = createRace(0, seed + attempt * 7919);
    skipCountdown(race, 1.14);
    let guard = 0;
    while (!race.player.finished && guard < 60 * 300) {
      stepRace(race, autopilotInput(race.player, race, DT), DT);
      guard++;
    }
    if (race.player.finished && race.player.position === 1) {
      // Let the whole field cross so the results table shows real times.
      let extra = 0;
      while (race.finishOrder.length < 8 && extra < 60 * 30) {
        stepRace(race, autopilotInput(race.player, race, DT), DT);
        extra++;
      }
      return race;
    }
  }
  const race = createRace(0, seed);
  skipCountdown(race);
  driveAll(race, 120);
  return race;
}
export function stageTitleShot(seed) {
  return createRace(0, seed);
}
export const SHOT_NAMES = ['cover', 'title', 'win', 'grid'];
