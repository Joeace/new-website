import { describe, expect, it } from "vitest";
import { demoMix, demoSources, V } from "../src/model/defaults";
import { loopDb } from "../src/model/logic";
import { BUS, type Fault } from "../src/model/types";
import { run, SR } from "./harness";

const tracks = [] as Float32Array[];
tracks[V.vox] = Float32Array.from({ length: SR }, () => (Math.random() - 0.5) * 0.2);
describe("feedback simulation", () => {
  for (const f of [400, 1250, 2500]) it(`feedback at ${f} Hz builds with positive loop gain and dies when cut`, () => {
      const m = demoMix(), sources = demoSources();
      const fault: Fault = { strip: V.vox, kind: "feedback", f, q: 4, from: BUS, g: 0 };
      fault.g = 4 - loopDb({ mix: m, sources }, V.vox, BUS, f);
      const quiet = tracks.map((t) => t.map((v) => v * 0.02));
      const ring = run(m, { tracks: quiet, sources, faults: [fault], secs: 3, settle: 2.5 }).level(BUS, 2);
      const cut = structuredClone(m); cut.strips[BUS].eq[1] = { type: "peq", f, g: -9, q: 3 };
      const fixed = run(cut, { tracks: quiet, sources, faults: [fault], secs: 3, settle: 2.5 }).level(BUS, 2);
      console.log("feedback", f, ring.toFixed(1), fixed.toFixed(1));
      expect(ring - fixed).toBeGreaterThan(12);
  }, 60000);
});
