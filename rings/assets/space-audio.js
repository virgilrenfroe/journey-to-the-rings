// The space world's music: original, synthesised here with plain Web Audio (oscillators, a noise buffer, filters,
// envelopes, a feedback echo and a home-made reverb). No samples, no audio files, no library.
// Slow and spacious: four sustained chords that crossfade every 6 s over a low drone, a soft low pulse like a far-off
// heartbeat, sparse bell pings in D major pentatonic that echo away, and a faint wind of filtered noise.
// The caller supplies an audio context and an output node; the whole piece is scheduled on the audio clock.
import { SPACE_SCORE, spaceEvents } from './space-audio-core.js';

export function createSpaceSynth() {
  let timer, ac = null, live = new Set(), on = false, trim = null;
  const track = n => { live.add(n); n.onended = () => live.delete(n); return n; };
  return {
    score: SPACE_SCORE,
    /** Schedule the whole piece into `dest`, starting now; it is `seconds` long unless loop is enabled. */
    start(context, dest, { loop = false, seconds = SPACE_SCORE.seconds, at } = {}) {
      this.stop(); ac = context; on = true;
      const t0 = at ?? ac.currentTime + .05, T = seconds, ev = spaceEvents(T);
      const g = v => { const x = ac.createGain(); x.gain.value = v; return x; };
      const filt = (type, f, q = .7) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
      const osc = (type, hz, a, b, to, detune = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = hz; o.detune.value = detune; o.connect(to); o.start(a); if(Number.isFinite(b)) o.stop(b); return track(o); };
      // master: fade in 2 s, out over the last 2.5 s
      trim = g(0); trim.connect(dest);
      trim.gain.setValueAtTime(0, t0); trim.gain.linearRampToValueAtTime(1.5, t0 + 2); if(!loop){trim.gain.setValueAtTime(1.5, t0 + T - 2.5); trim.gain.linearRampToValueAtTime(0, t0 + T); }
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 2.5; comp.connect(trim);
      // a home-made hall: exponentially decaying stereo noise
      const verb = ac.createConvolver(), len = Math.round(ac.sampleRate * 4.5), ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) { let s = 3 + ch * 101; const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647 * 2 - 1) * Math.pow(1 - i / len, 3.2); } }
      verb.buffer = ir; const wet = g(.6), dry = g(.55); verb.connect(wet); wet.connect(comp); dry.connect(comp);
      const bus = g(1); bus.connect(dry); bus.connect(verb);
      // an echo for the bells
      const echo = ac.createDelay(2), fb = g(.42), echoOut = g(.5); echo.delayTime.value = .5; echo.connect(fb); fb.connect(echo); echo.connect(echoOut); echoOut.connect(bus);
      const hz = m => 440 * Math.pow(2, (m - 69) / 12);
      function schedule(start) {
      for (const note of ev) {
        if(start !== t0 && note.kind === 'drone') continue;
        // Restore the last chord's natural overlap across the bar line.
        const e = loop && note.kind === 'pad' ? {...note, dur: SPACE_SCORE.chordSeconds + SPACE_SCORE.overlap, attack:2.2, release:2.6} : note;
        const a = start + e.t, b = a + e.dur;
        if (e.kind === 'pad') {
          const v = g(0), lp = filt('lowpass', 700, .5); lp.connect(v); v.connect(bus);
          lp.frequency.setValueAtTime(600, a); lp.frequency.linearRampToValueAtTime(1500, a + e.dur * .5); lp.frequency.linearRampToValueAtTime(700, b);
          v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(e.vel, a + e.attack); v.gain.setValueAtTime(e.vel, b - e.release); v.gain.linearRampToValueAtTime(0, b);
          osc('triangle', hz(e.midi), a, b + .05, lp, -6); osc('sine', hz(e.midi), a, b + .05, lp, 7);
        } else if (e.kind === 'drone') {
          const v = g(0), lfo = ac.createOscillator(), depth = g(e.vel * .3); lfo.frequency.value = .11; lfo.connect(depth); depth.connect(v.gain); lfo.start(a); if(!loop) lfo.stop(b); track(lfo);
          v.connect(bus); v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(e.vel, a + 3); if(!loop){v.gain.setValueAtTime(e.vel, b - 3); v.gain.linearRampToValueAtTime(0, b);}
          osc('sine', hz(e.midi), a, loop ? Infinity : b + .05, v); osc('sine', hz(e.midi + 12), a, loop ? Infinity : b + .05, v, 3);
        } else if (e.kind === 'pulse') {
          const v = g(0), lp = filt('lowpass', 220); lp.connect(v); v.connect(bus);
          v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(e.vel, a + .03); v.gain.exponentialRampToValueAtTime(.0001, a + e.dur);
          const o = osc('sine', hz(e.midi) * 1.5, a, a + e.dur + .05, lp); o.frequency.setValueAtTime(hz(e.midi) * 1.5, a); o.frequency.exponentialRampToValueAtTime(hz(e.midi), a + .12);
        } else if (e.kind === 'bell') {
          const v = g(0), pan = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pan) { pan.pan.value = e.pan; v.connect(pan); pan.connect(bus); pan.connect(echo); } else { v.connect(bus); v.connect(echo); }
          v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(e.vel, a + .012); v.gain.exponentialRampToValueAtTime(.0001, a + e.dur);
          osc('sine', hz(e.midi), a, a + e.dur + .05, v); const p2 = g(.28); p2.connect(v); osc('sine', hz(e.midi) * 2.76, a, a + e.dur * .5, p2);
        } else if (e.kind === 'wind') {
          const n = ac.createBufferSource(), nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), c = nb.getChannelData(0);
          for (let i = 0, s = 17; i < c.length; i++) { s = (s * 48271) % 2147483647; c[i] = s / 2147483647 * 2 - 1; }
          n.buffer = nb; n.loop = true; const bp = filt('bandpass', 500, 2.5), v = g(0); n.connect(bp); bp.connect(v); v.connect(bus);
          bp.frequency.setValueAtTime(380, a); bp.frequency.linearRampToValueAtTime(1600, a + e.dur * .5); bp.frequency.linearRampToValueAtTime(420, b);
          v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(e.vel, a + 4); v.gain.linearRampToValueAtTime(0, b);
          n.start(a); n.stop(b + .05); track(n);
        }
      }
      }
      schedule(t0);
      if(loop){
        let next = t0 + T;
        timer = setInterval(() => {
          while(next < ac.currentTime + T) { schedule(next); next += T; }
        }, 1000);
      }
      return t0;
    },
    stop() { clearInterval(timer); on = false; for (const n of live) { try { n.stop(); } catch { } } live.clear(); try { trim?.disconnect(); } catch { } trim = null; ac = null; },
    get running() { return on && !!ac; },
  };
}
