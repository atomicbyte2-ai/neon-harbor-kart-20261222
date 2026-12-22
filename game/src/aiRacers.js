// The eight-racer roster and the rival drivers: racing-line steering,
// corner braking, drift on hairpins, item use and mild rubber-banding.
import { pointAtProgress, sampleAt } from './harborCircuit.js';
import { clamp, angleWrap } from './rng.js';

export const RACERS = [
  { name: 'YOU', title: 'HARBOR CAPTAIN', color: '#00e5ff', accent: '#ffffff', number: 1, skill: 1.0, player: true },
  { name: 'MARINA', title: 'DOCK ROYALTY', color: '#ff2fb3', accent: '#ffe45e', number: 7, skill: 1.005 },
  { name: 'OTTO', title: 'CRANE OPERATOR', color: '#ffb703', accent: '#1b1040', number: 3, skill: 0.995 },
  { name: 'PEARL', title: 'OYSTER DIVER', color: '#f1fa8c', accent: '#ff6b9d', number: 5, skill: 0.99 },
  { name: 'BRUNO', title: 'FERRY BOSS', color: '#06d6a0', accent: '#073b4c', number: 9, skill: 0.985 },
  { name: 'SABLE', title: 'NIGHT FISHER', color: '#9b5de5', accent: '#00f5d4', number: 4, skill: 0.98 },
  { name: 'KIP', title: 'BUOY KID', color: '#ff6b35', accent: '#ffffff', number: 8, skill: 0.972 },
  { name: 'JUNO', title: 'LIGHT KEEPER', color: '#4cc9f0', accent: '#f72585', number: 2, skill: 0.965 },
];

export function rubberBandFactor(kart, player) {
  const gap = kart.progress - player.progress; // metres-ish ahead of the player
  if (gap > 900) return 0.945;        // leader eases off, race stays alive
  if (gap > 450) return 0.972;
  if (gap < -1100) return 1.045;      // tail-enders fight back
  if (gap < -550) return 1.022;
  return 1.0;
}

export function aiInput(kart, race, dt, talent) {
  const skill = talent || 1;
  const line = race.line;
  const recovering = Math.abs(kart.lateral) > line.halfWidth - 18 || Math.abs(kart.speed) < 70;
  const lookahead = recovering ? 150 : 120 + Math.abs(kart.speed) * 0.55;
  const wander = Math.sin(race.time * 0.35 + kart.slot * 1.7) * 26;
  // Racing line: drift toward the inside of the bend that is coming.
  const bendAhead = sampleAt(line, kart.progress + 330).curve;
  let lateral = recovering ? 0 : kart.aiOffset * 0.6 + wander - Math.sign(bendAhead) * Math.min(40, Math.abs(bendAhead) * 55);
  // Steer around soap slicks and slower karts just ahead.
  for (const slick of race.slicks) {
    const dx = slick.x - kart.x, dy = slick.y - kart.y;
    if (dx * dx + dy * dy < 150 * 150) lateral += (kart.lateral < slick.lateral ? -46 : 46);
  }
  const target = pointAtProgress(line, kart.progress + lookahead, clamp(lateral, -62, 62));
  const desired = Math.atan2(target.y - kart.y, target.x - kart.x);
  const diff = angleWrap(desired - kart.angle);
  const steer = clamp(diff * 2.9, -1, 1);
  // Brake for the sharpest bend in the next stretch of harbor.
  let sharpest = 0;
  for (let ahead = 50; ahead < 520; ahead += 50) {
    sharpest = Math.max(sharpest, Math.abs(sampleAt(line, kart.progress + ahead).curve));
  }
  const cornerSpeed = (468 - clamp(sharpest * 435, 0, 298)) * skill;
  let throttle = kart.speed < cornerSpeed ? 1 : (kart.speed > cornerSpeed + 42 ? -0.85 : 0.2);
  if (recovering) throttle = 0.85;
  if (Math.abs(diff) > 1.2) {
    // Facing the wrong way after a spin: brake, turn the kart around at
    // crawl speed, then accelerate back onto the racing line.
    throttle = kart.speed > 45 ? -0.85 : 0.38;
  }
  if (sharpest > 0.40 && kart.speed > 285 && Math.abs(steer) > 0.45) {
    kart.driftHoldUntil = race.time + 0.95; // commit to the drift, earn the turbo
  }
  const drift = race.time < (kart.driftHoldUntil || 0) && kart.speed > 210 && Math.abs(steer) > 0.18;
  let useItem = false;
  if (kart.item && kart.itemCooldown <= 0 && race.state === 'racing') {
    const roll = race.rng();
    if (kart.item === 'turbo' && sharpest < 0.3) useItem = roll < dt * 0.9;
    else if (kart.item === 'drone') useItem = roll < dt * 0.55;
    else if (kart.item === 'soap') useItem = roll < dt * 0.4;
    else if (kart.item === 'shield') useItem = roll < dt * 0.5;
    else if (kart.item === 'foghorn') useItem = kart.position >= 5 && roll < dt * 0.6;
  }
  return { steer, throttle, drift, useItem };
}

// Scripted autopilot with the same brain, used by staged screenshots and the
// headless full-race test so both drive the real physics.
export function autopilotInput(kart, race, dt) {
  // A practiced captain: later braking, cleaner apexes, items held for the
  // straight instead of fired the instant they are picked up.
  const input = aiInput(kart, race, dt, 1.07);
  if (kart.item && kart.itemCooldown <= 0) {
    const bend = Math.abs(sampleAt(race.line, kart.progress + 260).curve);
    if (kart.item === 'turbo') input.useItem = bend < 0.34;
    else if (kart.item === 'drone') input.useItem = kart.position > 1 && race.rng() < dt * 1.4;
    else input.useItem = race.rng() < dt * 0.55;
  }
  return input;
}
