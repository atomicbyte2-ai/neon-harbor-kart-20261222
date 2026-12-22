// Live standings tower on the right edge: all eight racers in order with
// colour chips, lap counts and gaps to the leader.
import { gapToLeader } from './lapCounter.js';

export function drawPositionTower(ctx, race, view) {
  const standings = race.standings || race.karts;
  const x = view.w - 252, y = 132, w = 234, rowH = 37;
  ctx.save();
  ctx.fillStyle = 'rgba(13,10,38,0.78)';
  ctx.beginPath(); ctx.roundRect(x, y, w, rowH * 8 + 40, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,47,179,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, rowH * 8 + 40, 14); ctx.stroke();
  ctx.fillStyle = '#ffb3e2';
  ctx.font = '900 19px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('STANDINGS', x + 16, y + 27);
  ctx.fillStyle = '#8be9ff';
  ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('LAP ' + Math.min(race.player.lap, race.track.laps) + '/' + race.track.laps, x + w - 14, y + 27);
  standings.forEach((kart, i) => {
    const ry = y + 40 + i * rowH;
    if (kart.racer.player) {
      ctx.fillStyle = 'rgba(0,229,255,0.22)';
      ctx.beginPath(); ctx.roundRect(x + 6, ry + 2, w - 12, rowH - 4, 8); ctx.fill();
    }
    ctx.fillStyle = i === 0 ? '#ffe45e' : '#ffffff';
    ctx.font = '900 22px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('P' + (i + 1), x + 14, ry + 26);
    ctx.fillStyle = kart.racer.color;
    ctx.beginPath(); ctx.roundRect(x + 58, ry + 8, 26, 18, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x + 58, ry + 8, 26, 18, 5); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.fillText(kart.racer.name, x + 92, ry + 25);
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillStyle = '#c9c6ff'; ctx.textAlign = 'right';
    const right = kart.finished ? 'FINISH' : gapToLeader(kart, standings[0], Math.abs(kart.speed) + 200);
    ctx.fillText(right, x + w - 14, ry + 25);
    ctx.textAlign = 'left';
    if (kart.item) {
      ctx.fillStyle = '#ffe45e';
      ctx.beginPath(); ctx.arc(x + 84, ry + 29, 4, 0, 6.29); ctx.fill();
    }
  });
  ctx.restore();
}
