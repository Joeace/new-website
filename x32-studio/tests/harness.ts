import { MixerCore } from "../src/dsp/core";
import { emptySources, initMix, initState } from "../src/model/defaults";
import { dbFader, gainToDb } from "../src/model/laws";
import { M_STRIDE, type Fault, type Mix, type Monitor, type Source } from "../src/model/types";

export const SR = 48000;
export const sine = (f: number, db: number, secs = 1) => Float32Array.from({ length: SR * secs }, (_, i) => Math.sin((2 * Math.PI * f * i) / SR) * 10 ** (db / 20));
interface Opts { tracks?: (Float32Array | null)[]; mon?: Partial<Monitor>; sources?: Source[]; faults?: Fault[]; secs?: number; settle?: number; mic?: Float32Array }

export function load(mix: Mix, o: Opts = {}) {
  const c = new MixerCore(SR);
  c.handle({ t: "strips", items: mix.strips.map((s, i) => [i, s]) });
  c.handle({ t: "dcas", v: mix.dcas }); c.handle({ t: "mgs", v: mix.mgs }); c.handle({ t: "fx", v: mix.fx });
  c.handle({ t: "monitor", v: { ...initState().monitor, ...o.mon } });
  c.handle({ t: "sources", v: o.sources ?? emptySources() });
  c.handle({ t: "faults", v: o.faults ?? [] });
  (o.tracks ?? []).forEach((v, i) => c.handle({ t: "track", bank: "demo", i, v }));
  c.handle({ t: "play", v: true });
  return c;
}
export function run(mix: Mix, o: Opts = {}) {
  const c = load(mix, o);
  const b = () => new Float32Array(128);
  const out = [b(), b()], main = [b(), b()], rta = b();
  const total = Math.floor(((o.secs ?? 0.6) * SR) / 128), settle = Math.floor(((o.settle ?? 0.3) * SR) / 128);
  const L: number[] = [], OL: number[] = [], OR: number[] = [], R: number[] = [];
  for (let k = 0; k < total; k++) {
    if (k === settle) c.readMeters();
    c.process(o.mic, out[0], out[1], main[0], main[1], rta);
    if (k >= settle) { L.push(...main[0]); R.push(...main[1]); OL.push(...out[0]); OR.push(...out[1]); }
  }
  const pk = (a: number[]) => gainToDb(a.reduce((m, v) => Math.max(m, Math.abs(v)), 0));
  const rms = (a: number[]) => gainToDb(Math.sqrt(a.reduce((m, v) => m + v * v, 0) / a.length));
  const m = c.readMeters();
  return { L: pk(L), R: pk(R), outL: pk(OL), outR: pk(OR), rms: rms(L), m, level: (i: number, f: number) => gainToDb(m[i * M_STRIDE + f]), gr: (i: number, f: number) => m[i * M_STRIDE + f] };
}
/** One channel at unity, panned hard left so LR reads the channel level directly. */
export function one(p: Partial<Mix["strips"][0]> = {}) {
  const m = initMix();
  Object.assign(m.strips[0], { fader: dbFader(0), pan: -100 }, p);
  return m;
}
export const tone = (f = 1000, db = -12) => ({ tracks: [sine(f, db)] });

