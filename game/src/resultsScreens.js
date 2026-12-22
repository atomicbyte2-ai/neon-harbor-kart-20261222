// Finish screens: HARBOR CHAMPION for a win, a distinct dockside defeat for
// P4-P8, both over the live circuit with the full results table and stats.
import { raceResults, playerGrade } from './raceSim.js';
import { formatRaceTime } from './rng.js';

export function drawResults(ctx, race, view, time) {
  const player = race.player;
  const won = player.position === 1;
  const podium = player.position <= 3;
  ctx.save();
  ctx.fillStyle = won ? 'rgba(20,14,4,0.62)' : 'rgba(8,8,34,0.66)';
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.font = '900 86px system-ui, sans-serif';
  ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(10,8,30,0.95)';
  ctx.shadowColor = won ? '#ffe45e' : '#4cc9f0'; ctx.shadowBlur = 28;
  ctx.fillStyle = won ? '#ffe45e' : '#ffffff';
  const headline = won ? 'HARBOR CHAMPION!' : podium ? 'PODIUM FINISH!' : 'P' + player.position + ' - THE DOCK WINS';
  ctx.strokeText(headline, view.w / 2, 108);
  ctx.fillText(headline, view.w / 2, 108);
  ctx.shadowBlur = 0;
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#00e5ff';
  const sub = won
    ? 'P1/8 - YOU CROSSED THE FINISH FIRST ON ' + race.track.name
    : 'P' + player.position + '/8 ON ' + race.track.name + ' - RETRY AND TAKE THE HARBOR BACK';
  ctx.fillText(sub, view.w / 2, 152);
  // Results table.
  const results = raceResults(race);
  const tx = 236, ty = 182, tw = 520, rowH = 47;
  ctx.fillStyle = 'rgba(15,11,44,0.92)';
  ctx.beginPath(); ctx.roundRect(tx, ty, tw, rowH * 8 + 54, 16); ctx.fill();
  ctx.strokeStyle = won ? '#ffe45e' : 'rgba(0,229,255,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(tx, ty, tw, rowH * 8 + 54, 16); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb3e2';
  ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText('FINAL RESULTS', tx + 24, ty + 38);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8be9ff';
  ctx.fillText('POINTS', tx + tw - 24, ty + 38);
  results.forEach((row, i) => {
    const y = ty + 54 + i * rowH;
    if (row.kart.racer.player) {
      ctx.fillStyle = 'rgba(0,229,255,0.24)';
      ctx.beginPath(); ctx.roundRect(tx + 8, y + 3, tw - 16, rowH - 6, 9); ctx.fill();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = i === 0 ? '#ffe45e' : '#ffffff';
    ctx.font = '900 27px system-ui, sans-serif';
    ctx.fillText('P' + row.place, tx + 24, y + 33);
    ctx.fillStyle = row.kart.racer.color;
    ctx.beginPath(); ctx.roundRect(tx + 84, y + 9, 38, 26, 6); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 25px system-ui, sans-serif';
    ctx.fillText(row.kart.racer.name, tx + 136, y + 33);
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillStyle = '#c9c6ff';
    ctx.fillText(row.time != null ? formatRaceTime(row.time) : 'DNF', tx + 282, y + 33);
    ctx.fillText('BEST ' + formatRaceTime(row.bestLap), tx + 348, y + 33);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffe45e';
    ctx.font = '900 25px system-ui, sans-serif';
    ctx.fillText('+' + row.points, tx + tw - 24, y + 33);
  });
  // Player stats card.
  const sx = 792, sy = 182, sw = 400;
  ctx.fillStyle = 'rgba(15,11,44,0.92)';
  ctx.beginPath(); ctx.roundRect(sx, sy, sw, rowH * 8 + 54, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,47,179,0.65)';
  ctx.beginPath(); ctx.roundRect(sx, sy, sw, rowH * 8 + 54, 16); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb3e2';
  ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText('YOUR RACE', sx + 24, sy + 38);
  const stats = [
    ['TOTAL TIME', formatRaceTime(player.finishTime)],
    ['BEST LAP', formatRaceTime(player.bestLap)],
    ['ITEMS USED', String(player.stats.itemsUsed)],
    ['ITEM BOXES', String(player.stats.itemsPicked)],
    ['DRIFT TURBOS', String(player.stats.drifts)],
    ['TOP SPEED', Math.round(player.stats.topSpeed * 0.42) + ' km/h'],
    ['HITS TAKEN', String(player.stats.hits)],
  ];
  stats.forEach(([label, value], i) => {
    const y = sy + 86 + i * 42;
    ctx.fillStyle = '#c9c6ff';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(label, sx + 24, y);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 27px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(value, sx + sw - 24, y);
    ctx.textAlign = 'left';
  });
  const grade = playerGrade(race);
  ctx.fillStyle = grade === 'S' ? '#ffe45e' : '#00e5ff';
  ctx.font = '900 56px system-ui, sans-serif';
  ctx.fillText('GRADE ' + grade, sx + 24, sy + rowH * 8 + 40);
  ctx.textAlign = 'center';
  const pulse = 0.74 + Math.sin(time * 4.4) * 0.26;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#06d6a0';
  ctx.font = '900 36px system-ui, sans-serif';
  ctx.fillText(won ? 'ENTER: NEXT TRACK    R: RACE AGAIN' : 'R: RETRY THE GRAND PRIX    ENTER: TITLE', view.w / 2, 742);
  ctx.globalAlpha = 1;
  ctx.restore();
}
export function drawPause(ctx, view) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,30,0.66)';
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText('PAUSED', view.w / 2, view.h / 2 - 30);
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#00e5ff';
  ctx.fillText('P: RESUME    R: RESTART    M: MUTE', view.w / 2, view.h / 2 + 34);
  ctx.font = '700 23px system-ui, sans-serif';
  ctx.fillStyle = '#c9c6ff';
  ctx.fillText('DRIVE WASD/ARROWS - DRIFT SPACE - ITEM E - MOUSE HOLD STEERS', view.w / 2, view.h / 2 + 82);
  ctx.restore();
}
