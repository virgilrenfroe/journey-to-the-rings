// The space music's score: pure data (no Web Audio). space-audio.js plays it.
// D major, slow: four sustained chords, 6 s each, that overlap by 2 s; a low D drone under the whole piece; a soft
// low pulse every 1.5 s; sparse bell pings from D major pentatonic every 0.75 s on a fixed, seeded pattern; a faint
// wind. No beat grid, no groove.
export const SPACE_SCORE = Object.freeze({
  seconds: 24, chordSeconds: 6, overlap: 2, pulseEvery: 1.5, bellEvery: .75,
  chords: Object.freeze([[50, 57, 62, 66, 71], [47, 54, 59, 62, 69], [43, 55, 62, 66, 73], [45, 57, 64, 69, 71]]),   // D6/9, Bm9, Gmaj7♯11, A6sus
  bells: Object.freeze([74, 76, 78, 81, 83, 86, 88, 90]),   // D major pentatonic, two octaves
  drone: 38,
});

/** Every note of a `seconds` long piece: { t, dur, kind: pad|drone|pulse|bell|wind, midi, vel, … }. */
export function spaceEvents(seconds = SPACE_SCORE.seconds, S = SPACE_SCORE) {
  const ev = [];
  ev.push({ kind: 'drone', t: 0, dur: seconds, midi: S.drone, vel: .07 });
  ev.push({ kind: 'wind', t: 0, dur: seconds, vel: .035 });
  for (let k = 0, t = 0; t < seconds; k++, t += S.chordSeconds) {
    const dur = Math.min(S.chordSeconds + S.overlap, seconds - t);
    for (const midi of S.chords[k % S.chords.length]) ev.push({ kind: 'pad', t, dur, midi, vel: .045, attack: Math.min(2.2, dur / 3), release: Math.min(2.6, dur / 3) });
  }
  for (let t = 1; t < seconds - 1; t += S.pulseEvery) ev.push({ kind: 'pulse', t, dur: 1.1, midi: S.drone, vel: .13 });
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let t = 1.5; t < seconds - 2; t += S.bellEvery) { if (r() < .45) continue; ev.push({ kind: 'bell', t: t + (r() - .5) * .1, dur: 2.4, midi: S.bells[Math.floor(r() * S.bells.length)], vel: .05 + .04 * r(), pan: (r() - .5) * 1.4 }); }
  return ev.sort((a, b) => a.t - b.t);
}
