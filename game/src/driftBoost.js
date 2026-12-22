// Drift mini-turbo: hold drift while steering at speed, charge through three
// spark tiers (white, cyan, magenta), release for a boost burst.
export const DRIFT_TIERS = [
  { charge: 0.0, name: 'SPARKS', color: '#f8f9fa', boost: 0 },
  { charge: 0.55, name: 'CYAN TURBO', color: '#00e5ff', boost: 0.85 },
  { charge: 1.25, name: 'MAGENTA TURBO', color: '#ff2fb3', boost: 1.7 },
];
export function driftTier(charge) {
  let tier = 0;
  for (let i = 0; i < DRIFT_TIERS.length; i++) if (charge >= DRIFT_TIERS[i].charge) tier = i;
  return tier;
}
export function updateDrift(kart, input, dt, events) {
  const d = kart.drift;
  const wantsDrift = input.drift && Math.abs(input.steer) > 0.15 && kart.speed > 230 && kart.spinT <= 0;
  if (wantsDrift && !d.active) { d.active = true; d.dir = Math.sign(input.steer); d.charge = 0; }
  if (d.active) {
    if (!input.drift || kart.speed < 150 || kart.spinT > 0) {
      const tier = driftTier(d.charge);
      if (tier > 0 && kart.spinT <= 0) {
        kart.boostT = Math.max(kart.boostT, DRIFT_TIERS[tier].boost);
        kart.stats.drifts++;
        events.push({ type: 'driftBoost', kart, tier });
      }
      d.active = false; d.charge = 0; d.slip = 0;
    } else {
      d.charge += dt * (input.steer * d.dir > 0 ? 1.15 : 0.55);
      d.slip += ((d.dir * 0.52) - d.slip) * Math.min(1, dt * 9);
      d.sparkTick = (d.sparkTick || 0) + 1;
      if (d.sparkTick % 2 === 0) events.push({ type: 'driftSpark', kart, tier: driftTier(d.charge) });
    }
  } else {
    d.slip += (0 - d.slip) * Math.min(1, dt * 8);
  }
  return d.active;
}
