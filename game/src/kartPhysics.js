// Arcade kart physics: acceleration, braking and reverse, speed-scaled
// steering, off-track gravel slowdown, wall bounce and spin-outs.
import { nearestOnTrack } from './harborCircuit.js';
import { updateDrift } from './driftBoost.js';
import { clamp, angleWrap } from './rng.js';

export const KART_RADIUS = 21;
export function makeKart(racer, slot) {
  return {
    racer, slot, x: 0, y: 0, angle: 0, speed: 0, steerVis: 0,
    drift: { active: false, dir: 1, charge: 0, slip: 0 },
    boostT: 0, spinT: 0, slowT: 0, shieldT: 0, fogT: 0,
    item: null, itemCount: 0, finished: false, finishTime: null,
    progress: 0, lap: 1, lapStart: 0, bestLap: null, lastLap: null,
    sampleHint: 0, lateral: 0, offTrack: false, position: slot + 1,
    stats: { itemsUsed: 0, itemsPicked: 0, drifts: 0, hits: 0, topSpeed: 0, bumps: 0 },
    aiOffset: 0, aiSkill: 1, itemCooldown: 0, falseStart: false,
  };
}
export function kartTopSpeed(kart) {
  let top = 452 * kart.aiSkill;
  if (kart.boostT > 0) top = 648;
  if (kart.offTrack) top = Math.min(top, 238);
  if (kart.slowT > 0) top = Math.min(top, 215);
  if (kart.fogT > 0) top = Math.min(top, 300);
  if (kart.spinT > 0) top = 60;
  return top;
}
export function stepKart(kart, input, dt, line, events) {
  const near = nearestOnTrack(line, kart.x, kart.y, kart.sampleHint);
  kart.sampleHint = near.index;
  kart.lateral = near.lateral;
  kart.offTrack = Math.abs(near.lateral) > line.halfWidth - 6;
  kart.boostT = Math.max(0, kart.boostT - dt);
  kart.slowT = Math.max(0, kart.slowT - dt);
  kart.shieldT = Math.max(0, kart.shieldT - dt);
  kart.fogT = Math.max(0, kart.fogT - dt);
  kart.itemCooldown = Math.max(0, kart.itemCooldown - dt);
  const drifting = updateDrift(kart, input, dt, events);
  if (kart.spinT > 0) {
    kart.spinT -= dt;
    kart.angle += dt * 11;
    kart.speed += (40 - kart.speed) * Math.min(1, dt * 3);
  } else {
    const top = kartTopSpeed(kart);
    if (input.throttle > 0) kart.speed += (kart.boostT > 0 ? 430 : 300) * dt * input.throttle;
    else if (input.throttle < 0) {
      if (kart.speed > 30) kart.speed -= 560 * dt;
      else kart.speed = Math.max(-150, kart.speed - 240 * dt);
    } else {
      kart.speed -= kart.speed * 0.55 * dt;
    }
    if (kart.speed > top) kart.speed += (top - kart.speed) * Math.min(1, dt * 2.2);
    if (kart.offTrack && kart.boostT <= 0) kart.speed -= kart.speed * 0.9 * dt;
    const speedFactor = clamp(Math.abs(kart.speed) / 300, 0.38, 1.25);
    let turn = input.steer * (drifting ? 2.55 : 1.95) * speedFactor;
    if (kart.speed < 0) turn = -turn;
    kart.angle += turn * dt;
    kart.steerVis += (input.steer - kart.steerVis) * Math.min(1, dt * 10);
  }
  const moveAngle = kart.angle + kart.drift.slip * 0.35;
  kart.x += Math.cos(moveAngle) * kart.speed * dt;
  kart.y += Math.sin(moveAngle) * kart.speed * dt;
  kart.stats.topSpeed = Math.max(kart.stats.topSpeed, Math.abs(kart.speed));
  // Harbor wall: containers and dock edge bounce the kart back on course.
  const after = nearestOnTrack(line, kart.x, kart.y, kart.sampleHint);
  kart.sampleHint = after.index;
  const wall = line.halfWidth + 40;
  if (Math.abs(after.lateral) > wall) {
    const smp = line.samples[after.index];
    const side = Math.sign(after.lateral);
    kart.x = smp.x - smp.ty * side * (wall - 3);
    kart.y = smp.y + smp.tx * side * (wall - 3);
    const trackAngle = Math.atan2(smp.ty, smp.tx);
    const diff = angleWrap(kart.angle - trackAngle);
    const headingOut = Math.sign(diff) === side && Math.abs(diff) > 0.12;
    if (headingOut) {
      if (Math.abs(kart.speed) > 160) events.push({ type: 'wallHit', kart });
      kart.speed *= 0.58;
      // Mirror the heading back toward the racing surface so a kart can
      // never pin itself against the harbor wall.
      kart.angle = trackAngle - clamp(diff, -1.15, 1.15) * 0.72;
      kart.drift.active = false; kart.drift.charge = 0;
    }
  }
  return after;
}
export function bumpKarts(a, b, events) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d2 = dx * dx + dy * dy, min = KART_RADIUS * 2;
  if (d2 >= min * min || d2 === 0) return;
  const d = Math.sqrt(d2), push = (min - d) / 2, nx = dx / d, ny = dy / d;
  a.x -= nx * push; a.y -= ny * push;
  b.x += nx * push; b.y += ny * push;
  const rel = (a.speed - b.speed) * 0.22;
  a.speed -= rel; b.speed += rel;
  a.stats.bumps++; b.stats.bumps++;
  events.push({ type: 'bump', kart: a, other: b });
}
export function spinOut(kart, seconds, events, cause) {
  if (kart.shieldT > 0) {
    kart.shieldT = 0;
    events.push({ type: 'shieldBlock', kart, cause });
    return false;
  }
  kart.spinT = Math.max(kart.spinT, seconds);
  kart.boostT = 0;
  kart.drift.active = false; kart.drift.charge = 0;
  kart.stats.hits++;
  events.push({ type: 'spinOut', kart, cause });
  return true;
}
