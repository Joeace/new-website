// Solves every lesson step, exercise and live-show cue on the running app, and confirms each is accepted.
import { open, done } from "./lib.mjs";
const { page, fail, ok } = await open();
page.setDefaultTimeout(9000);
const part = process.argv[2] ?? "lessons";
await page.evaluate(async () => {
  window.S = await import("/src/model/store.ts"); window.E = await import("/src/audio/engine.ts"); const L = await import("/src/model/laws.ts"); const T = await import("/src/training/session.ts"); window.T = T;
  window.X = await import("/src/training/exercises.ts"); window.LS = await import("/src/training/lessons.ts"); window.C = await import("/src/training/Coach.tsx"); window.D = await import("/src/model/defaults.ts");
  const S = window.S, V = window.D.V, d = L.dbFader;
  const e = S.editStrip, send = (i, b, db) => S.editSend(i, b - 1, d(db)), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const band = (i, b, p) => S.editBand(i, b, p), mon = (source) => S.patchMonitor({ source }), tap = (i, b, t) => e(i, { taps: S.getState().mix.strips[i].taps.map((x, k) => (k === b - 1 ? t : x)) });
  window.solve = {
    tour: [null, () => e(V.vox, { fader: 0.5 }), () => S.select(0), () => S.select(V.vox), async () => { S.patchUi({ inLayer: 1 }); await sleep(500); S.patchUi({ inLayer: 0 }); }, async () => { e(70, { fader: d(-20) }); await sleep(500); e(70, { fader: d(0) }); }],
    gain: [() => e(V.snare, { gain: 32 }), () => { S.select(V.bass); e(V.bass, { gain: 12 }); }, null],
    clean: [() => e(V.vox, { phantom: true }), () => e(V.vox, { hpfOn: true, hpf: 110 }), async () => { e(V.vox, { solo: true, hpf: 260 }); await sleep(500); e(V.vox, { hpf: 120 }); }, null],
    solo: [() => e(V.bass, { solo: true }), () => e(V.bass, { fader: 0 }), () => { S.clearSolo(); e(V.bass, { fader: d(-7) }); }, () => e(V.tamb, { mute: true })],
    eq: [() => e(V.keys, { solo: true }), () => { S.patchUi({ band: 1 }); band(V.keys, 1, { g: 10, q: 3 }); }, () => band(V.keys, 1, { f: 420 }), () => band(V.keys, 1, { g: -10 }), async () => { S.clearSolo(); e(V.keys, { eqOn: false }); await sleep(500); e(V.keys, { eqOn: true }); }],
    gate: [() => e(V.tom, { solo: true }), () => e(V.tom, { gateOn: true, gateThr: -30 }), () => e(V.tom, { gateHold: 120, gateRel: 300 }), () => e(V.tom, { gateRange: 25 })],
    comp: [() => e(V.vox, { solo: true }), () => e(V.vox, { compOn: true, compThr: -16 }), async () => { e(V.vox, { compRatio: 10 }); await sleep(500); e(V.vox, { compRatio: 3 }); }, () => e(V.vox, { compAtt: 10, compRel: 150 }), () => e(V.vox, { compMakeup: 4 })],
    monitors: [() => send(V.vox, 1, -3), () => mon(48), () => { S.select(48); S.patchUi({ sof: true }); send(V.keys, 1, -12); send(V.kick, 1, -20); }, () => S.patchUi({ sof: false }), () => e(V.vox, { fader: 0 })],
    fx: [() => send(V.vox, 13, -12), () => { S.editFxParam(0, 1, 1.5); S.editFxParam(0, 0, 40); }, () => send(V.snare, 13, -15), () => { S.patchUi({ inLayer: 2 }); e(40, { mute: true }); }],
    groups: [() => S.editDca(0, { fader: d(-12) }), () => e(0, { dca: 3 }), () => S.toggleMg(0), () => { S.toggleMg(0); S.saveScene("t"); }],
    subgroup: [() => tap(0, 9, "grp"), () => tap(1, 9, "grp"), () => { e(0, { lr: false }); e(1, { lr: false }); e(56, { lr: true }); }, () => e(56, { compOn: true, compRatio: 2, compAtt: 30, compThr: -22 })],
    matrix: [() => e(70, { sends: S.getState().mix.strips[70].sends.map((x, k) => (k === 1 ? 0.75 : x)) }), () => e(65, { mute: false, fader: d(0) }), () => mon(65), () => e(0, { mono: true, monoLevel: d(-3) })],
    ringout: [() => mon(48), () => { S.select(48); S.goPage("home", 4); }, () => band(48, 2, { f: 2500, g: -8, q: 6 }), null],
    gain4: () => [[V.kick, 28], [V.snare, 32], [V.bass, 12], [V.vox, 38]].forEach(([i, gain]) => e(i, { gain })),
    balance: () => window.D.demoMix().strips.slice(0, 15).forEach((s, i) => e(i, { fader: s.fader })),
    eqfix: () => { const f = S.getState().faults[0]; band(f.strip, 1, { type: "peq", f: f.f, g: -f.g, q: f.q }); },
    "gate-snare": () => e(V.snare, { gateOn: true, gateThr: -26, gateAtt: 1, gateHold: 60, gateRel: 160, gateRange: 25 }),
    "comp-vox": () => e(V.vox, { compOn: true, compThr: -18, compRatio: 3, compAtt: 8, compRel: 140, compMakeup: 4 }),
    "route-vox": () => { e(V.vox, { phantom: true, lr: true, source: 13, gain: 38 }); S.editDca(4, { mute: false, fader: d(0) }); if (S.getState().mix.mgs[1]) S.toggleMg(1); },
    "route-click": () => { e(V.click, { lr: false }); send(V.click, 4, -10); send(V.bass, 4, -8); },
    "route-delay": () => { S.editFx(2, { type: "delay", source: 14, p: [600, 30, 100, 60, 200, 5000] }); send(V.vox, 15, -15); tap(V.vox, 15, "post"); e(62, { lr: false }); e(44, { fader: d(-5), mute: false, lr: true }); },
    clubshow: [() => send(V.keys, 1, -8), () => S.editDca(2, { fader: d(-8) }), () => band(48, 1, { f: 1600, g: -7, q: 4 }), () => e(V.bass, { gain: 12 }), () => S.toggleMg(2), () => S.toggleMg(2)],
    keynote: [() => S.toggleMg(0), () => S.toggleMg(0), () => e(65, { fader: d(-10) }), () => e(V.pad, { mute: true }), () => e(70, { sends: S.getState().mix.strips[70].sends.map((x, k) => (k === 0 ? 0.75 : x)) }), () => band(48, 1, { f: 630, g: -8, q: 4 })],
  };
});
const start = async (k, id) => { await page.evaluate(([k, id]) => window.C.startById(k, id), [k, id]); await page.waitForTimeout(350); };
if (part.startsWith("lessons")) {
  const ids = (await page.evaluate(() => window.LS.LESSONS.map((l) => [l.id, l.steps.length, l.steps.map((s) => !!s.check), l.quiz.map((q) => q.answer)]))).filter((_, k) => k % 2 === (part.endsWith("1") ? 1 : 0));
  for (const [id, n, checks, answers] of ids) {
    await start("lesson", id);
    for (let k = 0; k < n; k++) {
      if (checks[k] && id !== "tour") if (await page.locator(".doing.done").count()) fail(`${id} step ${k + 1} passes before anything is done`);
      await page.evaluate(([id, k]) => window.solve[id][k]?.(), [id, k]);
      if (checks[k]) await page.waitForSelector(".doing.done", { timeout: 12000 }).catch(async () => fail(`${id} step ${k + 1} never accepted`));
      await page.locator(".coach-btns .btn").last().click(); await page.waitForTimeout(500);
    }
    for (const a of answers) { await page.locator(".answers button").nth(a).click(); await page.locator(".quiz > .btn").click(); }
    if (!(await page.locator("text=Lesson complete").count())) fail(`${id} did not finish`); else ok(`lesson ${id}`);
    await page.click(".coach header .btn");
  }
} else if (part === "exercises") {
  for (const id of await page.evaluate(() => window.X.EXERCISES.map((x) => x.id))) {
    await start("exercise", id); await page.waitForTimeout(400);
    await page.click(".coach-btns .primary"); const before = +(await page.textContent(".score-head b"));
    await page.evaluate((id) => (window.solve[id] ?? window.solve.eqfix)(), id);
    // Exercises judged on live peaks need the loud phrases to go by.
    let after = 0; for (let t = 0; t < (/balance|comp/.test(id) ? 9 : 1); t++) { await page.waitForTimeout(/balance|comp/.test(id) ? 1500 : 600); await page.click(".coach-btns .primary"); after = Math.max(after, +(await page.textContent(".score-head b"))); if (after >= 90) break; }
    if (after < 90 || before > 70) fail(`${id}: ${before} then ${after} ${await page.locator(".score li.no, .score li.part").allTextContents()}`); else ok(`exercise ${id}: ${before} untouched, ${after} solved`);
    await page.click(".coach header .btn");
  }
} else {
  await start("sim", part); await page.click("text=Doors open");
  const n = await page.evaluate((id) => window.X.SIMS.find((s) => s.id === id).cues.length, part);
  for (let k = 0; k < n; k++) {
    await page.waitForTimeout(900); if (!(await page.locator(".timer").count())) fail(`${part} cue ${k + 1} passed by itself`);
    await page.evaluate(([id, k]) => window.solve[id][k](), [part, k]);
    await page.waitForSelector(".doing.done").catch(() => fail(`${part} cue ${k + 1} not accepted`));
    if (k + 1 < n) await page.click("text=Next cue");
  }
  ok(`${part}: ${await page.textContent(".result h3")}`);
}
await done();
