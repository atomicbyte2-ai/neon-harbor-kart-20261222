// Top-down kart painting: body, nose, wheels, driver helmet, rear wing,
// racing number, name plate, boost flames, shield bubble and spin stars.
import { DRIFT_TIERS, driftTier } from './driftBoost.js';

export function drawKart(ctx, kart, time, isPlayer) {
  const racer = kart.racer;
  ctx.save();
  ctx.translate(kart.x, kart.y);
  // Soft shadow and boost flame trail under the kart.
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(4, 7, 30, 19, 0, 0, 6.29); ctx.fill();
  ctx.rotate(kart.angle + kart.drift.slip);
  if (kart.boostT > 0) {
    const flame = 34 + Math.sin(time * 42 + kart.slot) * 9;
    const grad = ctx.createLinearGradient(-24, 0, -24 - flame, 0);
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, '#00e5ff'); grad.addColorStop(1, 'rgba(255,47,179,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-22, -9); ctx.lineTo(-24 - flame, 0); ctx.lineTo(-22, 9); ctx.closePath(); ctx.fill();
  }
  // Wheels with steering angle on the fronts.
  ctx.fillStyle = '#14141f';
  const wheel = (x, y, steer) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(steer || 0);
    ctx.beginPath(); ctx.roundRect(-10, -5.5, 20, 11, 4); ctx.fill();
    ctx.fillStyle = '#3d405b'; ctx.fillRect(-3, -5.5, 6, 11);
    ctx.restore(); ctx.fillStyle = '#14141f';
  };
  wheel(17, -19, kart.steerVis * 0.42); wheel(17, 19, kart.steerVis * 0.42);
  wheel(-17, -20, 0); wheel(-17, 20, 0);
  // Body shell with nose cone and side pods.
  ctx.fillStyle = racer.color;
  ctx.strokeStyle = 'rgba(10,8,30,0.85)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(31, 0); ctx.quadraticCurveTo(27, -13, 12, -15);
  ctx.lineTo(-14, -17); ctx.quadraticCurveTo(-26, -16, -26, -7);
  ctx.lineTo(-26, 7); ctx.quadraticCurveTo(-26, 16, -14, 17);
  ctx.lineTo(12, 15); ctx.quadraticCurveTo(27, 13, 31, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = racer.accent;
  ctx.beginPath();
  ctx.moveTo(30, 0); ctx.quadraticCurveTo(22, -8, 10, -9); ctx.lineTo(10, 9);
  ctx.quadraticCurveTo(22, 8, 30, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-8, -15, 20, 4);
  // Seat, driver suit and helmet with visor stripe.
  ctx.fillStyle = '#1b1040';
  ctx.beginPath(); ctx.roundRect(-17, -10, 21, 20, 6); ctx.fill();
  ctx.fillStyle = racer.accent;
  ctx.beginPath(); ctx.arc(-4, 0, 9.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = racer.color;
  ctx.beginPath(); ctx.arc(-3, 0, 8, -1.25, 1.25); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#14141f';
  ctx.beginPath(); ctx.roundRect(1, -6.5, 6, 13, 3); ctx.fill();
  // Rear wing on struts.
  ctx.fillStyle = racer.accent;
  ctx.strokeStyle = 'rgba(10,8,30,0.8)';
  ctx.beginPath(); ctx.roundRect(-31, -21, 9, 42, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1b1040';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(-26.5, 0); ctx.rotate(-Math.PI / 2);
  ctx.fillText(String(racer.number), 0, 1); ctx.restore();
  ctx.restore();
  // Name plate and player marker stay upright above the kart.
  ctx.save();
  ctx.translate(kart.x, kart.y);
  if (kart.shieldT > 0) {
    ctx.strokeStyle = 'rgba(76,201,240,0.95)'; ctx.lineWidth = 3.5;
    ctx.fillStyle = 'rgba(76,201,240,0.16)';
    ctx.beginPath(); ctx.arc(0, 0, 37 + Math.sin(time * 6) * 2.5, 0, 6.29); ctx.fill(); ctx.stroke();
  }
  if (kart.spinT > 0) {
    ctx.fillStyle = '#ffe45e';
    ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const a = time * 7 + i * 2.09;
      ctx.fillText('*', Math.cos(a) * 27, -24 + Math.sin(a) * 8);
    }
  }
  if (kart.ghost) { ctx.restore(); return; }
  ctx.font = '900 14px system-ui, sans-serif';
  const label = racer.name;
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = isPlayer ? 'rgba(0,229,255,0.94)' : 'rgba(16,12,40,0.82)';
  ctx.beginPath(); ctx.roundRect(-w / 2, -52, w, 20, 9); ctx.fill();
  ctx.fillStyle = isPlayer ? '#10102a' : '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, -41.5);
  if (isPlayer) {
    const bob = Math.sin(time * 5) * 3;
    ctx.fillStyle = '#ffe45e';
    ctx.beginPath();
    ctx.moveTo(0, -30 + bob); ctx.lineTo(-8, -40 + bob); ctx.lineTo(8, -40 + bob);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export function drawGhostKart(ctx, ghost, racer) {
  if (!ghost) return;
  ctx.save();
  ctx.globalAlpha = 0.34;
  const fake = {
    x: ghost.x, y: ghost.y, angle: ghost.angle, racer,
    drift: { slip: 0 }, boostT: 0, shieldT: 0, spinT: 0, steerVis: 0, slot: 0, ghost: true,
  };
  drawKart(ctx, fake, 0, false);
  ctx.restore();
}
// Particle pool for drift sparks, wall hits, pickups and finish confetti.
export function createParticles() { return []; }
export function spawnParticles(pool, x, y, color, count, speed, life, size) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * 6.29, v = speed * (0.35 + Math.random() * 0.85);
    pool.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: life * (0.6 + Math.random() * 0.7), age: 0, color, size: size * (0.6 + Math.random()),
    });
  }
}
export function updateAndDrawParticles(ctx, pool, dt) {
  for (let i = pool.length - 1; i >= 0; i--) {
    const p = pool[i];
    p.age += dt;
    if (p.age >= p.life) { pool.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.92; p.vy *= 0.92;
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function driftSparkColor(kart) {
  return DRIFT_TIERS[driftTier(kart.drift.charge)].color;
}
