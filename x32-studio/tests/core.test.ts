import { describe, expect, it } from "vitest";
import { bandDb, eqDb } from "../src/dsp/biquad";
import { emptySources, initMix } from "../src/model/defaults";
import { dbFader, faderDb } from "../src/model/laws";
import { fxDefaults, FX_TYPES } from "../src/model/fx";
import { BUS, FXR, LR, MTX, SRC_SINE } from "../src/model/types";
import { encodeWav } from "../src/audio/wav";
import { load, one, run, sine, SR, tone } from "./harness";

describe("fader law", () => {
  it("matches the X32 marks and inverts", () => {
    expect(faderDb(0.75)).toBe(0); expect(faderDb(1)).toBe(10); expect(faderDb(0)).toBe(-Infinity);
    for (const d of [-80, -45, -20, -5, 3]) expect(faderDb(dbFader(d))).toBeCloseTo(d, 6);
  });
});

describe("channel path", () => {
  it("passes unity", () => expect(run(one(), tone()).L).toBeCloseTo(-12, 1));
  it("fader sets level", () => expect(run(one({ fader: dbFader(-20) }), tone()).L).toBeCloseTo(-32, 1));
  it("gain sets level and clips at full scale", () => {
    expect(run(one({ gain: 6 }), tone()).L).toBeCloseTo(-6, 1);
    expect(run(one({ gain: 40 }), tone()).L).toBeCloseTo(0, 1);
  });
  it("pan is constant power", () => {
    const c = run(one({ pan: 0 }), tone());
    expect(c.L).toBeCloseTo(-15, 1); expect(c.R).toBeCloseTo(-15, 1);
    expect(run(one({ pan: 100 }), tone()).L).toBeLessThan(-100);
  });
  it("mute, LR assign, DCA mute and mute group each silence it", () => {
    expect(run(one({ mute: true }), tone()).L).toBe(-Infinity);
    expect(run(one({ lr: false }), tone()).L).toBe(-Infinity);
    const d = one({ dca: 4 }); d.dcas[2].mute = true; expect(run(d, tone()).L).toBe(-Infinity);
    const g = one({ mg: 2 }); g.mgs[1] = true; expect(run(g, tone()).L).toBe(-Infinity);
  });
  it("DCA fader adds to the channel fader", () => {
    const d = one({ dca: 1 }); d.dcas[0].fader = dbFader(-10);
    expect(run(d, tone()).L).toBeCloseTo(-22, 1);
  });
  it("phase flip cancels an identical channel", () => {
    const m = one(); m.strips[1] = { ...m.strips[0], source: 1, phase: true };
    expect(run(m, tone()).L).toBeLessThan(-100);
  });
  it("condensers need phantom power", () => {
    const sources = emptySources(); sources[0] = { label: "", type: "condenser", pad: 30, loaded: true };
    expect(run(one({ gain: 30 }), { ...tone(), sources }).L).toBe(-Infinity);
    expect(run(one({ gain: 30, phantom: true }), { ...tone(), sources }).L).toBeCloseTo(-12, 1);
  });
});

describe("processing", () => {
  it("low cut removes rumble and leaves voice", () => {
    expect(run(one({ hpfOn: true, hpf: 100 }), tone(40)).L).toBeLessThan(-40);
    expect(run(one({ hpfOn: true, hpf: 100 }), tone(1000)).L).toBeCloseTo(-12, 1);
  });
  it("EQ audio matches the drawn curve for every band type", () => {
    for (const [type, f0, g] of [["peq", 1000, -9], ["lshv", 300, 6], ["hshv", 3000, -6], ["lcut", 200, 0], ["hcut", 5000, 0]] as const) for (const f of [100, 500, 1000, 6000]) {
      const m = one(); m.strips[0].eq[1] = { type, f: f0, g, q: 2 };
      expect(run(m, tone(f, -20)).L).toBeCloseTo(-20 + eqDb(m.strips[0].eq, f), 0);
    }
  });
  it("EQ off bypasses", () => {
    const m = one({ eqOn: false }); m.strips[0].eq[1] = { type: "peq", f: 1000, g: 12, q: 1 };
    expect(run(m, tone()).L).toBeCloseTo(-12, 1);
  });
  it("compressor follows threshold, ratio and make-up", () => {
    const m = one({ compOn: true, compThr: -20, compRatio: 4, compKnee: 0, compAtt: 1, compRel: 300 });
    const r = run(m, tone(1000, -8));
    expect(r.gr(0, 4)).toBeCloseTo(9, 0); expect(r.L).toBeCloseTo(-17, 0);
    m.strips[0] = { ...m.strips[0], compMakeup: 6 };
    expect(run(m, tone(1000, -8)).L).toBeCloseTo(-11, 0);
  });
  it("gate closes below threshold by its range and opens above it", () => {
    const m = one({ gateOn: true, gateThr: -30, gateRange: 20, gateHold: 10, gateRel: 20 });
    expect(run(m, tone(1000, -45)).L).toBeCloseTo(-65, 0);
    expect(run(m, tone(1000, -20)).L).toBeCloseTo(-20, 0);
  });
});

describe("player", () => {
  it("survives switching to an empty bank and back while playing", () => {
    const m = one(), c = load(m, tone()), b = () => new Float32Array(128), L = b();
    const go = (n: number) => { let p = 0; for (let k = 0; k < n; k++) { c.process(undefined, b(), b(), L, b(), b()); p = Math.max(p, ...L); } return p; };
    expect(go(50)).toBeGreaterThan(0.2);
    c.handle({ t: "bank", v: "user" }); go(20); expect(go(50)).toBe(0);
    c.handle({ t: "track", bank: "user", i: 0, v: sine(500, -12) });
    expect(go(50)).toBeGreaterThan(0.2);
    c.handle({ t: "bank", v: "demo" }); expect(go(50)).toBeGreaterThan(0.2);
  });
});

describe("buses", () => {
  it("pre-fader sends ignore the fader, post-fader sends follow it, mute stops both", () => {
    const m = one({ fader: dbFader(-20) });
    m.strips[0].sends[0] = dbFader(0); m.strips[0].sends[8] = dbFader(0);
    const r = run(m, tone());
    expect(r.level(BUS, 2)).toBeCloseTo(-12, 1); expect(r.level(BUS + 8, 2)).toBeCloseTo(-32, 1);
    m.strips[0].mute = true;
    expect(run(m, tone()).level(BUS, 2)).toBe(-Infinity);
  });
  it("subgroup tap reaches LR through the bus fader", () => {
    const m = one({ lr: false }); m.strips[0].taps[4] = "grp";
    Object.assign(m.strips[BUS + 4], { lr: true, pan: -100, fader: dbFader(-6) });
    expect(run(m, tone()).L).toBeCloseTo(-18, 1);
  });
  it("sends into a linked bus pair follow pan", () => {
    const m = one({ pan: -100 }); m.strips[0].sends[0] = m.strips[0].sends[1] = dbFader(0);
    m.strips[BUS].link = m.strips[BUS + 1].link = true;
    const r = run(m, tone());
    expect(r.level(BUS, 2)).toBeCloseTo(-9, 1); expect(r.level(BUS + 1, 2)).toBeLessThan(-100);
  });
  it("main LR feeds a matrix", () => {
    const m = one(); m.strips[LR].sends[2] = dbFader(0);
    expect(run(m, tone()).level(MTX + 2, 2)).toBeCloseTo(-18, 1); // left only, summed to mono
  });
  for (const type of FX_TYPES) it(`${type} returns signal to LR, stays bounded`, () => {
    const m = one({ lr: false }); m.strips[0].sends[12] = dbFader(0);
    m.fx[0] = { type, p: fxDefaults(type), source: 12 };
    const r = run(m, { ...tone(700, -12), secs: 4, settle: 1 });
    expect(r.L).toBeGreaterThan(-32); expect(r.L).toBeLessThan(0);
    m.strips[FXR].mute = m.strips[FXR + 1].mute = true;
    expect(run(m, tone()).L).toBe(-Infinity);
  });
  it("longer reverb decay leaves a longer tail", () => {
    const tail = (d: number) => {
      const m = one({ lr: false }); m.strips[0].sends[12] = dbFader(0); m.fx[0].p[1] = d;
      const x = new Float32Array(SR * 3); x.set(sine(700, -12, 0.2));
      return run(m, { tracks: [x], secs: 2.6, settle: 2.3 }).rms;
    };
    expect(tail(5) - tail(0.8)).toBeGreaterThan(25);
  });
});

describe("listening", () => {
  it("solo changes the monitors but not LR", () => {
    const m = one({ fader: dbFader(-20) }); m.strips[1] = { ...m.strips[1], source: 1, solo: true, fader: 0 };
    const r = run(m, tone());
    expect(r.L).toBeCloseTo(-32, 1); expect(r.outL).toBeCloseTo(-12, 1);
  });
  it("dim, mono and level act on the monitors only", () => {
    const r = run(one(), { ...tone(), mon: { dim: true, mono: true } });
    expect(r.outL).toBeCloseTo(-38, 0); expect(r.outR).toBeCloseTo(-38, 0); expect(r.L).toBeCloseTo(-12, 1);
  });
  it("oscillator and talkback reach their destinations", () => {
    expect(run(one({ source: SRC_SINE })).L).toBeCloseTo(-18, 1);
    const r = run(initMix(), { mic: new Float32Array(128).fill(0.1), mon: { talkA: true, talkLevel: dbFader(0) } });
    expect(r.level(BUS, 2)).toBeCloseTo(-20, 0); expect(r.L).toBe(-Infinity);
  });
});

it("band response helper is flat for neutral bands", () => expect(bandDb({ type: "peq", f: 1000, g: 0, q: 1 }, 1000)).toBe(0));
it("WAV header is valid", async () => {
  const b = await encodeWav([new Float32Array(8)], SR).arrayBuffer();
  expect(b.byteLength).toBe(60); expect(new TextDecoder().decode(b.slice(0, 4))).toBe("RIFF");
});
