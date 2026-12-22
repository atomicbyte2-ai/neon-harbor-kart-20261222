// The three harbor circuits. Each track is a closed loop of control points
// smoothed into a sampled centerline; karts, AI, laps and the minimap all
// measure progress against those samples.
import { mulberry32, hashSeed, clamp } from './rng.js';

export const TRACK_HALF_WIDTH = 96;

export const TRACKS = [
  {
    id: 'harbor-loop', name: 'HARBOR LOOP', laps: 3, difficulty: 'CLUB',
    blurb: 'Container stacks, hairpin, neon chicane.',
    sky: ['#1b1040', '#3b1d63', '#7a2d6d'], water: '#12275e', dock: '#2a2140',
    points: [[560, 1215], [900, 1280], [1400, 1240], [1820, 1120], [2050, 880], [1980, 620],
      [1700, 520], [1500, 660], [1280, 520], [1050, 380], [760, 360], [520, 500], [380, 760], [360, 1010]],
  },
  {
    id: 'crane-yard', name: 'CRANE YARD', laps: 3, difficulty: 'PRO',
    blurb: 'Tight crane alleys, double S between gantries.',
    sky: ['#0d1b3e', '#173a6b', '#0f6f7a'], water: '#0d2b52', dock: '#1d2a44',
    points: [[560, 1160], [1000, 1220], [1650, 1180], [1950, 980], [1850, 700], [1500, 760],
      [1250, 560], [900, 640], [650, 460], [420, 620], [360, 920]],
  },
  {
    id: 'lighthouse-run', name: 'LIGHTHOUSE RUN', laps: 3, difficulty: 'MASTER',
    blurb: 'Long dusk sweep under the lighthouse beam.',
    sky: ['#24103c', '#57204f', '#b04a5a'], water: '#1a2358', dock: '#33203c',
    points: [[620, 1270], [1150, 1340], [1750, 1220], [2080, 940], [2000, 560], [1650, 380],
      [1200, 460], [950, 300], [620, 340], [400, 600], [520, 880], [380, 1120]],
  },
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

export function buildCenterline(track) {
  const pts = track.points, n = pts.length, per = 48, samples = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let j = 0; j < per; j++) {
      const [x, y] = catmullRom(p0, p1, p2, p3, j / per);
      samples.push({ x, y, tx: 1, ty: 0, s: 0, curve: 0 });
    }
  }
  // Rotate the loop so sample 0 (the start/finish line) sits on the
  // straightest stretch: the eight-kart grid then lines up cleanly.
  let bestStart = 0, bestBend = Infinity;
  for (let i = 0; i < samples.length; i += 4) {
    let bend = 0;
    for (let k = -70; k < 90; k += 10) {
      const a = samples[((i + k) % samples.length + samples.length) % samples.length];
      const b = samples[((i + k + 10) % samples.length + samples.length) % samples.length];
      bend += Math.abs(Math.atan2(b.y - a.y, b.x - a.x) - Math.atan2(a.y - samples[((i + k - 10) % samples.length + samples.length) % samples.length].y,
        a.x - samples[((i + k - 10) % samples.length + samples.length) % samples.length].x));
    }
    if (bend < bestBend) { bestBend = bend; bestStart = i; }
  }
  const rotated = samples.slice(bestStart).concat(samples.slice(0, bestStart));
  samples.length = 0;
  samples.push(...rotated);
  let length = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = samples[i], b = samples[(i + 1) % samples.length];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    a.tx = dx / d; a.ty = dy / d; a.s = length; length += d;
  }
  for (let i = 0; i < samples.length; i++) {
    const a = samples[(i - 6 + samples.length) % samples.length];
    const b = samples[(i + 6) % samples.length];
    const cross = a.tx * b.ty - a.ty * b.tx;
    const dot = clamp(a.tx * b.tx + a.ty * b.ty, -1, 1);
    samples[i].curve = Math.atan2(cross, dot);
  }
  return { samples, length, halfWidth: TRACK_HALF_WIDTH };
}

export function sampleAt(line, s) {
  const n = line.samples.length;
  const wrapped = ((s % line.length) + line.length) % line.length;
  const idx = Math.floor(wrapped / line.length * n) % n;
  return line.samples[idx];
}
export function pointAtProgress(line, s, lateral) {
  const smp = sampleAt(line, s);
  return { x: smp.x - smp.ty * lateral, y: smp.y + smp.tx * lateral, angle: Math.atan2(smp.ty, smp.tx), curve: smp.curve };
}
// Nearest centerline sample near a hint index (karts move little per frame).
export function nearestOnTrack(line, x, y, hint) {
  const samples = line.samples, n = samples.length;
  let best = hint || 0, bestD = Infinity;
  for (let k = -20; k <= 20; k++) {
    const i = ((hint + k) % n + n) % n;
    const dx = x - samples[i].x, dy = y - samples[i].y, d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = i; }
  }
  const smp = samples[best];
  const lateral = (x - smp.x) * -smp.ty + (y - smp.y) * smp.tx;
  const along = (x - smp.x) * smp.tx + (y - smp.y) * smp.ty;
  return { index: best, s: smp.s + along, lateral, dist: Math.sqrt(bestD), curve: smp.curve };
}
export function nearestGlobal(line, x, y) {
  let best = 0, bestD = Infinity;
  for (let i = 0; i < line.samples.length; i += 2) {
    const dx = x - line.samples[i].x, dy = y - line.samples[i].y, d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = i; }
  }
  return nearestOnTrack(line, x, y, best);
}

// Deterministic harbor dressing: container stacks, cranes, lighthouse,
// grandstand and buoys, all kept clear of the racing surface.
export function harborDecor(track, line) {
  const rng = mulberry32(hashSeed(track.id));
  const containers = [], cranes = [], buoys = [], lamps = [];
  const clearOfTrack = (x, y, margin) => nearestGlobal(line, x, y).dist > line.halfWidth + margin;
  const palette = ['#e4572e', '#17a398', '#f2b705', '#4361ee', '#ef476f', '#06d6a0', '#9b5de5', '#f15bb5'];
  for (let tries = 0; tries < 900 && containers.length < 90; tries++) {
    const x = 120 + rng() * 2200, y = 120 + rng() * 1400;
    if (!clearOfTrack(x, y, 70)) continue;
    containers.push({ x, y, w: 74 + rng() * 40, h: 30 + rng() * 14, rot: Math.round(rng() * 3) * Math.PI / 2 + (rng() - 0.5) * 0.12,
      color: palette[Math.floor(rng() * palette.length)], stack: 1 + Math.floor(rng() * 3) });
  }
  for (let i = 0; i < 5; i++) {
    const s = line.length * (0.08 + i * 0.19);
    const side = i % 2 ? 1 : -1;
    const p = pointAtProgress(line, s, side * (line.halfWidth + 150));
    cranes.push({ x: p.x, y: p.y, angle: p.angle + (side > 0 ? -0.5 : 0.5), hue: i });
  }
  for (let i = 0; i < 26; i++) {
    const x = 60 + rng() * 2320, y = 60 + rng() * 1520;
    if (clearOfTrack(x, y, 130)) buoys.push({ x, y, phase: rng() * 6.28 });
  }
  for (let i = 0; i < 44; i++) {
    const p = pointAtProgress(line, line.length * i / 44, (i % 2 ? 1 : -1) * (line.halfWidth + 26));
    lamps.push({ x: p.x, y: p.y });
  }
  const start = pointAtProgress(line, 0, 0);
  const stand = pointAtProgress(line, line.length * 0.985, -(line.halfWidth + 120));
  const light = pointAtProgress(line, line.length * 0.62, line.halfWidth + 210);
  return { containers, cranes, buoys, lamps, start, grandstand: stand, lighthouse: light };
}
