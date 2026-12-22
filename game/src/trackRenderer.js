// Paints the neon harbor: dusk water, dock, container stacks, cranes,
// lighthouse beam, grandstand, then the circuit with neon edges, kerbs,
// boost pads, item boxes and soap slicks.
function traceCenterline(ctx, line, lateral) {
  const samples = line.samples;
  ctx.beginPath();
  for (let i = 0; i <= samples.length; i++) {
    const s = samples[i % samples.length];
    const x = s.x - s.ty * lateral, y = s.y + s.tx * lateral;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
function strokeBand(ctx, line, lateral, width, style, dash) {
  ctx.save();
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.setLineDash(dash || []);
  traceCenterline(ctx, line, lateral);
  ctx.stroke();
  ctx.restore();
}
export function drawWaterAndDock(ctx, race, view, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, view.h);
  grad.addColorStop(0, race.track.sky[0]);
  grad.addColorStop(0.55, race.track.sky[1]);
  grad.addColorStop(1, race.track.water);
  ctx.fillStyle = grad;
  ctx.fillRect(-view.w, -view.h, view.w * 3, view.h * 3);
  // Animated harbor swell: short light strokes drifting on the water.
  ctx.save();
  ctx.strokeStyle = 'rgba(120,220,255,0.16)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const x = ((i * 337 + time * 14) % 2600) - 100;
    const y = ((i * 211) % 1750) - 60;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y); ctx.stroke();
  }
  ctx.restore();
  for (const buoy of race.decor.buoys) {
    const bob = Math.sin(time * 2 + buoy.phase) * 3;
    ctx.fillStyle = '#ff5964';
    ctx.beginPath(); ctx.arc(buoy.x, buoy.y + bob, 9, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(buoy.x, buoy.y + bob - 3, 3.5, 0, 6.29); ctx.fill();
  }
  strokeBand(ctx, race.line, 0, (race.line.halfWidth + 185) * 2, race.track.dock);
  strokeBand(ctx, race.line, 0, (race.line.halfWidth + 185) * 2, 'rgba(255,255,255,0.05)');
}
export function drawContainersAndCranes(ctx, race, time) {
  for (const c of race.decor.containers) {
    ctx.save();
    ctx.translate(c.x, c.y); ctx.rotate(c.rot);
    for (let level = 0; level < c.stack; level++) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(-c.w / 2 + 5, -c.h / 2 + 6 - level * 5, c.w, c.h);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 1 - level * 0.16;
      ctx.fillRect(-c.w / 2, -c.h / 2 - level * 5, c.w, c.h);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
      ctx.strokeRect(-c.w / 2, -c.h / 2 - level * 5, c.w, c.h);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      for (let rib = -c.w / 2 + 10; rib < c.w / 2 - 4; rib += 12) {
        ctx.beginPath(); ctx.moveTo(rib, -c.h / 2 - level * 5 + 3); ctx.lineTo(rib, c.h / 2 - level * 5 - 3); ctx.stroke();
      }
    }
    ctx.restore();
  }
  for (const crane of race.decor.cranes) {
    ctx.save();
    ctx.translate(crane.x, crane.y); ctx.rotate(crane.angle);
    // Gantry crane from above: two rail legs, a bridge beam, a trolley cab
    // and a container hanging from the spreader.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(-104, -58, 208, 116);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-96, -52); ctx.lineTo(96, -52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-96, 52); ctx.lineTo(96, 52); ctx.stroke();
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(-96, -52); ctx.lineTo(-96, 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(96, -52); ctx.lineTo(96, 52); ctx.stroke();
    const trolleyX = Math.sin(time * 0.45 + crane.hue * 1.7) * 52;
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(trolleyX, -52); ctx.lineTo(trolleyX, 52); ctx.stroke();
    ctx.fillStyle = '#ef476f';
    ctx.fillRect(trolleyX - 30, -17, 60, 34);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(trolleyX - 30, -17, 60, 34);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(trolleyX, 0, 6, 0, 6.29); ctx.fill();
    ctx.restore();
  }
}
export function drawLighthouseAndStand(ctx, race, time) {
  const lh = race.decor.lighthouse;
  ctx.save();
  ctx.translate(lh.x, lh.y);
  ctx.rotate(Math.sin(time * 0.35) * 0.9);
  const grad = ctx.createLinearGradient(0, 0, 520, 0);
  grad.addColorStop(0, 'rgba(255,240,170,0.34)');
  grad.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(520, -86); ctx.lineTo(520, 86); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(lh.x, lh.y);
  for (let ring = 3; ring >= 0; ring--) {
    ctx.fillStyle = ring % 2 ? '#f8f9fa' : '#e63946';
    ctx.beginPath(); ctx.arc(0, 0, 16 + ring * 9, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#ffe45e';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 6.29); ctx.fill();
  ctx.restore();
  const stand = race.decor.grandstand;
  ctx.save();
  ctx.translate(stand.x, stand.y); ctx.rotate(stand.angle);
  ctx.fillStyle = '#241a4d';
  ctx.fillRect(-170, -46, 340, 92);
  const crowd = ['#ff2fb3', '#00e5ff', '#ffe45e', '#06d6a0', '#f8f9fa', '#ff9f1c'];
  for (let row = 0; row < 4; row++) {
    for (let seat = 0; seat < 42; seat++) {
      ctx.fillStyle = crowd[(row * 7 + seat * 3) % crowd.length];
      const bounce = Math.sin(time * 5 + seat * 0.7 + row) * 1.6;
      ctx.beginPath(); ctx.arc(-158 + seat * 7.7, -32 + row * 19 + bounce, 3.1, 0, 6.29); ctx.fill();
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NEON HARBOR GP', 0, 62);
  ctx.restore();
}
export function drawCircuit(ctx, race, time) {
  const line = race.line, half = line.halfWidth;
  strokeBand(ctx, line, 0, (half + 31) * 2, '#77685a');            // gravel run-off
  strokeBand(ctx, line, 0, (half + 31) * 2, 'rgba(0,0,0,0.18)');
  strokeBand(ctx, line, half + 8, 17, '#e63946', [46, 46]);        // kerbs
  strokeBand(ctx, line, -(half + 8), 17, '#f8f9fa', [46, 46]);
  strokeBand(ctx, line, half + 8, 17, '#f8f9fa', [46, 46].map((v) => v));
  ctx.save(); ctx.setLineDash([]);
  strokeBand(ctx, line, 0, half * 2, '#232338');                   // asphalt
  strokeBand(ctx, line, 0, half * 2 - 26, '#2b2b47');
  ctx.restore();
  // Neon edge lines: cyan inside, magenta outside.
  ctx.save();
  ctx.shadowBlur = 13;
  ctx.shadowColor = '#00e5ff';
  strokeBand(ctx, line, half - 4, 5, '#00e5ff');
  ctx.shadowColor = '#ff2fb3';
  strokeBand(ctx, line, -(half - 4), 5, '#ff2fb3');
  ctx.restore();
  strokeBand(ctx, line, 0, 4, 'rgba(255,255,255,0.34)', [30, 34]); // center dashes
  strokeBand(ctx, line, 0, 30, 'rgba(0,229,255,0.05)');            // racing-line glow
  drawStartFinish(ctx, race);
  drawBoostPads(ctx, race, time);
  drawSlicks(ctx, race);
  drawItemBoxes(ctx, race, time);
  for (const lamp of race.decor.lamps) {
    ctx.fillStyle = 'rgba(255,228,94,0.20)';
    ctx.beginPath(); ctx.arc(lamp.x, lamp.y, 30, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffe45e';
    ctx.beginPath(); ctx.arc(lamp.x, lamp.y, 4.5, 0, 6.29); ctx.fill();
  }
}
function drawStartFinish(ctx, race) {
  const line = race.line;
  const s0 = line.samples[0];
  ctx.save();
  ctx.translate(s0.x, s0.y);
  ctx.rotate(Math.atan2(s0.ty, s0.tx));
  const half = line.halfWidth, cell = (half * 2) / 10;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#11111c' : '#ffffff';
      ctx.fillRect(-cell * 1.5 + row * cell, -half + col * cell, cell, cell);
    }
  }
  // Grid slots behind the line: eight painted boxes, two by four.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3.5;
  for (let slot = 0; slot < 8; slot++) {
    const row = Math.floor(slot / 2), col = slot % 2;
    const gx = -46 - row * 60, gy = col === 0 ? -40 : 40;
    ctx.strokeRect(gx - 27, gy - 19, 54, 38);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(slot + 1), gx, gy + 7);
  }
  ctx.restore();
}
function drawBoostPads(ctx, race, time) {
  for (const pad of race.pads) {
    ctx.save();
    ctx.translate(pad.x, pad.y); ctx.rotate(pad.angle);
    const pulse = 0.75 + Math.sin(time * 7) * 0.25;
    ctx.fillStyle = 'rgba(0,229,255,' + (0.30 * pulse).toFixed(3) + ')';
    ctx.fillRect(-38, -30, 76, 60);
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const x = -24 + i * 22;
      ctx.beginPath(); ctx.moveTo(x, -19); ctx.lineTo(x + 15, 0); ctx.lineTo(x, 19); ctx.stroke();
    }
    ctx.restore();
  }
}
function drawSlicks(ctx, race) {
  for (const slick of race.slicks) {
    ctx.save();
    ctx.translate(slick.x, slick.y);
    ctx.fillStyle = 'rgba(123,241,168,0.75)';
    ctx.beginPath(); ctx.ellipse(0, 0, 27, 18, 0.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(-14 + i * 7, (i % 2 ? -6 : 5), 3.4, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  }
}
function drawItemBoxes(ctx, race, time) {
  for (const box of race.boxes) {
    if (!box.active) continue;
    const bob = Math.sin(time * 3.4 + box.spin) * 4;
    ctx.save();
    ctx.translate(box.x, box.y + bob);
    ctx.shadowColor = '#ffe45e'; ctx.shadowBlur = 18;
    ctx.rotate(Math.sin(box.spin) * 0.16);
    const grad = ctx.createLinearGradient(-19, -19, 19, 19);
    grad.addColorStop(0, '#ffe45e'); grad.addColorStop(0.55, '#ff9f1c'); grad.addColorStop(1, '#ff2fb3');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(-19, -19, 38, 38, 8); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-19, -19, 38, 38, 8); ctx.stroke();
    ctx.fillStyle = '#1b1040';
    ctx.font = '900 27px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 2);
    ctx.restore();
  }
}
export function drawDrones(ctx, race, time) {
  for (const drone of race.drones) {
    ctx.save();
    ctx.translate(drone.x, drone.y); ctx.rotate(drone.angle);
    ctx.shadowColor = '#ff2fb3'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#2b2b47';
    ctx.beginPath(); ctx.roundRect(-15, -11, 30, 22, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff2fb3';
    ctx.beginPath(); ctx.arc(7, 0, 6, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
    for (const [rx, ry] of [[-14, -14], [-14, 14], [14, -14], [14, 14]]) {
      const a = time * 34 + rx;
      ctx.beginPath(); ctx.moveTo(rx - Math.cos(a) * 9, ry - Math.sin(a) * 9);
      ctx.lineTo(rx + Math.cos(a) * 9, ry + Math.sin(a) * 9); ctx.stroke();
    }
    ctx.restore();
  }
}
