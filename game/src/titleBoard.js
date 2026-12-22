// Title and catalogue board: the grand prix name, three selectable harbor
// tracks, the eight-racer roster, five-item catalogue and the controls.
import { TRACKS } from './harborCircuit.js';
import { RACERS } from './aiRacers.js';
import { ITEMS, ITEM_ORDER } from './itemEffects.js';
import { drawItemIcon } from './hud.js';
import { CONTROL_LINES } from './input.js';

export function drawTitleBoard(ctx, view, selectedTrack, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,7,32,0.72)';
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.font = '900 92px system-ui, sans-serif';
  ctx.lineWidth = 13; ctx.strokeStyle = 'rgba(10,8,30,0.95)';
  ctx.shadowColor = '#ff2fb3'; ctx.shadowBlur = 26;
  ctx.fillStyle = '#ffffff';
  ctx.strokeText('NEON HARBOR GP', view.w / 2, 104);
  ctx.fillText('NEON HARBOR GP', view.w / 2, 104);
  ctx.shadowBlur = 0;
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillStyle = '#00e5ff';
  ctx.fillText('KART RACING ON THE DUSK DOCKS - DRIFT, BOOST, FOG-HORN YOUR RIVALS', view.w / 2, 146);
  // Track cards.
  TRACKS.forEach((track, i) => {
    const x = 56 + i * 402, y = 172, w = 382, h = 118;
    const selected = i === selectedTrack;
    ctx.fillStyle = selected ? 'rgba(0,229,255,0.20)' : 'rgba(19,15,52,0.88)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = selected ? '#00e5ff' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = selected ? 4 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.fillText((i + 1) + '. ' + track.name, x + 22, y + 42);
    ctx.fillStyle = '#ffe45e';
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.fillText(track.difficulty + ' - ' + track.laps + ' LAPS' + (selected ? '  -  SELECTED' : ''), x + 22, y + 72);
    ctx.fillStyle = '#c9c6ff';
    ctx.font = '700 15.5px system-ui, sans-serif';
    ctx.fillText(track.blurb, x + 22, y + 99);
  });
  // Roster board.
  const rx = 56, ry = 316;
  ctx.fillStyle = 'rgba(19,15,52,0.88)';
  ctx.beginPath(); ctx.roundRect(rx, ry, 560, 330, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,47,179,0.6)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(rx, ry, 560, 330, 16); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb3e2';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('THE GRID - 8 RACERS', rx + 24, ry + 42);
  RACERS.forEach((racer, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = rx + 24 + col * 272, y = ry + 62 + row * 64;
    ctx.fillStyle = racer.color;
    ctx.beginPath(); ctx.roundRect(x, y, 52, 40, 9); ctx.fill();
    ctx.fillStyle = '#14141f';
    ctx.font = '900 24px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('#' + racer.number, x + 26, y + 29);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px system-ui, sans-serif';
    ctx.fillText(racer.name, x + 64, y + 22);
    ctx.fillStyle = '#c9c6ff';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(racer.title, x + 64, y + 41);
  });
  // Item catalogue.
  const ix = 648, iy = 316;
  ctx.fillStyle = 'rgba(19,15,52,0.88)';
  ctx.beginPath(); ctx.roundRect(ix, iy, 576, 330, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,228,94,0.65)';
  ctx.beginPath(); ctx.roundRect(ix, iy, 576, 330, 16); ctx.stroke();
  ctx.fillStyle = '#ffe45e';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('ITEM BOXES - 5 HARBOR ITEMS', ix + 24, iy + 42);
  ITEM_ORDER.forEach((item, i) => {
    const y = iy + 92 + i * 50;
    drawItemIcon(ctx, item, ix + 52, y - 12, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 23px system-ui, sans-serif';
    ctx.fillText(ITEMS[item].name, ix + 92, y - 8);
    ctx.fillStyle = '#c9c6ff';
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillText(ITEMS[item].blurb, ix + 92, y + 14);
  });
  // Controls strip and start prompt.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.fillText(CONTROL_LINES.map(([a, b]) => a + ': ' + b).join('   '), view.w / 2, 690);
  const pulse = 0.86 + Math.sin(time * 4.4) * 0.14;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#06d6a0';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO RACE - ARROWS PICK TRACK', view.w / 2, 742);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#8be9ff';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('8 RACERS - 3 TRACKS - 5 ITEMS - 3 LAPS - DRIFT MINI-TURBO - BEST-LAP GHOST - CHAMPIONSHIP POINTS', view.w / 2, 778);
  ctx.restore();
}
