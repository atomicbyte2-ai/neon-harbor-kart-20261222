// Circuit minimap with a dot per kart, item box rows and the finish line,
// so the whole harbor race reads at a glance.
export function drawMinimap(ctx, race, view) {
  const samples = race.line.samples;
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  for (const s of samples) {
    if (s.x < minX) minX = s.x; if (s.x > maxX) maxX = s.x;
    if (s.y < minY) minY = s.y; if (s.y > maxY) maxY = s.y;
  }
  const boxW = 252, boxH = 196, x0 = 18, y0 = 208;
  const scale = Math.min((boxW - 36) / (maxX - minX), (boxH - 52) / (maxY - minY));
  const ox = x0 + boxW / 2 - (minX + maxX) / 2 * scale;
  const oy = y0 + 34 + (boxH - 44) / 2 - (minY + maxY) / 2 * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(13,10,38,0.78)';
  ctx.beginPath(); ctx.roundRect(x0, y0, boxW, boxH, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(0,229,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x0, y0, boxW, boxH, 14); ctx.stroke();
  ctx.fillStyle = '#8be9ff';
  ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('HARBOR MAP', x0 + 16, y0 + 26);
  ctx.strokeStyle = '#3d405b'; ctx.lineWidth = 13; ctx.lineJoin = 'round';
  ctx.beginPath();
  samples.forEach((s, i) => {
    const px = ox + s.x * scale, py = oy + s.y * scale;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3;
  ctx.stroke();
  for (const box of race.boxes) {
    if (!box.active) continue;
    ctx.fillStyle = '#ffe45e';
    ctx.fillRect(ox + box.x * scale - 2.5, oy + box.y * scale - 2.5, 5, 5);
  }
  const start = samples[0];
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ox + start.x * scale - 6, oy + start.y * scale - 3, 12, 6);
  for (const kart of race.karts) {
    const px = ox + kart.x * scale, py = oy + kart.y * scale;
    ctx.fillStyle = kart.racer.color;
    ctx.strokeStyle = kart.racer.player ? '#ffffff' : 'rgba(0,0,0,0.6)';
    ctx.lineWidth = kart.racer.player ? 3 : 1.5;
    ctx.beginPath(); ctx.arc(px, py, kart.racer.player ? 7 : 5.5, 0, 6.29); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
