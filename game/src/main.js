// NEON HARBOR GP entry point: screen flow (title, countdown, race, results),
// fixed-step simulation, follow camera, particles and sound wiring.
import { createRace, stepRace, ghostPosition } from './raceSim.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawWaterAndDock, drawContainersAndCranes, drawLighthouseAndStand, drawCircuit, drawDrones } from './trackRenderer.js';
import { drawKart, drawGhostKart, createParticles, spawnParticles, updateAndDrawParticles, driftSparkColor } from './kartPainter.js';
import { drawHud } from './hud.js';
import { drawPositionTower } from './positionTower.js';
import { drawMinimap } from './minimap.js';
import { drawCountdown } from './countdownStart.js';
import { drawTitleBoard } from './titleBoard.js';
import { drawResults, drawPause } from './resultsScreens.js';
import { stageCoverShot, stageGridShot, stageWinShot, stageTitleShot } from './shots.js';
import { seedFromQuery, clamp } from './rng.js';

const VIEW = { w: 1280, h: 800 };
const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const seed = seedFromQuery(location.search);
const shotMatch = /[?&]shot=([a-z]+)/.exec(location.search);
const shot = shotMatch ? shotMatch[1] : null;

let screen = 'title';
let selectedTrack = 0;
let race = createRace(0, seed);
let particles = createParticles();
let paused = false;
let lastCountdownShown = 4;
let confettiDone = false;

if (shot === 'cover') { race = stageCoverShot(seed); screen = 'race'; }
else if (shot === 'grid') { race = stageGridShot(seed); screen = 'race'; }
else if (shot === 'win') { race = stageWinShot(seed); screen = 'race'; }
else if (shot === 'title') { race = stageTitleShot(seed); screen = 'title'; }

function startRace(trackIndex) {
  race = createRace(trackIndex, seed + trackIndex * 131);
  particles = createParticles();
  paused = false;
  confettiDone = false;
  lastCountdownShown = 4;
  screen = 'race';
}
function handleEvents(events) {
  for (const ev of events) {
    if (ev.type === 'driftSpark') {
      spawnParticles(particles, ev.kart.x, ev.kart.y, driftSparkColor(ev.kart), 2, 90, 0.4, 3.4);
    } else if (ev.type === 'wallHit' || ev.type === 'bump') {
      spawnParticles(particles, ev.kart.x, ev.kart.y, '#ffe45e', 10, 170, 0.45, 3.6);
      if (ev.kart.racer.player) audio.hit();
    } else if (ev.type === 'spinOut') {
      spawnParticles(particles, ev.kart.x, ev.kart.y, '#7bf1a8', 22, 210, 0.8, 4.2);
      if (ev.kart.racer.player) audio.hit();
    } else if (ev.type === 'shieldBlock') {
      spawnParticles(particles, ev.kart.x, ev.kart.y, '#4cc9f0', 18, 190, 0.6, 4);
    } else if (ev.type === 'itemPickup') {
      spawnParticles(particles, ev.kart.x, ev.kart.y, '#ffe45e', 16, 180, 0.6, 4);
      if (ev.kart.racer.player) audio.pickup();
    } else if (ev.type === 'boostPad' || ev.type === 'driftBoost') {
      spawnParticles(particles, ev.kart.x, ev.kart.y, '#00e5ff', 14, 220, 0.5, 4);
      if (ev.kart.racer.player) audio.boost();
    } else if (ev.type === 'droneTrail') {
      spawnParticles(particles, ev.x, ev.y, '#ff2fb3', 1, 26, 0.4, 3.2);
    } else if (ev.type === 'lap' && ev.kart.racer.player) {
      audio.lap(ev.lap >= race.track.laps);
    } else if (ev.type === 'finalLap' && ev.kart.racer.player) {
      audio.lap(true);
    } else if (ev.type === 'go') {
      audio.countdown(true);
    } else if (ev.type === 'playerFinished') {
      audio.fanfare(ev.place === 1);
      if (!confettiDone) {
        confettiDone = true;
        const colors = ['#ff2fb3', '#00e5ff', '#ffe45e', '#06d6a0', '#ff9f1c'];
        for (const color of colors) {
          spawnParticles(particles, race.player.x, race.player.y - 40, color, 42, 380, 1.7, 5);
        }
      }
    }
  }
}
function cameraFor() {
  if (screen === 'title') {
    return { x: 1200, y: 810, zoom: 0.46 };
  }
  const p = race.player;
  if (shot === 'grid') {
    const start = race.decor.start;
    return { x: start.x - Math.cos(start.angle) * 110, y: start.y - Math.sin(start.angle) * 110 - 150, zoom: 0.85 };
  }
  const lookX = Math.cos(p.angle) * Math.abs(p.speed) * 0.22;
  const lookY = Math.sin(p.angle) * Math.abs(p.speed) * 0.22;
  return {
    x: clamp(p.x + lookX, 430, 1980),
    y: clamp(p.y + lookY, 330, 1330),
    zoom: 0.88,
  };
}
function render(time, dt) {
  const cam = cameraFor();
  ctx.save();
  ctx.translate(VIEW.w / 2, VIEW.h / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  drawWaterAndDock(ctx, race, VIEW, time);
  drawContainersAndCranes(ctx, race, time);
  drawCircuit(ctx, race, time);
  drawLighthouseAndStand(ctx, race, time);
  drawGhostKart(ctx, ghostPosition(race), race.player.racer);
  const sorted = race.karts.slice().sort((a, b) => a.y - b.y);
  for (const kart of sorted) drawKart(ctx, kart, time, kart.racer.player);
  drawDrones(ctx, race, time);
  updateAndDrawParticles(ctx, particles, dt);
  ctx.restore();
  if (race.fogFlash > 0.02) {
    ctx.fillStyle = 'rgba(220,230,255,' + (race.fogFlash * 0.30).toFixed(3) + ')';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  if (screen === 'title') {
    drawTitleBoard(ctx, VIEW, selectedTrack, time);
    return;
  }
  if (race.state === 'finished') {
    drawResults(ctx, race, VIEW, time);
  } else {
    drawHud(ctx, race, VIEW);
    drawPositionTower(ctx, race, VIEW);
    drawMinimap(ctx, race, VIEW);
    drawCountdown(ctx, race, VIEW);
  }
  if (paused) drawPause(ctx, VIEW);
}
let last = performance.now();
let accumulator = 0;
let shotReadySent = false;
function frame(now) {
  const dtReal = Math.min(0.1, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  const frameInput = shot ? { steer: 0, throttle: 0, drift: false, useItem: false } : input.read();
  if (!shot) {
    if (frameInput.mute) audio.toggleMute();
    if (screen === 'title') {
      if (frameInput.left) selectedTrack = (selectedTrack + 2) % 3;
      if (frameInput.right) selectedTrack = (selectedTrack + 1) % 3;
      if (frameInput.confirm) { audio.unlock(); startRace(selectedTrack); }
    } else {
      if (frameInput.pause && race.state === 'racing') paused = !paused;
      if (frameInput.restart) startRace(race.trackIndex);
      if (race.state === 'finished' && frameInput.confirm) {
        if (race.player.position === 1) startRace((race.trackIndex + 1) % 3);
        else { screen = 'title'; race = createRace(selectedTrack, seed); }
      }
    }
  }
  if (screen === 'race' && !paused && !shot) {
    accumulator += dtReal;
    const step = 1 / 60;
    let guard = 0;
    while (accumulator >= step && guard < 6) {
      const events = stepRace(race, frameInput, step);
      handleEvents(events);
      accumulator -= step;
      guard++;
    }
    if (race.state === 'countdown') {
      const shown = Math.ceil(race.countT - 0.6);
      if (shown !== lastCountdownShown && shown >= 1 && shown <= 3) {
        lastCountdownShown = shown;
        audio.countdown(false);
      }
    }
    audio.engine(Math.abs(race.player.speed) / 650, race.player.boostT > 0);
  } else {
    audio.silence();
  }
  render(time, shot ? 0 : dtReal);
  if (shot && !shotReadySent) {
    shotReadySent = true;
    window.__shotReady = true;
  }
  window.__race = race;
  window.__screen = screen;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
