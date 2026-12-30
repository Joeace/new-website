import { beforeAll, describe, expect, it } from "vitest";
import { demoMix, demoSources, V } from "../src/model/defaults";
import { DemoBand } from "../src/audio/demo";
import { run, SR } from "./harness";

describe("demo band", () => {
  let tracks: Float32Array[];
  beforeAll(async () => { tracks = await new DemoBand(SR).render(() => {}); }, 60000);
  it("demo mix is loud enough, unclipped, and every stem is audible", () => {
    const r = run(demoMix(), { tracks, sources: demoSources(), secs: 19, settle: 0.5 });
    console.log("demo LR", r.L.toFixed(1), r.R.toFixed(1), "rms", r.rms.toFixed(1), "post", DEMO(r));
    expect(Math.max(r.L, r.R)).toBeLessThan(-1); expect(Math.max(r.L, r.R)).toBeGreaterThan(-12);
    expect(r.gr(V.vox, 4)).toBeGreaterThan(2); expect(r.gr(V.vox, 4)).toBeLessThan(12);
    for (let i = 0; i < 16; i++) expect(r.level(i, 0)).toBeCloseTo(-8, 0);
  }, 60000);
  const DEMO = (r: ReturnType<typeof run>) => Object.entries(V).map(([k, i]) => `${k}:${r.level(i, 2).toFixed(0)}/${r.gr(i, 4).toFixed(0)}`).join(" ");
  it("runs well inside real time", () => {
    const t = performance.now();
    run(demoMix(), { tracks, sources: demoSources(), secs: 10 });
    const load = (performance.now() - t) / 100;
    console.log("core load %", load.toFixed(1));
    expect(load).toBeLessThan(60);
  }, 60000);
});

