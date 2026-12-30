// Operates every knob, fader and key on every layer, and reports any that change nothing.
import { open, done } from "./lib.mjs";
const { page, fail, ok } = await open();
await page.evaluate(async () => { window.S = await import("/src/model/store.ts"); window.E = await import("/src/audio/engine.ts"); });
const snap = () => page.evaluate(() => { const s = window.S.getState(); return JSON.stringify({ ...s, ui: { ...s.ui, message: "" }, transport: { ...s.transport, busy: "" }, undoMix: !!s.undoMix }); });
let n = 0;
const part = process.argv[2] ?? "surface";
/** Nudges every enabled slider in place and returns the ones whose value never changed. */
async function sweep(where, scope) {
  const r = await page.evaluate(async (scope) => {
    const wait = () => new Promise((r) => setTimeout(r)), bad = []; let n = 0;
    const count = document.querySelectorAll(`${scope} [role=slider]`).length;
    for (let k = 0; k < count; k++) {
      const el = () => document.querySelectorAll(`${scope} [role=slider]`)[k], key = (key) => el().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
      if (!el() || el().ariaDisabled === "true") continue;
      const name = el().ariaLabel, a = el().getAttribute("aria-valuetext"); let b = a;
      for (const d of ["ArrowUp", "ArrowDown"]) if (b === a) { key(d); await wait(); b = el().getAttribute("aria-valuetext"); }
      n++; if (a === b) bad.push(`"${name}" did not move from ${a}`);
    }
    return { n, bad };
  }, scope);
  n += r.n; r.bad.forEach((m) => fail(`${where}: ${m}`));
}
async function keys(where, scope, prep) {
  const names = await page.locator(`${scope} .cap:not(:disabled)`).evaluateAll((e) => e.map((x) => x.getAttribute("aria-label")));
  for (const name of new Set(names)) {
    if (prep) await prep();
    const k = page.locator(`${scope} .cap[aria-label="${name}"]`).first();
    if (!(await k.count()) || (await k.isDisabled())) continue;
    const a = await snap(), pressed = await k.getAttribute("aria-pressed");
    await k.evaluate((e) => e.click());
    if (/^Tap/.test(name)) { await page.waitForTimeout(400); await k.evaluate((e) => e.click()); }
    if (/^Talk/.test(name)) await page.waitForTimeout(600);
    n++;
    // A radio-style key that is already lit has nothing to do.
    if (a === (await snap()) && pressed !== "true" && name !== "Copy ch") fail(`${where}: key "${name}" changed nothing`);
  }
}
// Off-default state so that Clear solo, Undo, Go and Paste have something to do.
const prep = () => page.evaluate(() => { const { S } = window; S.recallScene(0); S.goPage("home"); S.patchUi({ selected: 0, assignSet: 0, sendBank: 0, band: 1, message: "" }); S.editStrip(3, { solo: true }); S.setState((s) => ({ ...s, sceneCursor: 1, clipboard: s.mix.strips[5] })); });
if (part === "surface") {
await sweep("top", ".top"); await sweep("side", ".side"); await sweep("main", ".p-lr");
await keys("top", ".top", prep); await keys("side", ".side", prep); await keys("main", ".p-lr", prep); await keys("layers", ".layers", prep);
for (const l of [0, 1, 2, 3]) { await page.evaluate((l) => window.S.patchUi({ inLayer: l, grpLayer: l, sof: false }), l); await sweep(`layer ${l}`, ".p-inputs"); await sweep(`group ${l}`, ".p-groups"); await keys(`layer ${l}`, ".p-inputs"); await keys(`group ${l}`, ".p-groups"); }
// Mouse: drag, wheel, double-click.
await page.evaluate(() => { window.S.recallScene(0); window.S.patchUi({ inLayer: 0, selected: 12 }); });
const f = page.locator('.p-inputs [aria-label*="Lead Vox fader"]'), box = await f.locator(".cap-fader").boundingBox();
const y = box.y + box.height / 2; await page.mouse.move(box.x + 8, y); await page.mouse.down(); await page.mouse.move(box.x + 8, y + 60, { steps: 6 }); 
const moved = await f.locator(".cap-fader").boundingBox(); await page.mouse.up();
if (Math.abs(moved.y - box.y - 60) > 2) fail(`fader cap does not track the mouse: ${moved.y - box.y}`);
await f.dblclick(); if ((await f.getAttribute("aria-valuetext")) !== "0.0 dB") fail("double-click does not reset fader");
const g = page.locator('.p-preamp [aria-label*="gain"]'), g0 = await g.getAttribute("aria-valuetext"); await g.hover(); await page.mouse.wheel(0, -100); await page.waitForTimeout(60);
if (g0 === (await g.getAttribute("aria-valuetext"))) fail("wheel does nothing on gain");
ok("drag, wheel and double-click");
} else {
// Every encoder on every screen, tab and layer, for an input, a bus and a main.
for (const sel of [0, 48, 70]) for (const [pg, tabs] of await page.evaluate(async () => Object.entries((await import("/src/lcd/encoders.ts")).TABS).map(([k, v]) => [k, v.length]))) for (let t = 0; t < tabs; t++) for (let l = 0; l < 3; l++) {
  await page.evaluate(([sel, page, tab, layer]) => window.S.patchUi({ selected: sel, page, tab, layer }), [sel, pg, t, l]);
  await page.waitForTimeout(5); await sweep(`${pg}/${t}/${l} strip ${sel}`, ".lcd-encs");
}
}
ok(`${n} control operations`);
await done();
