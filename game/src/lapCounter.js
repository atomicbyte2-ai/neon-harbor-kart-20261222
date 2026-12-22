// Lap counting and live positions from unwrapped track progress: crossing
// the checkered line advances the lap, progress orders the field.
export function unwrapProgress(kart, nearS, trackLength) {
  let delta = nearS - kart.lastS;
  if (delta > trackLength / 2) delta -= trackLength;
  if (delta < -trackLength / 2) delta += trackLength;
  kart.lastS = nearS;
  kart.progress += delta;
  return delta;
}
export function updateLap(kart, race) {
  const L = race.line.length;
  const lapNow = Math.floor(kart.progress / L) + 1;
  if (lapNow > kart.lap && kart.progress > 0) {
    const lapTime = race.time - kart.lapStart;
    kart.lastLap = lapTime;
    if (kart.lap >= 1 && lapTime > 5 && (kart.bestLap == null || lapTime < kart.bestLap)) {
      kart.bestLap = lapTime;
      if (kart.racer.player) race.bestLapTrace = race.currentLapTrace.slice();
    }
    kart.lapStart = race.time;
    if (kart.racer.player) race.currentLapTrace = [];
    kart.lap = lapNow;
    race.events.push({ type: 'lap', kart, lap: Math.min(lapNow, race.track.laps) });
    if (lapNow === race.track.laps) race.events.push({ type: 'finalLap', kart });
  }
  if (!kart.finished && kart.progress >= race.track.laps * L) {
    kart.finished = true;
    kart.finishTime = race.time;
    race.finishOrder.push(kart);
    race.events.push({ type: 'finish', kart, place: race.finishOrder.length });
  }
}
export function rankKarts(karts) {
  const sorted = karts.slice().sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progress - a.progress;
  });
  sorted.forEach((kart, i) => { kart.position = i + 1; });
  return sorted;
}
export const CHAMPIONSHIP_POINTS = [15, 12, 10, 8, 6, 4, 2, 1];
export function gapToLeader(kart, leader, avgSpeed) {
  if (kart === leader) return '---';
  const metres = (leader.progress - kart.progress) / 14;
  const seconds = metres / Math.max(8, avgSpeed / 14);
  return '+' + seconds.toFixed(1) + 's';
}
