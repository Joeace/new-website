// Checks audible results through the running app: meters, solo, files, recording, scenes, persistence.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path";
import { open, done } from "./lib.mjs";
const { page, fail, ok } = await open();
const mods = () => page.evaluate(async () => { window.S = await import("/src/model/store.ts"); window.E = await import("/src/audio/engine.ts"); });
await mods();
const lr = async (ms = 900) => { await page.evaluate(() => window.E.meters.forget()); await page.waitForTimeout(ms); return page.evaluate(() => window.E.meters.lrHeld()); };
await page.waitForTimeout(500);
const base = await lr(); if (!(base > -20 && base < 0)) fail(`no main level: ${base}`); else ok(`main LR ${base.toFixed(1)} dBFS`);
await page.click('[aria-label="Mute Main LR LR"]'); await page.waitForTimeout(300); const muted = await lr(); if (muted > -90) fail(`mute leaves ${muted}`); await page.click('[aria-label="Mute Main LR LR"]');
await page.click('[aria-label="Solo Ch 07 Bass DI"]'); if (!((await lr()) > -20)) fail("solo changed main LR"); await page.click('[aria-label="Clear solo"]'); ok("mute and solo");

// A stereo and a mono file.
const dir = mkdtempSync(join(tmpdir(), "x32-"));
const wav = (f) => { const sr = 44100, n = sr * 2, ch = f.length, b = Buffer.alloc(44 + n * ch * 2); b.write("RIFF"); b.writeUInt32LE(36 + n * ch * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(ch, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * ch * 2, 28); b.writeUInt16LE(ch * 2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * ch * 2, 40); for (let i = 0; i < n; i++) f.forEach((hz, c) => b.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * hz * i) / sr)), 44 + (i * ch + c) * 2)); return b; };
writeFileSync(join(dir, "stereo_synth.wav"), wav([440, 660])); writeFileSync(join(dir, "mono-vox.wav"), wav([330])); writeFileSync(join(dir, "broken.mp3"), "not audio");
await page.setInputFiles(".transport input[type=file]", ["stereo_synth.wav", "mono-vox.wav", "broken.mp3"].map((f) => join(dir, f)));
await page.waitForFunction(() => /Loaded 2/.test(document.querySelector(".readout").textContent), null, { timeout: 8000 }).catch(() => fail("files did not load"));
const st = await page.evaluate(() => { const s = window.S.getState(); return { demo: s.demo, names: s.mix.strips.slice(0, 4).map((x) => x.name + "/" + x.pan + "/" + x.link) }; });
if (st.demo || !st.names[0].endsWith("/-100/true") || !st.names[1].endsWith("/100/true") || !st.names[2].startsWith("mono vox/0")) fail("bad import: " + st.names); else ok("import: " + st.names.join(", "));
if (!((await lr()) > -30)) fail("imported files are silent"); else ok("imported files play");
await page.evaluate(() => window.S.editStrip(2, { fader: 0.31 }));

// Training borrows the desk and returns the user's session untouched.
await page.click("text=Training"); await page.click("text=Name that frequency"); await page.click("text=Start 8 rounds"); await page.waitForTimeout(700);
if (!((await lr()) > -30)) fail("ear training is silent"); await page.click(".bands button >> nth=0"); await page.click(".coach >> text=Next"); await page.click(".coach >> text=Exit");
const back = await page.evaluate(() => { const s = window.S.getState(); return [s.demo, s.mix.strips[2].fader, s.mix.strips[2].name, s.faults.length].join(); });
if (back !== "false,0.31,mono vox,0") fail("session not restored: " + back); else ok("training returns the user's own tracks and mix");
if (!((await lr()) > -30)) fail("user tracks silent after training");

// Recording.
await page.click('[aria-label="Record main mix"] >> nth=0'); await page.waitForTimeout(1500);
const [dl] = await Promise.all([page.waitForEvent("download"), page.click('.transport [aria-label="Record main mix"]')]);
const rec = readFileSync(await dl.path()); let pk = 0; for (let i = 44; i + 1 < rec.length; i += 2) pk = Math.max(pk, Math.abs(rec.readInt16LE(i)));
const secs = rec.readUInt32LE(40) / rec.readUInt32LE(28); if (pk < 500 || secs < 1.2 || secs > 3) fail(`recording peak ${pk}, ${secs}s`); else ok(`recorded ${secs.toFixed(1)} s, peak ${(20 * Math.log10(pk / 32768)).toFixed(1)} dBFS`);

// Scenes survive a reload.
await page.evaluate(() => { window.S.setBank(true); window.S.editStrip(0, { fader: 0.2 }); window.S.saveScene("My scene"); }); await page.waitForTimeout(900);
await page.reload(); await mods();
const p = await page.evaluate(() => { const s = window.S.getState(); return [s.scenes.at(-1).name, s.mix.strips[0].fader].join(); }); if (p !== "My scene,0.2") fail("not persisted: " + p); else ok("scene and mix persist");
await page.evaluate(() => { window.S.recallScene(0); }); await page.click('[aria-label="Undo recall"]'); if ((await page.evaluate(() => window.S.getState().mix.strips[0].fader)) !== 0.2) fail("undo"); else ok("recall and undo");
await done();
