import { demoMix, demoSources, lineCheckMix, V } from "../model/defaults";
import { dbFader, faderDb } from "../model/laws";
import { has, loopDb, muteReason, toneDb } from "../model/logic";
import { BUS, FXR, LR, MTX, type Mix } from "../model/types";
import type { Ctx, Lesson } from "./types";

const st = (c: Ctx, i: number) => c.s.mix.strips[i];
const edit = (m: Mix, i: number, p: Partial<Mix["strips"][0]>) => { Object.assign(m.strips[i], p); return m; };
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;
/** Passes when `b` holds after `a` has held at least once since the task began. */
const first = (a: (c: Ctx) => boolean, b: (c: Ctx) => boolean) => {
  const seen = new WeakSet<object>();
  return (c: Ctx) => { if (a(c)) seen.add(c.start); return seen.has(c.start) && b(c); };
};
/** Everything pulled down except the listed strips, for practising on one sound. */
export const only = (m: Mix, ...keep: number[]) => { for (let i = 0; i < 32; i++) if (!keep.includes(i)) m.strips[i].fader = 0; return m; };

const RING = 2500;
const wedge = () => {
  const mix = demoMix();
  edit(mix, V.vox, { compOn: false });
  const base = { strip: V.vox, kind: "feedback" as const, f: RING, q: 4, from: BUS, g: 0 };
  return { mix, base };
};

export const LESSONS: Lesson[] = [
  {
    id: "tour", level: "Beginner", title: "Find your way around", minutes: 4,
    goal: "Know what each part of the desk is for, and how one set of knobs serves every channel.",
    setup: () => ({ mix: demoMix(), select: V.keys, play: false }),
    steps: [
      { title: "Start the band", see: "player", text: "The console has a demo band plugged into channels 1 to 16. Press play on the phone at the bottom right, or the play button in the bar above the desk.", doing: "Press play", check: (c) => c.s.transport.playing },
      { title: "Channel strips", see: "inputs", text: "Each vertical strip is one input. Signal comes in at the top and the fader at the bottom sets how much goes to the audience. The little screen names it.", doing: "Move the Lead Vox fader (channel 13)", check: (c) => !near(st(c, V.vox).fader, c.start.mix.strips[V.vox].fader, 0.02) },
      { title: "SELECT is the key idea", see: "inputs", text: "There is only one gain knob, one gate and one EQ on this desk. They always control the selected channel. Press SELECT on a strip, and the whole top section becomes that channel.", doing: "Press SELECT on the Kick (channel 1)", check: (c) => c.s.ui.selected === V.kick },
      { title: "The channel section", see: "eq", text: "Look at the EQ and the gate now: these are the kick's settings. Select the vocal and watch every knob jump to new values.", doing: "Select Lead Vox and watch the knobs move", check: (c) => c.s.ui.selected === V.vox },
      { title: "Layers", see: "inlayer", text: "Sixteen faders cover 64 strips by changing layer. The keys on the left swap what the faders control. Nothing about the sound changes when you switch.", doing: "Show CH 17-32, then come back to CH 1-16", check: first((c) => { return c.s.ui.inLayer === 1; }, (c) => { return c.s.ui.inLayer === 0; }) },
      { title: "The main fader", see: "lr", text: "Everything assigned to LR passes through this one fader. Leave it at 0 and build your mix below it.", doing: "Pull LR down to about -20, then return it to 0", check: first((c) => { const d = faderDb(st(c, LR).fader); return d < -17; }, (c) => { const d = faderDb(st(c, LR).fader); return near(d, 0, 1.5); }) },
    ],
    quiz: [
      { q: "You turn the GAIN knob. Which channel changes?", options: ["Channel 1", "The channel with SELECT lit", "Every channel"], answer: 1, why: "The channel section always follows SELECT. Checking it before you touch a knob is the habit that saves shows." },
      { q: "You switch from CH 1-16 to CH 17-32. What happens to channels 1 to 16?", options: ["They mute", "Nothing: they keep playing as set", "Their faders reset to 0"], answer: 1, why: "Layers change what your hands control, never what the audience hears." },
    ],
  },
  {
    id: "gain", level: "Beginner", title: "Gain before everything", minutes: 5,
    goal: "Set preamp gain so signals sit well above noise and safely below clipping.",
    setup: () => { const mix = lineCheckMix(); edit(mix, V.snare, { gain: 10, fader: dbFader(-5) }); edit(mix, V.bass, { gain: 34, fader: dbFader(-10) }); return { mix, select: V.snare }; },
    steps: [
      { title: "Too quiet", see: "preamp", text: "The snare is selected and its LEVEL meter barely moves. A microphone's signal is tiny, so the preamp has to lift it before anything else can work with it.", doing: "Raise GAIN until the snare peaks between -18 and -6 dBFS", check: (c) => { const p = c.m.held(V.snare, "in"); return c.s.transport.playing && p > -18 && p < -5; } },
      { title: "Too loud", see: "preamp", text: "Now select the bass. Its CLIP light is on: the signal is hitting the ceiling at 0 dBFS and the tops are being sliced off. You can hear the grit. Pulling the fader down would not help, because the damage happens first.", doing: "Select Bass DI and lower GAIN until the peaks are between -18 and -5 dBFS", check: (c) => { const p = c.m.held(V.bass, "in"); return c.s.ui.selected === V.bass && p > -18 && p < -4.5; } },
      { title: "Why the range matters", see: "preamp", text: "Peaks around -12 leave room for a singer who gets excited, and give gates and compressors a predictable level to react to. Because thresholds depend on it, changing gain mid-show changes everything after it, including the monitor mixes." },
    ],
    quiz: [
      { q: "A channel distorts even with its fader nearly down. What do you fix?", options: ["The LR fader", "Preamp gain", "The compressor ratio"], answer: 1, why: "Clipping at the preamp happens before the fader, so only gain can cure it." },
      { q: "Mid-show you raise the vocal gain by 6 dB. Who notices first?", options: ["The singer, in the wedge", "Nobody", "Only the recording"], answer: 0, why: "Monitor sends come after the preamp, so the wedge also jumps 6 dB, possibly into feedback. Use the fader during the show." },
    ],
  },
  {
    id: "clean", level: "Beginner", title: "48 V, low cut and phase", minutes: 5,
    goal: "Use the three keys next to the preamp for the problems they solve.",
    setup: () => { const mix = demoMix(); edit(mix, V.vox, { phantom: false, hpfOn: false }); only(mix, V.vox, V.keys, V.bass); return { mix, select: V.vox }; },
    steps: [
      { title: "The silent condenser", see: "preamp", text: "The lead vocal shows no level at all. It uses a condenser microphone, which needs power from the desk: 48 V phantom power, sent up the same cable.", doing: "Press 48 V", check: (c) => st(c, V.vox).phantom },
      { title: "Rumble you cannot use", see: "preamp", text: "This microphone also picks up stage rumble. No voice has anything useful down there, yet it eats headroom and moves speaker cones. LOW CUT removes everything below its FREQUENCY.", doing: "Turn LOW CUT on and set it between 90 and 150 Hz", check: (c) => { const s = st(c, V.vox); return s.hpfOn && s.hpf >= 88 && s.hpf <= 155; } },
      { title: "How far is too far", see: "preamp", text: "Solo the vocal and sweep the frequency up. Somewhere near 200 Hz the voice goes thin. Back off until the body returns. That is how you set every low cut: by ear, up until it hurts, then back.", doing: "Solo the vocal, sweep above 220 Hz, then come back below 150", check: first((c) => { const s = st(c, V.vox); return s.solo && s.hpf > 220; }, (c) => { const s = st(c, V.vox); return s.hpf < 155; }) },
      { title: "Phase", see: "preamp", text: "Ø flips the signal upside down. Alone it sounds identical. It matters when two microphones hear the same source, such as the top and bottom of a snare: if one pushes while the other pulls, they cancel and the sound goes hollow. Flip one and keep whichever setting is fuller." },
    ],
    quiz: [
      { q: "Which source should NOT get a 120 Hz low cut?", options: ["Lead vocal", "Kick drum", "Hi-hat"], answer: 1, why: "The kick lives between about 50 and 100 Hz. Everything that does not need lows is a candidate for a low cut." },
      { q: "A condenser shows no signal. What do you check first?", options: ["48 V", "EQ", "Pan"], answer: 0, why: "Condensers are silent without phantom power." },
    ],
  },
  {
    id: "solo", level: "Beginner", title: "Solo, mute and what the crowd hears", minutes: 4,
    goal: "Listen to one channel privately without touching the show.",
    setup: () => ({ mix: demoMix(), select: V.gtl }),
    steps: [
      { title: "Solo is private", see: "inputs", text: "Press SOLO on the bass. You now hear only the bass, but look at the main L and R meters by the screen: they have not moved. The audience still hears the full band.", doing: "Solo the Bass DI", check: (c) => st(c, V.bass).solo },
      { title: "PFL", see: "inputs", text: "This solo is PFL, pre-fade listen. It taps the signal before the fader, so you can check a microphone while its fader is still down.", doing: "With the bass soloed, pull its fader to the bottom. You still hear it", check: (c) => st(c, V.bass).solo && faderDb(st(c, V.bass).fader) < -60 },
      { title: "Clear it", see: "lr", text: "A forgotten solo is the classic reason an engineer thinks the PA has died. CLR SOLO on the main strip blinks while anything is soloed.", doing: "Press CLR SOLO, then bring the bass fader back up near -7", check: (c) => !st(c, V.bass).solo && faderDb(st(c, V.bass).fader) > -12 },
      { title: "Mute is public", see: "inputs", text: "MUTE silences the channel for the audience and, on this desk, for the monitor sends too. Mute any microphone nobody is using.", doing: "Mute the Tambo", check: (c) => st(c, V.tamb).mute },
    ],
    quiz: [
      { q: "You solo the hi-hat during a show. The audience hears", options: ["Only the hi-hat", "The full mix, unchanged", "Silence"], answer: 1, why: "Solo feeds your headphones or booth speakers only." },
      { q: "PFL is useful because it", options: ["Follows the fader", "Lets you check a channel with its fader down", "Mutes other channels"], answer: 1, why: "It taps the signal before the fader." },
    ],
  },
  {
    id: "eq", level: "Intermediate", title: "EQ: find it, then cut it", minutes: 6,
    goal: "Use boost, sweep and cut to find a problem by ear.",
    setup: () => { const mix = demoMix(); edit(mix, V.keys, { fader: dbFader(-8), hpfOn: true }); mix.strips[V.keys].eq.forEach((b) => { b.g = 0; }); only(mix, V.keys, V.vox, V.bass, V.kick); return { mix, select: V.keys, faults: [{ strip: V.keys, kind: "resonance", f: 420, g: 13, q: 3 }] }; },
    steps: [
      { title: "Listen first", see: "inputs", text: "The keys sound boxy and honky. Something in the low mids is sticking out. Solo them so you can hear it clearly.", doing: "Solo the Keys", check: (c) => st(c, V.keys).solo },
      { title: "Boost to find it", see: "eq", text: "Choose LOW MID. Push GAIN up to about +10 so the band exaggerates whatever it touches, with Q around 3 so it is narrow.", doing: "LOW MID band, gain +8 or more, Q above 2", check: (c) => { const b = st(c, V.keys).eq[1]; return c.s.ui.band === 1 && b.g >= 7.5 && b.q >= 1.9; } },
      { title: "Sweep", see: "eq", text: "Turn FREQ slowly from 150 Hz to 1 kHz. At one spot the ugliness jumps out at you. The spectrum on the EQ page of the screen shows it too. Stop there.", doing: "Stop on the worst frequency", check: (c) => { const b = st(c, V.keys).eq[1]; return b.f > 350 && b.f < 500; } },
      { title: "Now cut", see: "eq", text: "Leave FREQ where it is and turn GAIN down past zero until the boxiness is gone. Usually that is somewhere between -4 and -12 dB.", doing: "Cut at that frequency", check: (c) => toneDb(st(c, V.keys), 420) < -5 },
      { title: "Check in the mix", see: "eq", text: "Clear the solo and switch EQUALIZER off and on. If the vocal is easier to hear with it on, the cut earned its place. EQ choices only count in the full mix.", doing: "Clear solo, then toggle EQUALIZER off and back on", check: first((c) => { const s = st(c, V.keys); return !s.eqOn && !s.solo; }, (c) => { const s = st(c, V.keys); return s.eqOn; }) },
    ],
    quiz: [
      { q: "Raising Q on a PEQ band makes it", options: ["Louder", "Narrower", "Lower in pitch"], answer: 1, why: "High Q is surgical, for resonances. Low Q is broad, for tone." },
      { q: "A vocal is muddy. Which move do you try first?", options: ["Cut a few dB around 250 to 350 Hz", "Boost 10 kHz", "Raise the fader"], answer: 0, why: "Remove what is masking the voice before adding anything." },
    ],
  },
  {
    id: "gate", level: "Intermediate", title: "Gates: shut the door on bleed", minutes: 5,
    goal: "Set threshold, hold and release so a drum microphone opens only for its drum.",
    setup: () => { const mix = demoMix(); edit(mix, V.tom, { gateOn: false, gateThr: -70, gateHold: 5, gateRel: 20, gateRange: 60, fader: dbFader(-3) }); return { mix, select: V.tom }; },
    steps: [
      { title: "Hear the problem", see: "inputs", text: "The tom is hit only a few times in the whole loop, yet its microphone is open all the time, leaking snare and kick into the mix. Solo the tom to hear it.", doing: "Solo the Tom", check: (c) => st(c, V.tom).solo },
      { title: "Threshold", see: "gate", text: "Turn the GATE on and raise THRESHOLD. While the signal is below the threshold the gate stays shut. Go up until the bleed disappears between hits, but stay below the level of the tom itself.", doing: "Gate on, threshold between -36 and -15 dB", check: (c) => { const s = st(c, V.tom); return s.gateOn && s.gateThr >= -36.5 && s.gateThr <= -14.5; } },
      { title: "Do not chop the tail", see: "lcd", text: "The tom now stops dead, because release is very short. Open the gate page (VIEW under GATE) and use the encoders to lengthen HOLD and RELEASE until the note rings naturally.", doing: "Hold at least 80 ms, release at least 150 ms", check: (c) => { const s = st(c, V.tom); return s.gateHold >= 78 && s.gateRel >= 145; } },
      { title: "Range", see: "lcd", text: "RANGE sets how far the gate closes. Full silence between hits can sound unnatural. A range of 15 to 30 dB pushes bleed down but keeps some air.", doing: "Set range between 12 and 35 dB", check: (c) => { const r = st(c, V.tom).gateRange; return r >= 12 && r <= 35; } },
    ],
    quiz: [
      { q: "A gated snare vanishes on quiet ghost notes. You should", options: ["Raise the threshold", "Lower the threshold", "Lower the release"], answer: 1, why: "The quiet hits never reach the threshold, so the gate never opens for them." },
      { q: "The gate chatters open and shut on a ringing tom. Increase", options: ["Hold", "Gain", "Q"], answer: 0, why: "Hold keeps the gate open for a set time after the level falls below threshold." },
    ],
  },
  {
    id: "comp", level: "Intermediate", title: "Compression without fear", minutes: 6,
    goal: "Even out a vocal and know what each control did.",
    setup: () => { const mix = demoMix(); edit(mix, V.vox, { compOn: false, compThr: 0, compRatio: 3, compAtt: 1, compRel: 700, compMakeup: 0, fader: dbFader(-4) }); return { mix, select: V.vox }; },
    steps: [
      { title: "Hear the range", see: "inputs", text: "This singer drifts from a murmur to full voice. In the mix the quiet words get lost while the loud ones jump out. Listen to one full loop.", doing: "Keep listening, then solo the vocal", check: (c) => st(c, V.vox).solo },
      { title: "Threshold", see: "dyn", text: "Turn COMP on and bring THRESHOLD down. Anything above it gets turned down. Watch the GR meter: it shows how much. Aim for 3 to 8 dB on the loud words and nothing on the quiet ones.", doing: "3 to 8 dB of gain reduction on loud words", check: (c) => { const g = c.m.held(V.vox, "comp"); return st(c, V.vox).compOn && g >= 3 && g <= 8.5; } },
      { title: "Ratio", see: "lcd", text: "Ratio is how firmly it pushes back. At 3:1, a word 9 dB over the threshold comes out only 3 dB over. Open the dynamics page and try 10:1 to hear it squash, then settle between 2.5 and 4.", doing: "Try 10:1, then return to 2.5 to 4", check: first((c) => { const r = st(c, V.vox).compRatio; return r >= 10; }, (c) => { const r = st(c, V.vox).compRatio; return r >= 2.5 && r <= 4; }) },
      { title: "Attack and release", see: "lcd", text: "Attack is how fast it reacts. Too fast and consonants lose their edge. Release is how fast it lets go. Too slow and it holds down the next quiet word. For vocals, start near 5 to 20 ms and 80 to 250 ms.", doing: "Attack 5 to 20 ms, release 80 to 250 ms", check: (c) => { const s = st(c, V.vox); return s.compAtt >= 5 && s.compAtt <= 20 && s.compRel >= 78 && s.compRel <= 255; } },
      { title: "Make-up", see: "lcd", text: "Compression made the loud parts quieter. Make-up gain lifts everything back, so the quiet words come forward. Then switch COMP off and on at matched loudness to judge it fairly.", doing: "Add 2 to 7 dB of make-up", check: (c) => { const g = st(c, V.vox).compMakeup; return g >= 2 && g <= 7; } },
    ],
    quiz: [
      { q: "4:1 ratio, signal 8 dB over threshold. How far over does it come out?", options: ["8 dB", "4 dB", "2 dB"], answer: 2, why: "8 divided by 4 is 2, so the compressor removes 6 dB." },
      { q: "A compressed kick has lost its click. Try", options: ["A slower attack", "A lower threshold", "A higher ratio"], answer: 0, why: "A slower attack lets the first few milliseconds through before the gain comes down." },
    ],
  },
  {
    id: "monitors", level: "Intermediate", title: "Monitor mixes and sends on fader", minutes: 6,
    goal: "Give a performer their own mix that your front-of-house moves cannot disturb.",
    setup: () => { const mix = demoMix(); mix.strips.slice(0, BUS).forEach((s) => { s.sends[0] = 0; }); return { mix, select: V.vox, grpLayer: 1 }; },
    steps: [
      { title: "A bus is another mix", see: "sends", text: "Bus 1 feeds the singer's wedge. Each channel has a send that decides how much of it goes there, separate from the main mix. Select the vocal, choose the 1-4 bank, and turn up send 1.", doing: "Raise Lead Vox send 1 above -10 dB", check: (c) => faderDb(st(c, V.vox).sends[0]) > -10 },
      { title: "Hear what they hear", see: "monitor", text: "You cannot mix a wedge by listening to the PA. Press VIEW in the MONITOR section and set Listen to bus 1, or solo the bus 1 master on the group faders.", doing: "Listen to bus 1", check: (c) => c.s.monitor.source === BUS || st(c, BUS).solo },
      { title: "Sends on fader", see: "grplayer", text: "Select bus 1 on the group faders and press SENDS ON FADER. The channel faders now show the wedge mix: push a fader up and that channel gets louder in the wedge only.", doing: "Select Bus 1, turn on SENDS ON FADER, and bring up the Keys and Kick", check: (c) => c.s.ui.sof && c.s.ui.selected === BUS && faderDb(st(c, V.keys).sends[0]) > -30 && faderDb(st(c, V.kick).sends[0]) > -40 },
      { title: "Turn it off again", see: "grplayer", text: "The faders jump back to the main mix. Leaving this mode on by accident is how wedge mixes get wrecked, so the key blinks while it is active.", doing: "Turn SENDS ON FADER off", check: (c) => !c.s.ui.sof },
      { title: "Pre-fader", see: "lcd", text: "These sends are pre-fader: they leave the channel before the main fader. Pull the vocal down in the PA and the singer's wedge does not change. That is why monitors use pre and effects use post.", doing: "Pull the vocal fader right down while listening to bus 1", check: (c) => faderDb(st(c, V.vox).fader) < -50 && (c.s.monitor.source === BUS || st(c, BUS).solo) },
    ],
    quiz: [
      { q: "Monitor sends are normally", options: ["Post-fader", "Pre-fader", "Post-pan"], answer: 1, why: "Your main mix moves should not reach the stage." },
      { q: "You push faders and nothing changes in the PA. Likely cause?", options: ["Sends on fader is on", "The phase key", "48 V is off"], answer: 0, why: "Your faders are setting bus sends, so you have been changing somebody's monitors." },
    ],
  },
  {
    id: "fx", level: "Intermediate", title: "Reverb and delay on sends", minutes: 5,
    goal: "Share one reverb between channels and control it with its return.",
    setup: () => { const mix = demoMix(); mix.strips.slice(0, 32).forEach((s) => { for (let b = 12; b < 16; b++) s.sends[b] = 0; }); return { mix, select: V.vox }; },
    steps: [
      { title: "The loop", see: "sends", text: "Buses 13 to 16 feed four effects. A channel sends a copy to the bus, the effect processes it, and the result comes back on its own faders. The dry channel stays untouched. Choose the 13-16 bank and raise send 13, the hall.", doing: "Send Lead Vox to bus 13 above -20 dB", check: (c) => faderDb(st(c, V.vox).sends[12]) > -20 },
      { title: "Shape it", see: "lcd", text: "Press EFFECTS. The six encoders are the reverb's controls. Decay sets the length. Pre delay holds the reverb back a moment, so the word stays clear before the space arrives.", doing: "On FX 1, set decay under 2 s and pre delay over 30 ms", check: (c) => c.s.mix.fx[0].p[1] < 2 && c.s.mix.fx[0].p[0] > 30 },
      { title: "One reverb, many channels", see: "sends", text: "Send the snare to the same hall at a different level. Both now share one room, which makes them sound like they belong together.", doing: "Send the Snare to bus 13 as well", check: (c) => faderDb(st(c, V.snare).sends[12]) > -40 },
      { title: "The return", see: "inlayer", text: "Show the AUX IN / FX RETURNS layer. Faders 9 and 10 are the hall coming back. Mute them between songs so the reverb does not wash over the singer talking.", doing: "Open the FX returns layer and mute the Hall return", check: (c) => c.s.ui.inLayer === 2 && st(c, FXR).mute },
    ],
    quiz: [
      { q: "Why are effect sends post-fader?", options: ["They sound brighter", "So the reverb falls when you pull the channel down", "To save power"], answer: 1, why: "Pre-fader, a faded-out vocal would leave its reverb ringing on alone." },
      { q: "The singer talks between songs and sounds like a cathedral. Quickest fix?", options: ["Mute the effect return", "Change the reverb type", "Turn down LR"], answer: 0, why: "One key, or one mute group holding every return." },
    ],
  },
  {
    id: "groups", level: "Intermediate", title: "DCAs, mute groups and scenes", minutes: 5,
    goal: "Run a big show with a handful of controls.",
    setup: () => ({ mix: demoMix(), select: V.kick }),
    steps: [
      { title: "A DCA is a remote control", see: "groups", text: "DCA 1 is assigned to all the drums. Pull it down: eight channels get quieter together, yet their own faders do not move. No audio flows through a DCA. It only adds or subtracts dB.", doing: "Pull the Drums DCA below -8 dB", check: (c) => faderDb(c.s.mix.dcas[0].fader) < -8 },
      { title: "Add a member", see: "lcd", text: "Press SELECT on DCA 2. The screen shows every channel: tap one to add or remove it. Put the Kick in with the Bass so you can ride the low end with one fader.", doing: "Add channel 1 to DCA 2", check: (c) => has(st(c, V.kick).dca, 1) },
      { title: "Mute groups", see: "mutegrp", text: "Mute group 1 holds the whole band, group 2 the vocals and group 3 the effects. One press for an announcement, one press back. A key that blinks red is muted by a group, not by its own MUTE.", doing: "Turn on mute group 1", check: (c) => c.s.mix.mgs[0] },
      { title: "Scenes", see: "scenes", text: "A scene stores the whole desk. Press VIEW under SCENES, type a name, and save. PREV and NEXT choose a scene, GO recalls it, and UNDO takes you back if it was the wrong one.", doing: "Turn mute group 1 off, then save a scene", check: (c) => !c.s.mix.mgs[0] && c.s.scenes.length > c.start.scenes.length },
    ],
    quiz: [
      { q: "A channel at -5 dB belongs to a DCA at -10 dB. Its level is", options: ["-5 dB", "-10 dB", "-15 dB"], answer: 2, why: "DCA and fader levels add in dB." },
      { q: "You press MUTE on a channel but it stays silent. Why?", options: ["A DCA or mute group is still muting it", "The channel is broken", "PFL is on"], answer: 0, why: "Any one of three mutes is enough. The strip's screen shows which." },
    ],
  },
  {
    id: "subgroup", level: "Advanced", title: "Subgroups and bus compression", minutes: 6,
    goal: "Send the drums through one bus and glue them together.",
    setup: () => { const mix = demoMix(); edit(mix, BUS + 8, { name: "Drum Bus", compOn: false, colour: "red" }); return { mix, select: V.kick, grpLayer: 2 }; },
    steps: [
      { title: "Unlike a DCA", see: "sends", text: "A subgroup carries audio. That means you can compress and EQ the drums as one instrument, which a DCA cannot do. Open the sends page for the Kick (VIEW under BUS SENDS) and press the tap label on bus 9 until it reads GRP.", doing: "Set the Kick's bus 9 tap to GRP", check: (c) => st(c, V.kick).taps[8] === "grp" },
      { title: "Move the drums over", see: "sends", text: "Do the same for the Snare. In GRP mode the channel's fader still sets its level into the bus.", doing: "Set the Snare's bus 9 tap to GRP", check: (c) => st(c, V.snare).taps[8] === "grp" },
      { title: "Out of LR, in by the bus", see: "main", text: "Now the drums would reach LR twice. Take the Kick and Snare off MAIN LR, then select bus 9 and turn its MAIN LR on. They now arrive once, through the bus.", doing: "Kick and Snare off LR, bus 9 on LR", check: (c) => !st(c, V.kick).lr && !st(c, V.snare).lr && st(c, BUS + 8).lr },
      { title: "Glue", see: "dyn", text: "With bus 9 selected, turn on COMP. Use a gentle ratio near 2:1 and a slow attack of 20 to 40 ms, for 2 to 5 dB of reduction. The kit starts to move as one.", doing: "Bus 9 compressor on, ratio 2.5 or less, attack 20 ms or more, 1.5 to 6 dB of reduction", check: (c) => { const s = st(c, BUS + 8), g = c.m.held(BUS + 8, "comp"); return s.compOn && s.compRatio <= 2.5 && s.compAtt >= 20 && g >= 1.5 && g <= 6; } },
    ],
    quiz: [
      { q: "The drums sound twice as loud after you make a subgroup. Why?", options: ["Channels are still assigned to LR as well", "The bus has 48 V on", "The DCA doubled them"], answer: 0, why: "They reach LR directly and through the bus." },
      { q: "You need to compress four backing vocals together. Use", options: ["A DCA", "A mute group", "A subgroup bus"], answer: 2, why: "Only a bus carries audio, so only a bus can be processed." },
    ],
  },
  {
    id: "matrix", level: "Advanced", title: "Matrices and the M/C bus", minutes: 5,
    goal: "Feed a lobby, a stream and a subwoofer without touching the main mix.",
    setup: () => { const mix = demoMix(); mix.strips[LR].sends[1] = 0; edit(mix, MTX + 1, { fader: dbFader(-10), mute: true }); return { mix, select: LR, grpLayer: 3 }; },
    steps: [
      { title: "Mixes of mixes", see: "sends", text: "A matrix takes finished mixes and sends them somewhere else at its own level and EQ. With LR selected, the BUS SENDS section becomes MATRIX SENDS. Matrix 2 is the stream, and nothing is reaching it.", doing: "With LR selected, raise send 2 to about 0 dB", check: (c) => faderDb(st(c, LR).sends[1]) > -6 },
      { title: "Open the output", see: "groups", text: "Matrix 2 is also muted. The group faders already show the matrix layer.", doing: "Unmute Stream and set its fader near 0", check: (c) => !muteReason(c.s.mix, st(c, MTX + 1)) && faderDb(st(c, MTX + 1).fader) > -4 },
      { title: "Listen to the stream", see: "monitor", text: "Set the monitor section to listen to Mtx 2. The stream audience has no room sound and small speakers, so it often needs its own EQ.", doing: "Listen to Mtx 2", check: (c) => c.s.monitor.source === MTX + 1 },
      { title: "A sub feed", see: "main", text: "The M/C bus is a separate output that many systems use for subwoofers. Only what you assign gets there, so voices stay out of the subs. Select the Kick and use MONO BUS and M/C LEVEL.", doing: "Send the Kick to the mono bus above -10 dB", check: (c) => st(c, V.kick).mono && faderDb(st(c, V.kick).monoLevel) > -10 },
    ],
    quiz: [
      { q: "The lobby is too loud but the hall is perfect. You turn down", options: ["LR", "The lobby matrix", "The vocal"], answer: 1, why: "The matrix fader changes only that destination." },
      { q: "An advantage of feeding subs from their own bus is", options: ["Vocal microphones never add rumble to the subs", "The subs get louder", "It needs fewer cables"], answer: 0, why: "Only the sources you choose reach them, so the low end stays clean." },
    ],
  },
  {
    id: "ringout", level: "Advanced", title: "Ring out a wedge", minutes: 6,
    goal: "Find a feedback frequency and remove it without gutting the monitor.",
    setup: () => { const { mix, base } = wedge(); base.g = 3 - loopDb({ mix, sources: demoSources() }, V.vox, BUS, RING); return { mix, select: BUS, grpLayer: 1, faults: [base] }; },
    steps: [
      { title: "What feedback is", see: "groups", text: "The wedge plays the singer's voice, the microphone hears the wedge, and round it goes. When one frequency gains level on each trip it takes off. That ring you hear is real: this simulator closes the loop through your settings.", doing: "Listen to bus 1, or solo it", check: (c) => c.s.monitor.source === BUS || st(c, BUS).solo },
      { title: "Find it", see: "lcd", text: "With bus 1 selected, open the EQ page or the RTA tab under METERS. One tall spike stands still while the music moves. Read its frequency.", doing: "Open the EQ page or the RTA with bus 1 selected", check: (c) => c.s.ui.selected === BUS && ((c.s.ui.page === "home" && c.s.ui.tab === 4) || (c.s.ui.page === "meters" && c.s.ui.tab === 2)) },
      { title: "Notch it", see: "eq", text: "Cut on the bus, not on the vocal channel: the problem belongs to that wedge, and the audience should not lose the frequency too. Use a high Q, 5 or more, and only as much cut as you need, usually 3 to 9 dB.", doing: "Narrow cut on bus 1 until the ring stops", check: (c) => { const f = c.s.faults[0]; return !!f && loopDb(c.s, V.vox, BUS, RING) + f.g < -1 && st(c, BUS).eq.some((b) => b.type === "peq" && b.g < -2 && b.q >= 4.5 && near(b.f, RING, 350)); } },
      { title: "Gain before feedback", see: "sends", text: "You have bought headroom: the vocal can go louder in the wedge before it rings. Without EQ, your options are less send, less gain, or moving the microphone closer to the mouth and off the wedge's axis." },
    ],
    quiz: [
      { q: "Where should a wedge's feedback notch go?", options: ["On the vocal channel", "On the wedge's bus", "On LR"], answer: 1, why: "It then affects only that wedge." },
      { q: "Feedback starts suddenly mid-song and you cannot tell where. First move?", options: ["Pull down the microphone or bus you last raised", "Boost the vocal", "Recall a scene"], answer: 0, why: "Stop the loop first. Find the frequency once the ears in the room are safe." },
    ],
  },
];
