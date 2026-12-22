// The race HUD: huge lap and position numerals, speedometer, race clock,
// best lap, item slot with count, and the drift charge bar.
import { ITEMS } from './itemEffects.js';
import { DRIFT_TIERS, driftTier } from './driftBoost.js';
import { formatRaceTime, clamp } from './rng.js';

function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = 'rgba(13,10,38,' + (alpha || 0.78) + ')';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(0,229,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
}
export function drawItemIcon(ctx, item, x, y, size) {
  const info = ITEMS[item];
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = info.color;
  ctx.strokeStyle = 'rgba(10,8,30,0.85)'; ctx.lineWidth = 2.5;
  const s = size;
  if (item === 'turbo') {
    ctx.beginPath(); ctx.roundRect(-s * 0.30, -s * 0.42, s * 0.6, s * 0.84, s * 0.16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1040'; ctx.fillRect(-s * 0.16, -s * 0.56, s * 0.32, s * 0.16);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(s * 0.08, -s * 0.30); ctx.lineTo(-s * 0.16, s * 0.05); ctx.lineTo(0, s * 0.05);
    ctx.lineTo(-s * 0.08, s * 0.32); ctx.lineTo(s * 0.18, -s * 0.04); ctx.lineTo(s * 0.02, -s * 0.04);
    ctx.closePath(); ctx.fill();
  } else if (item === 'soap') {
    ctx.beginPath(); ctx.ellipse(0, s * 0.08, s * 0.44, s * 0.30, -0.25, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (const [bx, by, br] of [[-0.2, -0.28, 0.13], [0.08, -0.4, 0.17], [0.3, -0.2, 0.11]]) {
      ctx.beginPath(); ctx.arc(bx * s, by * s, br * s, 0, 6.29); ctx.fill();
    }
  } else if (item === 'drone') {
    ctx.beginPath(); ctx.roundRect(-s * 0.34, -s * 0.26, s * 0.68, s * 0.52, s * 0.18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(s * 0.12, 0, s * 0.15, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    for (const [rx, ry] of [[-0.42, -0.42], [-0.42, 0.42], [0.42, -0.42], [0.42, 0.42]]) {
      ctx.beginPath(); ctx.arc(rx * s, ry * s, s * 0.14, 0, 6.29); ctx.stroke();
    }
  } else if (item === 'shield') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.46); ctx.quadraticCurveTo(s * 0.42, -s * 0.34, s * 0.42, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.42, s * 0.32, 0, s * 0.48);
    ctx.quadraticCurveTo(-s * 0.42, s * 0.32, -s * 0.42, -s * 0.05);
    ctx.quadraticCurveTo(-s * 0.42, -s * 0.34, 0, -s * 0.46);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(-s * 0.13, -s * 0.14, s * 0.11, 0, 6.29); ctx.fill();
  } else if (item === 'foghorn') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, -s * 0.14); ctx.lineTo(s * 0.30, -s * 0.42); ctx.lineTo(s * 0.30, s * 0.42);
    ctx.lineTo(-s * 0.42, s * 0.14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.arc(s * 0.34, 0, s * (0.2 + i * 0.16), -0.8, 0.8); ctx.stroke();
    }
  }
  ctx.restore();
}
export function drawHud(ctx, race, view) {
  const player = race.player;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  // Lap counter, top-left, huge.
  panel(ctx, 18, 16, 252, 104);
  ctx.fillStyle = '#8be9ff';
  ctx.font = '900 25px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('LAP', 38, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText(Math.min(player.lap, race.track.laps) + '/' + race.track.laps, 112, 78);
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillStyle = '#c9c6ff';
  ctx.fillText(race.track.name, 38, 106);
  // Race clock + best lap under the lap panel.
  panel(ctx, 18, 130, 252, 66);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 31px system-ui, sans-serif';
  ctx.fillText(formatRaceTime(race.time), 38, 166);
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffe45e';
  ctx.fillText('BEST ' + formatRaceTime(player.bestLap), 160, 166);
  ctx.fillStyle = '#8be9ff';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(player.lap >= race.track.laps ? 'FINAL LAP - BRING IT HOME' : 'ITEM BOXES AHEAD - DRIFT THE HAIRPIN', 38, 188);
  // Position, top-right, huge.
  panel(ctx, view.w - 292, 16, 274, 104);
  ctx.fillStyle = '#ffb3e2';
  ctx.font = '900 25px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('POSITION', view.w - 272, 52);
  ctx.fillStyle = player.position === 1 ? '#ffe45e' : '#ffffff';
  ctx.font = '900 64px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(player.position + '/8', view.w - 40, 92);
  ctx.textAlign = 'left';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = '#c9c6ff';
  const leader = race.standings ? race.standings[0] : player;
  ctx.fillText(player.position === 1 ? 'YOU LEAD THE HARBOR' : 'LEADER: ' + leader.racer.name, view.w - 272, 106);
  // Speedometer, bottom-right.
  const kmh = Math.round(Math.abs(player.speed) * 0.42);
  panel(ctx, view.w - 252, view.h - 122, 234, 104);
  ctx.fillStyle = player.boostT > 0 ? '#00e5ff' : '#ffffff';
  ctx.font = '900 66px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(String(kmh), view.w - 104, view.h - 52);
  ctx.font = '900 24px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#8be9ff';
  ctx.fillText('km/h', view.w - 96, view.h - 52);
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = player.offTrack ? '#ff9f1c' : '#c9c6ff';
  ctx.fillText(player.offTrack ? 'GRAVEL! SLOW' : (player.boostT > 0 ? 'TURBO BOOST!' : 'CLEAN LINE'), view.w - 232, view.h - 30);
  // Item slot + drift bar, bottom-left.
  panel(ctx, 18, view.h - 122, 300, 104);
  ctx.fillStyle = '#8be9ff';
  ctx.font = '900 19px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('ITEM  [E]', 38, view.h - 92);
  if (player.item) {
    drawItemIcon(ctx, player.item, 70, view.h - 52, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 25px system-ui, sans-serif';
    ctx.fillText(ITEMS[player.item].short + (player.itemCount > 1 ? ' x' + player.itemCount : ''), 124, view.h - 60);
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillStyle = '#c9c6ff';
    ctx.fillText(ITEMS[player.item].blurb, 124, view.h - 38);
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(48, view.h - 80, 56, 56, 10); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '900 30px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('?', 76, view.h - 42);
    ctx.textAlign = 'left';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText('DRIVE THROUGH A', 116, view.h - 58);
    ctx.fillText('GLOWING ITEM BOX', 116, view.h - 36);
  }
  // Drift charge bar above the item panel.
  const charge = clamp(player.drift.charge / DRIFT_TIERS[2].charge, 0, 1);
  ctx.fillStyle = 'rgba(13,10,38,0.78)';
  ctx.beginPath(); ctx.roundRect(18, view.h - 158, 300, 28, 10); ctx.fill();
  ctx.fillStyle = DRIFT_TIERS[driftTier(player.drift.charge)].color;
  if (charge > 0.01) { ctx.beginPath(); ctx.roundRect(22, view.h - 154, 292 * charge, 20, 8); ctx.fill(); }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(player.drift.active ? 'DRIFT: ' + DRIFT_TIERS[driftTier(player.drift.charge)].name : 'DRIFT [SPACE]', 30, view.h - 139);
  // Position-change flash, centre screen.
  if (race.positionFlash) {
    const flash = race.positionFlash;
    ctx.textAlign = 'center';
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.fillStyle = flash.delta > 0 ? '#06d6a0' : '#ff5964';
    ctx.strokeStyle = 'rgba(10,8,30,0.9)'; ctx.lineWidth = 7;
    const text = flash.delta > 0
      ? '+' + flash.delta + (flash.delta === 1 ? ' POSITION' : ' POSITIONS') + '  P' + flash.position
      : flash.delta + ' POSITION  P' + flash.position;
    ctx.strokeText(text, view.w / 2, 168);
    ctx.fillText(text, view.w / 2, 168);
  }
  if (player.fogT > 0) {
    ctx.fillStyle = 'rgba(220,230,255,0.28)';
    ctx.fillRect(0, 0, view.w, view.h);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FOG HORN! SLOWED IN THE FOG', view.w / 2, view.h - 180);
  }
  ctx.restore();
}
