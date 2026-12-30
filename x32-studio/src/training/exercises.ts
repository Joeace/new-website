import { demoMix, lineCheckMix, V } from "../model/defaults";
import { bandDb, eqDb } from "../dsp/biquad";
import { dbFader, faderDb } from "../model/laws";
import { loopDb, muteReason, preampDb } from "../model/logic";
import { BUS, FXR, LR, type Fault, type Mix, type State } from "../model/types";
import { only } from "./lessons";
import type { Ctx, Exercise, Goal, Sim } from "./types";

const st = (c: Ctx, i: number) => c.s.mix.strips[i];
const edit = (m: Mix, i: number, p: Partial<Mix["strips"][0]>) => { Object.assign(m.strips[i], p); return m; };
/** 1 inside the range, falling to 0 over `soft` either side. */
export const within = (v: number, lo: number, hi: number, soft: number) => (!Number.isFinite(v) ? 0 : v < lo ? Math.max(0, 1 - (lo - v) / soft) : v > hi ? Math.max(0, 1 - (v - hi) / soft) : 1);
const yes = (b: boolean) => (b ? 1 : 0);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const heard = (c: Ctx, i: number) => !muteReason(c.s.mix, st(c, i)) && st(c, i).lr && faderDb(st(c, i).fader) > -30 && preampDb(st(c, i), c.s.sources) > -20;
/** How well the console's EQ undoes the injected resonance, measured across the band around it. */
export function correction(c: Ctx, strip: number): number {
  const f = c.s.faults.find((x) => x.strip === strip);
  if (!f) return 0;
  const s = st(c, strip), pts = Array.from({ length: 41 }, (_, k) => f.f * Math.pow(2, (k - 20) / 14));
  const bump = (x: number) => bandDb({ type: "peq", f: f.f, g: f.g, q: f.q }, x);
  let before = 0, after = 0;
  for (const x of pts) { before += bump(x) ** 2; after += (bump(x) + (s.eqOn ? eqDb(s.eq, x) : 0)) ** 2; }
  return Math.max(0, Math.min(1, 1.15 * (1 - Math.sqrt(after / before)) / 0.75));
}
/** Penalises EQ moves that have nothing to do with the problem. */
const tidy = (strip: number): Goal => ({
  label: "Left the rest of the sound alone", tip: "Undo EQ moves that are not aimed at the problem.",
  score: (c) => { const f = c.s.faults.find((x) => x.strip === strip); if (!f || !st(c, strip).eqOn) return 0; const far = [60, 120, 250, 500, 1000, 2000, 4000, 8000, 14000].filter((x) => Math.abs(Math.log2(x / f.f)) > 1.6); const base = c.start.mix.strips[strip].eq; const worst = Math.max(...far.map((x) => Math.abs(eqDb(st(c, strip).eq, x) - eqDb(base, x)))); return correction(c, strip) < 0.2 ? 0 : within(worst, 0, 2.5, 5); },
});
const eqTask = (id: string, level: Exercise["level"], title: string, strip: number, name: string, freqs: number[], g: number, q: number, brief: string): Exercise => ({
  id, kind: "EQ", level, title, brief, see: "eq",
  setup: () => { const mix = demoMix(); mix.strips[strip].eq.forEach((b) => { b.g = 0; }); only(mix, strip, V.kick, V.bass, V.vox, V.keys, V.gtl, V.gtr); mix.strips[strip].fader = Math.max(mix.strips[strip].fader, dbFader(-6)); return { mix, select: strip, faults: [{ strip, kind: "resonance", f: pick(freqs), g, q }] }; },
  goals: [
    { label: "Removed the resonance", score: (c) => correction(c, strip), tip: "Match all three: the centre frequency, the depth and the width of the cut." },
    { label: "Cut rather than boosted", score: (c) => yes(st(c, strip).eq.every((b) => b.g <= 1) && st(c, strip).eq.some((b) => b.g < -2)), tip: "After sweeping with a boost, turn the gain below zero." },
    tidy(strip),
  ],
  hints: [`Solo the ${name}. Boost one PEQ band by 10 dB with Q near 3 and sweep.`, "Open the EQ page: the spectrum behind the curve shows a hump.", `The extra energy is about ${g} dB. A cut of similar size and Q flattens it.`],
  answer: "One PEQ band at the resonance, cutting about as much as it sticks out, with a similar Q.",
});

export const EXERCISES: Exercise[] = [
  {
    id: "gain4", kind: "Mix", level: "Beginner", title: "Line check: gain four channels", see: "preamp",
    brief: "Kick, Snare, Bass DI and Lead Vox have random gain. Set each so its loudest peaks land between -15 and -5 dBFS on the LEVEL meter. Listen to at least one full loop, because the vocal has a loud phrase late in the song.",
    setup: () => { const mix = lineCheckMix(); for (const i of [V.kick, V.snare, V.bass, V.vox]) edit(mix, i, { gain: Math.max(-12, Math.min(60, mix.strips[i].gain + pick([-26, -20, 14, 18]))), fader: dbFader(-10) }); return { mix, select: V.kick }; },
    goals: [[V.kick, "Kick"], [V.snare, "Snare"], [V.bass, "Bass DI"], [V.vox, "Lead Vox"]].map(([i, n]): Goal => ({
      // Stems peak at -8 dBFS at line level, so the whole loop is judged, not just the last few seconds.
      label: `${n} peaks in range`, tip: `Select ${n} and move GAIN until the loudest hits read between -15 and -5.`, score: (c) => within(-8 + preampDb(st(c, i as number), c.s.sources), -15, -5, 5),
    })),
    hints: ["Work left to right: SELECT, watch LEVEL, turn GAIN.", "If the red lamp lights, gain is too high whatever the fader says."],
    answer: "Kick near +28 dB, Snare +32, Bass DI +12 and Lead Vox +38 all peak around -8 dBFS.",
  },
  {
    id: "balance", kind: "Mix", level: "Beginner", title: "Build a balance from faders alone", see: "inputs",
    brief: "The band is gain-staged with every fader down. Using faders and pan only, build a mix where the vocal leads, the kick, snare and bass carry the song, and nothing clips. Leave the click out of it.",
    setup: () => ({ mix: lineCheckMix(), select: V.kick }),
    goals: [
      { label: "Lead vocal leads the band", tip: "The vocal should peak above the guitars, keys and backing vocals.", score: (c) => { const v = level(c, V.vox); const o = Math.max(...[V.gtl, V.gtr, V.keys, V.pad, V.bv1, V.bv2].map((i) => level(c, i))); return within(v - o, 3, 16, 5); } },
      { label: "Kick and bass sit together", tip: "Bring kick and bass within a few dB of each other.", score: (c) => within(level(c, V.kick) - level(c, V.bass), -3, 7, 6) },
      { label: "Rhythm section supports the vocal", tip: "Kick and snare should be near the vocal's level, not far under or over it.", score: (c) => Math.min(within(level(c, V.kick) - level(c, V.vox), -8, 4, 6), within(level(c, V.snare) - level(c, V.vox), -10, 3, 6)) },
      { label: "Everyone is in the mix", tip: "Keys, guitars, pad, hat, overheads and backing vocals should all be up.", score: (c) => { const all = [V.hat, V.ohl, V.gtl, V.gtr, V.keys, V.pad, V.bv1, V.bv2, V.tom]; return all.filter((i) => level(c, i) > -45).length / all.length; } },
      { label: "Healthy, unclipped main level", tip: "Aim for LR peaks between -12 and -3 dBFS.", score: (c) => within(c.m.lrHeld(), -13, -2, 6) },
      { label: "Click stays out of LR", tip: "The click is for the band only.", score: (c) => yes(!st(c, V.click).lr || level(c, V.click) < -60) },
    ],
    hints: ["Start with kick near -4, then bass to match it.", "Bring the vocal up until every word is clear, then fit the rest under it.", "Overheads and hat need far less than you think."],
    answer: "One good answer: Kick -4, Snare -7, Bass -7, Vox -3, guitars -13, keys -14, backing vocals -14, hat and pad -20, overheads -16.",
  },
  eqTask("eq-keys", "Beginner", "The honky keyboard", V.keys, "Keys", [500, 700, 900], 14, 2.5, "The keys have a loud honk somewhere in the mids. It is in a different place each time. Find it and cut it."),
  eqTask("eq-snare", "Intermediate", "The ringing snare", V.snare, "Snare", [420, 640, 860, 1100], 13, 6, "The snare has a narrow ring after each hit. Find it with a narrow band and remove only that."),
  eqTask("eq-vox", "Advanced", "Harsh vocal, hidden spot", V.vox, "Lead Vox", [1600, 2300, 3100, 4000], 10, 3, "The singer cuts through, but painfully. The problem is smaller than before and sits where intelligibility lives, so cut only what you must."),
  {
    id: "gate-snare", kind: "Dynamics", level: "Intermediate", title: "Gate the snare, keep the snare", see: "gate",
    brief: "Hi-hat and kick leak into the snare microphone. Set a gate that closes between hits, lets every backbeat through, and leaves the drum sounding natural.",
    setup: () => { const mix = demoMix(); edit(mix, V.snare, { gateOn: false, gateThr: -80, gateAtt: 40, gateHold: 1, gateRel: 10, gateRange: 60, compOn: false }); only(mix, V.snare, V.kick, V.bass); return { mix, select: V.snare }; },
    goals: [
      { label: "Gate closes on the bleed", tip: "Bleed sits around -30 dBFS and below. The threshold has to be above it.", score: (c) => (st(c, V.snare).gateOn ? within(st(c, V.snare).gateThr, -33, 0, 8) : 0) },
      { label: "Every backbeat opens it", tip: "Lower the threshold. The softest backbeats must still pass.", score: (c) => (st(c, V.snare).gateOn ? within(st(c, V.snare).gateThr, -80, -15, 6) : 0) },
      { label: "Attack keeps the crack", tip: "Attack of 0 to 3 ms, or the front of the hit is lost.", score: (c) => within(st(c, V.snare).gateAtt, 0, 3, 15) },
      { label: "Natural tail", tip: "Hold 30 to 150 ms, then release 80 to 400 ms.", score: (c) => 0.5 * within(st(c, V.snare).gateHold, 30, 160, 60) + 0.5 * within(st(c, V.snare).gateRel, 80, 400, 100) },
      { label: "Sensible range", tip: "12 to 40 dB is enough. Total silence draws attention to the gate.", score: (c) => within(st(c, V.snare).gateRange, 12, 40, 15) },
    ],
    hints: ["Solo the snare and raise the threshold until the hats vanish between hits.", "VIEW under GATE puts attack, hold, release and range on the encoders."],
    answer: "Threshold about -26 dB, attack 1 ms, hold 60 ms, release 160 ms, range 25 dB.",
  },
  {
    id: "comp-vox", kind: "Dynamics", level: "Intermediate", title: "Tame the lead vocal", see: "dyn",
    brief: "Make the quiet words as easy to hear as the loud ones, without the vocal sounding squashed. The meter is judged on real gain reduction, so let the loud phrases play before you submit.",
    setup: () => { const mix = demoMix(); edit(mix, V.vox, { compOn: false, compThr: 0, compRatio: 20, compAtt: 0, compRel: 2000, compMakeup: 0 }); return { mix, select: V.vox }; },
    goals: [
      { label: "3 to 9 dB of reduction on loud words", tip: "Move the threshold while watching GR.", score: (c) => (st(c, V.vox).compOn ? within(c.m.held(V.vox, "comp"), 3, 9, 4) : 0) },
      { label: "Ratio suits a voice", tip: "2:1 to 5:1. Higher is limiting.", score: (c) => within(Math.log2(st(c, V.vox).compRatio), 1, 2.33, 1.2) },
      { label: "Attack keeps consonants", tip: "Try 3 to 25 ms.", score: (c) => within(st(c, V.vox).compAtt, 3, 25, 15) },
      { label: "Release breathes with the phrase", tip: "Try 60 to 300 ms.", score: (c) => within(st(c, V.vox).compRel, 60, 300, 250) },
      { label: "Make-up roughly matches reduction", tip: "Add back around half to all of the peak reduction.", score: (c) => { const g = c.m.held(V.vox, "comp"); return st(c, V.vox).compOn && g > 1 ? within(st(c, V.vox).compMakeup, g * 0.35, g * 1.1, 4) : 0; } },
    ],
    hints: ["Fix ratio and release first: they start at extreme values.", "Bring the threshold down until loud words show about 6 dB."],
    answer: "Threshold about -18 dB, 3:1, attack 8 ms, release 140 ms, make-up 4 dB.",
  },
  {
    id: "route-vox", kind: "Routing", level: "Beginner", title: "No vocal!", see: "inputs",
    brief: "The singer is singing and the crowd hears nothing. There is one fault, chosen at random. Follow the signal from left to right: source, 48 V, gain, mutes, fader, DCA, LR.",
    setup: () => {
      const mix = demoMix();
      const f = pick<(m: Mix) => void>([
        (m) => edit(m, V.vox, { phantom: false }), (m) => edit(m, V.vox, { lr: false }), (m) => edit(m, V.vox, { source: 20 }),
        (m) => { m.dcas[4].mute = true; }, (m) => { m.dcas[4].fader = 0; }, (m) => { m.mgs[1] = true; }, (m) => edit(m, V.vox, { gain: -12 }),
      ]);
      f(mix); return { mix, select: V.kick };
    },
    goals: [
      { label: "The vocal reaches LR", tip: "Check in signal order, and stop at the first place the level disappears.", score: (c) => { const s = st(c, V.vox); const dca = faderDb(c.s.mix.dcas[4].fader); return yes(heard(c, V.vox) && dca > -30 && s.source === V.vox + 1); } },
      { label: "Nothing else was broken on the way", tip: "Everyone else should still be in the mix.", score: (c) => { const o = [V.kick, V.snare, V.bass, V.gtl, V.keys]; return o.filter((i) => heard(c, i)).length / o.length; } },
    ],
    hints: ["Select channel 13. Does the LEVEL meter by GAIN move?", "If level is there, look at MUTE. A blinking key means a group or DCA is doing it.", "If it is unmuted with the fader up, look at MAIN LR and DCA 5."],
    answer: "Source is 13, 48 V on, gain near +38, no mute from the strip, DCA 5 or group 2, DCA 5 near 0, MAIN LR lit.",
  },
  {
    id: "route-click", kind: "Routing", level: "Intermediate", title: "The click is in the PA", see: "inputs",
    brief: "The audience can hear the drummer's click track. Get it out of the main mix, but keep it in the drummer's fill on bus 4, loud enough to play to, and give the drummer more bass.",
    setup: () => { const mix = demoMix(); edit(mix, V.click, { lr: true, fader: dbFader(-8) }); mix.strips[V.click].sends[3] = 0; mix.strips[V.bass].sends[3] = dbFader(-30); return { mix, select: V.kick, grpLayer: 1 }; },
    goals: [
      { label: "Click is out of LR", tip: "Select the click and turn MAIN LR off.", score: (c) => yes(!st(c, V.click).lr) },
      { label: "Click reaches the drum fill", tip: "Raise the click's send 4 to between -20 and 0 dB, and do not mute the channel.", score: (c) => (muteReason(c.s.mix, st(c, V.click)) ? 0 : within(faderDb(st(c, V.click).sends[3]), -20, 0, 10)) },
      { label: "More bass in the fill", tip: "Raise Bass DI send 4 above -15 dB.", score: (c) => within(faderDb(st(c, V.bass).sends[3]), -15, 5, 10) },
      { label: "Fill send is pre-fader", tip: "If the send is post-fader, pulling the click fader would silence the drummer.", score: (c) => yes(["pre", "in"].includes(st(c, V.click).taps[3])) },
    ],
    hints: ["Muting the click also silences the drummer.", "MAIN LR decides who hears it. The send decides who else does."],
    answer: "Click: MAIN LR off, send 4 around -10 pre-fader. Bass DI: send 4 around -8.",
  },
  {
    id: "route-delay", kind: "Routing", level: "Advanced", title: "Patch a vocal delay from scratch", see: "sends",
    brief: "Build a delay on FX 3 for the lead vocal: fed by bus 15 after the fader, timed to a quarter note at 100 BPM (600 ms), returning to LR through the FX 3 return, and not leaking bus 15 straight into LR.",
    setup: () => { const mix = demoMix(); mix.fx[2] = { type: "hall", p: [25, 2.2, 80, 45, 120, 7500], source: 3 }; mix.strips.slice(0, 32).forEach((s) => { s.sends[14] = 0; s.taps[14] = "pre"; }); edit(mix, BUS + 14, { lr: true, fader: dbFader(0) }); for (const i of [FXR + 4, FXR + 5]) edit(mix, i, { fader: 0, mute: true, lr: false }); return { mix, select: V.vox }; },
    goals: [
      { label: "FX 3 is a stereo delay fed by bus 15", tip: "EFFECTS page, FX 3: choose the type, and set the feed on layer 2.", score: (c) => 0.5 * yes(c.s.mix.fx[2].type === "delay") + 0.5 * yes(c.s.mix.fx[2].source === 14) },
      { label: "600 ms", tip: "60,000 divided by the BPM gives a quarter note in milliseconds.", score: (c) => (c.s.mix.fx[2].type === "delay" ? within(c.s.mix.fx[2].p[0], 588, 612, 40) : 0) },
      { label: "Vocal sends to bus 15, post-fader", tip: "Raise send 15 and set its tap to POST.", score: (c) => 0.5 * within(faderDb(st(c, V.vox).sends[14]), -30, 5, 10) + 0.5 * yes(st(c, V.vox).taps[14] === "post") },
      { label: "Return is open and in LR", tip: "The FX 3 return needs its fader up, mute off and MAIN LR on.", score: (c) => { const r = st(c, FXR + 4); return (yes(faderDb(r.fader) > -25) + yes(!muteReason(c.s.mix, r)) + yes(r.lr)) / 3; } },
      { label: "Bus 15 is not in LR", tip: "A send bus in LR adds dry vocal on top of the mix.", score: (c) => yes(!st(c, BUS + 14).lr) },
    ],
    hints: ["Work round the loop: send, bus, effect, return.", "FX returns are on the AUX IN / FX RETURNS layer, faders 13 and 14 for FX 3."],
    answer: "Vox send 15 post at about -15, bus 15 off LR, FX 3 Stereo Delay fed by bus 15 at 600 ms, return up, unmuted, on LR.",
  },
];
/** Loudest recent post-fader peak on a strip. */
const level = (c: Ctx, i: number) => (st(c, i).lr ? c.m.held(i, "post") : -Infinity);

const ring = (s: State, f: number, over: number): Fault => {
  const b: Fault = { strip: V.vox, kind: "feedback", f, q: 4, from: BUS, g: 0 };
  return { ...b, g: over - loopDb(s, V.vox, BUS, f) };
};
const patched = (s: State, i: number, p: Partial<Mix["strips"][0]>): Mix => ({ ...s.mix, strips: s.mix.strips.map((x, k) => (k === i ? { ...x, ...p } : x)) });

export const SIMS: Sim[] = [
  {
    id: "clubshow", level: "Intermediate", title: "Friday night, 300 people", brief: "The band is on and requests come fast. Each one has a time limit. You are judged on fixing the right thing quickly without upsetting the rest of the show.",
    setup: () => ({ mix: demoMix(), select: V.kick, grpLayer: 1 }),
    cues: [
      { who: "Singer, off mic", cue: "“Can I get more keys in my wedge?”", limit: 40, see: "sends", check: (c) => faderDb(st(c, V.keys).sends[0]) >= faderDb(c.start.mix.strips[V.keys].sends[0]) + 3, good: "The singer nods. Keys came up in bus 1 only.", fix: "Select Keys and raise send 1, or select Bus 1 and use sends on fader." },
      { who: "Promoter", cue: "“The guitars are drowning the vocal!”", limit: 35, see: "inputs", check: (c) => { const g = faderDb(st(c, V.gtl).fader) + faderDb(c.s.mix.dcas[2].fader); return faderDb(st(c, V.vox).fader) - g > 13; }, good: "The words are clear again.", fix: "Pull the guitars down, on the linked faders or DCA 3." },
      { who: "You notice", cue: "A sharp ring is building in the singer's wedge", limit: 45, see: "groups", setup: (s) => ({ faults: [ring(s, 1600, 3)] }), check: (c) => { const f = c.s.faults[0]; return !!f && loopDb(c.s, V.vox, BUS, f.f) + f.g < -0.5; }, good: "The ring died before the audience turned round.", fix: "Cut around 1.6 kHz on bus 1, or lower the vocal send or bus 1 a few dB." },
      { who: "Bass player", cue: "Swaps instruments. The new bass is about 20 dB hotter and distorting", limit: 35, see: "preamp", setup: (s) => ({ mix: patched(s, V.bass, { gain: s.mix.strips[V.bass].gain + 20 }) }), check: (c) => preampDb(st(c, V.bass), c.s.sources) < 5, good: "Clean again, and you did it at the preamp.", fix: "Select Bass DI and reduce GAIN. The fader cannot undo preamp clipping." },
      { who: "Singer, on mic", cue: "“This next one is for my mum…” The hall reverb is swamping the speech", limit: 25, see: "mutegrp", setup: (s) => ({ mix: { ...patched(s, V.vox, { sends: s.mix.strips[V.vox].sends.map((v, b) => (b === 12 ? dbFader(0) : v)) }), } }), check: (c) => !!muteReason(c.s.mix, st(c, FXR)) || faderDb(st(c, V.vox).sends[12]) < -30 || !!muteReason(c.s.mix, st(c, BUS + 12)), good: "Dry and intimate. The room goes quiet.", fix: "Mute group 3 holds every effect return." },
      { who: "Stage manager", cue: "“Song's starting. Bring the effects back!”", limit: 25, see: "mutegrp", check: (c) => !muteReason(c.s.mix, st(c, FXR)) && !muteReason(c.s.mix, st(c, BUS + 12)) && faderDb(st(c, V.vox).sends[12]) > -30, good: "The chorus lands with its space around it.", fix: "Turn off whatever you used to silence the reverb." },
    ],
  },
  {
    id: "keynote", level: "Advanced", title: "Awards night, live stream", brief: "A house band, a presenter and an online audience. Three destinations need different things. Listen to the feed people complain about, not just the PA.",
    setup: () => { const mix = demoMix(); mix.strips[LR].sends[1] = dbFader(0); return { mix, select: LR, grpLayer: 3 }; },
    cues: [
      { who: "Stage manager", cue: "“Presenter walking. Kill the band, keep vocal mics live”", limit: 25, see: "mutegrp", check: (c) => [V.kick, V.bass, V.gtl, V.keys].every((i) => !!muteReason(c.s.mix, st(c, i))) && !muteReason(c.s.mix, st(c, V.vox)), good: "Silence on cue, with the vocal microphones open.", fix: "Mute group 1 is the whole band." },
      { who: "Stage manager", cue: "“And… band back in!”", limit: 20, see: "mutegrp", check: (c) => [V.kick, V.bass, V.gtl, V.keys].every((i) => !muteReason(c.s.mix, st(c, i))), good: "Right on the downbeat.", fix: "Release mute group 1." },
      { who: "Stream producer", cue: "“Stream is 10 dB too hot. The room sounds fine”", limit: 40, see: "groups", check: (c) => { const m = st(c, 65), d = faderDb(st(c, LR).sends[1]) + faderDb(m.fader); return d <= -6 && d > -30 && !muteReason(c.s.mix, m) && Math.abs(faderDb(st(c, LR).fader) - faderDb(c.start.mix.strips[LR].fader)) < 1.5; }, good: "The stream is right and the room never noticed.", fix: "Lower matrix 2 or LR's send to it. Leave the LR fader alone." },
      { who: "You notice", cue: "A loud mains hum on the Pad input", limit: 35, see: "inputs", setup: () => ({ faults: [{ strip: V.pad, kind: "hum", f: 50, g: -14, q: 1 }] }), check: (c) => !!muteReason(c.s.mix, st(c, V.pad)) || faderDb(st(c, V.pad).fader) < -60, good: "Found by soloing, muted, and the player's cable is being swapped.", fix: "Solo channels to find the hum, then mute that channel until the cable is fixed." },
      { who: "Lobby attendant", cue: "“There's no sound out here”", limit: 40, see: "groups", setup: (s) => ({ mix: patched(s, LR, { sends: s.mix.strips[LR].sends.map((v, b) => (b === 0 ? 0 : v)) }) }), check: (c) => faderDb(st(c, LR).sends[0]) + faderDb(st(c, 64).fader) > -12 && !muteReason(c.s.mix, st(c, 64)), good: "The lobby has sound again.", fix: "Select LR and raise matrix send 1." },
      { who: "Singer", cue: "Feedback howls low in the wedge as they cup the microphone", limit: 45, see: "groups", setup: (s) => ({ faults: [ring(s, 630, 4)] }), check: (c) => { const f = c.s.faults[0]; return !!f && loopDb(c.s, V.vox, BUS, f.f) + f.g < -0.5; }, good: "Controlled without losing the vocal.", fix: "Cut near 630 Hz on bus 1, or pull the vocal send back." },
    ],
  },
];
