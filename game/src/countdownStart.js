// The grid start: 3-2-1-GO lights over eight karts on their slots, with a
// false-start warning if the player jumps the lights.
import { countdownNumber } from './raceSim.js';

export function drawCountdown(ctx, race, view) {
  if (race.state !== 'countdown' && race.time > 1.1) return;
  ctx.save();
  ctx.textAlign = 'center';
  const cx = view.w / 2;
  // Start lights gantry.
  ctx.fillStyle = 'rgba(13,10,38,0.85)';
  ctx.beginPath(); ctx.roundRect(cx - 150, 92, 300, 74, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(cx - 150, 92, 300, 74, 16); ctx.stroke();
  const n = race.state === 'countdown' ? countdownNumber(race) : 0;
  for (let i = 0; i < 3; i++) {
    const lit = race.state !== 'countdown' || (3 - n) > i;
    ctx.fillStyle = race.state !== 'countdown' ? '#06d6a0' : (lit ? '#ff5964' : '#3d405b');
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = lit ? 18 : 0;
    ctx.beginPath(); ctx.arc(cx - 84 + i * 84, 129, 27, 0, 6.29); ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.font = '900 104px system-ui, sans-serif';
  ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(10,8,30,0.92)';
  const label = race.state === 'countdown' ? String(n) : 'GO!';
  ctx.fillStyle = race.state === 'countdown' ? '#ffe45e' : '#06d6a0';
  ctx.strokeText(label, cx, 262);
  ctx.fillText(label, cx, 262);
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.strokeText(race.track.name + ' - ' + race.track.laps + ' LAPS - 8 KARTS ON THE GRID', cx, 304);
  ctx.fillText(race.track.name + ' - ' + race.track.laps + ' LAPS - 8 KARTS ON THE GRID', cx, 304);
  if (race.player.falseStart && race.state === 'countdown') {
    ctx.font = '900 32px system-ui, sans-serif';
    ctx.fillStyle = '#ff5964';
    ctx.strokeText('FALSE START! ENGINE STALL AT GO', cx, 344);
    ctx.fillText('FALSE START! ENGINE STALL AT GO', cx, 344);
  } else if (race.state === 'countdown') {
    ctx.font = '700 23px system-ui, sans-serif';
    ctx.fillStyle = '#c9c6ff';
    ctx.fillText('Hold still... floor it on GO. Drift the hairpin, grab item boxes.', cx, 410);
  }
  ctx.restore();
}
