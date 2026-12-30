import workletUrl from "./processor?worker&url";
import type { CoreMsg } from "../dsp/core";
import { gainToDb } from "../model/laws";
import { M_EXTRA, M_SIZE, M_STRIDE, SRC_MIC, type State, type Strip } from "../model/types";
import { editStrip, getState, patchTransport, patchUi, say, setBank, setState, subscribe } from "../model/store";
import { DemoBand } from "./demo";
import { download, encodeWav } from "./wav";

export type MeterField = "in" | "pre" | "post" | "gate" | "comp";
const FIELD: Record<MeterField, number> = { in: 0, pre: 1, post: 2, gate: 3, comp: 4 };

/** Live levels, written by the audio thread and read by the drawing loop. Never goes through React. */
class Meters {
  raw = new Float32Array(M_SIZE);
  private hold = new Float32Array(M_SIZE);
  private heldAt = new Float64Array(M_SIZE);
  private last = 0;
  push(v: Float32Array) {
    const now = performance.now(), dt = Math.min(0.2, (now - this.last) / 1000);
    this.last = now;
    const fall = Math.pow(10, (-26 * dt) / 20), relax = Math.exp(-dt * 9);
    for (let i = 0; i < M_SIZE; i++) {
      const gr = i < M_EXTRA && i % M_STRIDE >= 3;
      if (i >= M_EXTRA + 4) this.raw[i] = v[i];
      else this.raw[i] = Math.max(v[i], this.raw[i] * (gr ? relax : fall));
      if (v[i] >= this.hold[i] || now - this.heldAt[i] > 4000) { this.hold[i] = v[i]; this.heldAt[i] = now; }
    }
  }
  /** Level in dBFS, or gain reduction in dB. */
  get(i: number, f: MeterField) { const v = this.raw[i * M_STRIDE + FIELD[f]]; return f === "gate" || f === "comp" ? v : gainToDb(v); }
  /** Highest value over about the last four seconds. */
  held(i: number, f: MeterField) { const v = this.hold[i * M_STRIDE + FIELD[f]]; return f === "gate" || f === "comp" ? v : gainToDb(v); }
  lr(side: 0 | 1) { return gainToDb(this.raw[M_EXTRA + side]); }
  lrHeld() { return gainToDb(Math.max(this.hold[M_EXTRA], this.hold[M_EXTRA + 1])); }
  listen(side: 0 | 1) { return gainToDb(this.raw[M_EXTRA + 2 + side]); }
  get position() { return this.raw[M_EXTRA + 4]; }
  get length() { return this.raw[M_EXTRA + 5]; }
  forget() { this.hold.fill(0); }
}
export const meters = new Meters();

let ctx: AudioContext | null = null;
let node: AudioWorkletNode | null = null;
let rta: AnalyserNode | null = null;
let micOn = false;
let starting: Promise<boolean> | null = null;
let recorded: Float32Array[] = [];
let sent: State | null = null;

const post = (m: CoreMsg, transfer: Transferable[] = []) => node?.port.postMessage(m, transfer);

/** Sends only what changed since the last sync. Works because state updates are immutable. */
function sync() {
  if (!node) return;
  const s = getState(), p = sent;
  const items: [number, Strip][] = [];
  s.mix.strips.forEach((x, i) => { if (x !== p?.mix.strips[i]) items.push([i, x]); });
  if (items.length) post({ t: "strips", items });
  if (s.mix.dcas !== p?.mix.dcas) post({ t: "dcas", v: s.mix.dcas });
  if (s.mix.mgs !== p?.mix.mgs) post({ t: "mgs", v: s.mix.mgs });
  if (s.mix.fx !== p?.mix.fx) post({ t: "fx", v: s.mix.fx });
  if (s.monitor !== p?.monitor) post({ t: "monitor", v: s.monitor });
  if (s.demo !== p?.demo) post({ t: "bank", v: s.demo ? "demo" : "user" });
  if (s.sources !== p?.sources) post({ t: "sources", v: s.sources });
  if (s.faults !== p?.faults) post({ t: "faults", v: s.faults });
  if (s.ui.selected !== p?.ui.selected) post({ t: "tap", v: s.ui.selected });
  if (s.transport.loop !== p?.transport.loop) post({ t: "loop", v: s.transport.loop });
  if (!micOn && s.mix.strips.some((x) => x.source === SRC_MIC)) void openMic();
  sent = s;
}

async function boot(): Promise<boolean> {
  if (!("AudioWorkletNode" in window)) { say("This browser cannot run the audio engine here. Use a current browser on localhost or https."); return false; }
  patchTransport({ busy: "Starting audio" });
  try {
    ctx = new AudioContext({ latencyHint: "interactive" });
    // Not awaited: some browsers leave this pending until a gesture, and loading can go on meanwhile.
    void ctx.resume();
    await ctx.audioWorklet.addModule(workletUrl);
    node = new AudioWorkletNode(ctx, "x32-mixer", { numberOfInputs: 1, numberOfOutputs: 3, outputChannelCount: [2, 2, 1], channelCount: 1, channelCountMode: "explicit" });
    node.port.onmessage = (e) => {
      const m = e.data;
      if (m.t === "meters") meters.push(m.v);
      else if (m.t === "ended") patchTransport({ playing: false });
      else if (m.t === "rec") { recorded.push(m.v); if (m.last) saveRecording(); }
    };
    node.onprocessorerror = () => { patchTransport({ ready: false, playing: false }); say("The audio engine stopped. Reload the page to restart it."); };
    node.connect(ctx.destination, 0);
    rta = new AnalyserNode(ctx, { fftSize: 4096, smoothingTimeConstant: 0.8 });
    node.connect(rta, 2);
    sync();
    subscribe(sync);
    await loadDemoTracks();
    patchTransport({ ready: true, busy: "" });
    return true;
  } catch (err) {
    console.error(err);
    patchTransport({ busy: "" });
    say("Audio could not start: " + (err instanceof Error ? err.message : String(err)));
    void ctx?.close();
    ctx = node = null; starting = null;
    return false;
  }
}
/** Browsers only allow sound after a click, so the engine starts on first use. */
export function ensureAudio(): Promise<boolean> {
  void ctx?.resume();
  return (starting ??= boot());
}

async function loadDemoTracks() {
  const stems = await new DemoBand(ctx!.sampleRate).render((d, n) => patchTransport({ busy: `Tuning up the demo band ${Math.round((d / n) * 100)} %` }));
  for (let i = 0; i < 32; i++) post({ t: "track", bank: "demo", i, v: stems[i] ?? null }, stems[i] ? [stems[i].buffer] : []);
}
export async function play() {
  if (!(await ensureAudio())) return;
  post({ t: "play", v: true });
  patchTransport({ playing: true });
}
export function stop() {
  if (getState().transport.recording) record(false);
  // Second press returns to the start, as on a tape machine.
  if (!getState().transport.playing) seek(0);
  post({ t: "play", v: false });
  patchTransport({ playing: false });
}
export const togglePlay = () => (getState().transport.playing ? stop() : void play());
export const seek = (samples: number) => { post({ t: "seek", v: samples }); meters.raw[M_EXTRA + 4] = samples; };
export const sampleRate = () => ctx?.sampleRate ?? 48000;
export const latencyMs = () => (ctx ? ((ctx.baseLatency || 0) + (ctx.outputLatency || 0)) * 1000 : 0);

/** Records the main LR bus. Solo, dim and monitor level never reach the file. */
export async function record(on: boolean) {
  if (on) {
    if (!(await ensureAudio())) return;
    recorded = [];
    post({ t: "rec", v: true });
    patchTransport({ recording: true });
    if (!getState().transport.playing) await play();
  } else { post({ t: "rec", v: false }); patchTransport({ recording: false }); }
}
function saveRecording() {
  if (!recorded.some((c) => c.length)) return;
  download(encodeWav(recorded, sampleRate()), `x32-mix-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}.wav`);
  recorded = [];
  say("Recording saved to your downloads as a WAV file.");
}

/** The talkback microphone. Also available as an input source. */
export async function openMic(): Promise<boolean> {
  if (micOn) return true;
  if (!(await ensureAudio()) || !ctx || !node) return false;
  micOn = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    ctx.createMediaStreamSource(stream).connect(node);
    return true;
  } catch {
    // Leave micOn set only on success, but do not retry on every state change.
    setTimeout(() => { micOn = false; }, 4000);
    setState((s) => ({ ...s, monitor: { ...s.monitor, talkA: false, talkB: false }, mix: s.mix.strips.some((x) => x.source === SRC_MIC) ? { ...s.mix, strips: s.mix.strips.map((x) => (x.source === SRC_MIC ? { ...x, source: 0 } : x)) } : s.mix }));
    say("No microphone: allow microphone access in the browser to use talkback.");
    return false;
  }
}
export async function talk(k: "talkA" | "talkB", on: boolean) {
  if (on && !(await openMic())) return;
  setState((s) => ({ ...s, monitor: { ...s.monitor, [k]: on } }));
}

const spectrum = new Float32Array(2048);
/** Spectrum of the selected strip, in dB per FFT bin. */
export function readSpectrum(): Float32Array | null {
  if (!rta) return null;
  rta.getFloatFrequencyData(spectrum);
  return spectrum;
}

/**
 * Loads audio files onto consecutive inputs. A true stereo file takes an odd/even pair, linked and
 * panned hard, as it would on the desk. Loading switches to the user's own bank, away from the demo band.
 */
export async function loadFiles(files: File[], at?: number) {
  const audio = files.filter((f) => f.type.startsWith("audio/") || f.type.startsWith("video/") || /\.(wav|mp3|m4a|aac|ogg|opus|flac|aiff?|webm)$/i.test(f.name));
  if (!audio.length) { say("Those files are not audio."); return; }
  if (!(await ensureAudio()) || !ctx) return;
  // A file dropped on a strip while the demo plays replaces that one demo stem; otherwise files go to the user's bank.
  if (getState().demo && at === undefined) { setBank(false); patchUi({ selected: 0, inLayer: 0 }); }
  const bank = getState().demo ? "demo" : "user";
  const failed: string[] = [];
  let slot = at ?? getState().sources.findIndex((s) => !s.loaded);
  let count = 0;
  for (const f of audio) {
    if (slot < 0 || slot > 31) { failed.push(`${f.name} (no free input)`); continue; }
    patchTransport({ busy: `Loading ${f.name}` });
    try {
      const buf = await ctx.decodeAudioData(await f.arrayBuffer());
      const l = buf.getChannelData(0).slice(), r = buf.numberOfChannels > 1 ? buf.getChannelData(1).slice() : null;
      const stereo = !!r && l.some((v, i) => i % 7 === 0 && Math.abs(v - r[i]) > 1e-3);
      if (stereo && slot % 2) slot++;
      if (slot > 31 || (stereo && slot > 30)) { failed.push(`${f.name} (no free input)`); continue; }
      const name = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 12) || `Track ${slot + 1}`;
      const put = (i: number, data: Float32Array, label: string, pan: number) => {
        post({ t: "track", bank, i, v: data }, [data.buffer as ArrayBuffer]);
        setState((s) => ({ ...s, sources: s.sources.map((x, k) => (k === i ? { label, type: "line", pad: 0, loaded: true } : x)) }));
        const cur = getState().mix.strips[i];
        editStrip(i, { source: i + 1, name: label, pan, link: stereo, gain: 0, phantom: false, lr: true, fader: at !== undefined && cur.fader > 0 ? cur.fader : 0.6 }, false);
      };
      if (stereo) { put(slot, l, name.slice(0, 10) + " L", -100); put(slot + 1, r!, name.slice(0, 10) + " R", 100); slot += 2; }
      else { put(slot, l, name, 0); slot += 1; }
      count++;
      if (at === undefined) while (slot < 32 && getState().sources[slot].loaded) slot++;
    } catch { failed.push(`${f.name} (cannot be decoded)`); }
  }
  patchTransport({ busy: "" });
  say(failed.length ? `Loaded ${count}. Skipped: ${failed.join(", ")}` : `Loaded ${count} file${count === 1 ? "" : "s"}. Faders are at -6 dB; press play.`);
}
export function clearTrack(i: number) {
  post({ t: "track", bank: getState().demo ? "demo" : "user", i, v: null });
  setState((s) => ({ ...s, sources: s.sources.map((x, k) => (k === i ? { label: `Input ${i + 1}`, type: "line", pad: 0, loaded: false } : x)) }));
}
