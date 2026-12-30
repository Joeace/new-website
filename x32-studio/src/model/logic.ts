/** Pure rules shared by the audio core, the interface and the training checks. */
import { BUS, LR, SRC_MIC, SRC_OFF, STRIPS, type Mix, type Source, type State, type Strip } from "./types";
import { dbToGain, faderDb, faderGain } from "./laws";
import { eqDb, hpfDb } from "../dsp/biquad";

export const has = (mask: number, bit: number) => (mask & (1 << bit)) !== 0;

export function dcaDb(m: Mix, s: Strip): number {
  let db = 0;
  m.dcas.forEach((d, b) => { if (has(s.dca, b)) db += faderDb(d.fader); });
  return db;
}
/** Why a strip is silent, or null. A strip can be muted by its own key, a DCA or a mute group. */
export function muteReason(m: Mix, s: Strip): string | null {
  if (s.mute) return "Muted";
  for (let b = 0; b < 8; b++) if (has(s.dca, b) && m.dcas[b].mute) return `Muted by DCA ${b + 1}`;
  for (let b = 0; b < 6; b++) if (has(s.mg, b) && m.mgs[b]) return `Muted by group ${b + 1}`;
  return null;
}
export const stripGain = (m: Mix, s: Strip) => (muteReason(m, s) ? 0 : faderGain(s.fader) * dbToGain(dcaDb(m, s)));

export function soloed(m: Mix, i: number): boolean {
  const s = m.strips[i];
  return s.solo || m.dcas.some((d, b) => d.solo && has(s.dca, b));
}
export const anySolo = (m: Mix) => m.strips.some((s) => s.solo) || m.dcas.some((d) => d.solo);

/** Gain in dB between what is plugged in and the preamp output. -Infinity when a condenser has no phantom power. */
export function preampDb(s: Strip, sources: Source[]): number {
  if (s.source === SRC_OFF) return -Infinity;
  if (s.source >= SRC_MIC) return s.gain;
  const src = sources[s.source - 1];
  if (src.type === "condenser" && !s.phantom) return -Infinity;
  return s.gain - src.pad;
}
/** Linear response of a strip's filters at one frequency, in dB. */
export const toneDb = (s: Strip, f: number) => (s.hpfOn ? hpfDb(s.hpf, f) : 0) + (s.eqOn ? eqDb(s.eq, f) : 0);

/** Microphone to loudspeaker gain at one frequency: preamp, tone, send or fader, then the output's own tone and fader. */
export function loopDb(st: Pick<State, "mix" | "sources">, strip: number, out: number, f: number): number {
  const { mix, sources } = st;
  const s = mix.strips[strip], o = mix.strips[out];
  if (muteReason(mix, s) || muteReason(mix, o)) return -Infinity;
  const post = faderDb(s.fader) + dcaDb(mix, s);
  let path: number;
  if (out === LR) path = s.lr ? post - 3 : -Infinity;
  else {
    const b = out - BUS, tap = s.taps[b];
    path = tap === "grp" ? post : faderDb(s.sends[b]) + (tap === "post" ? post : 0);
  }
  return preampDb(s, sources) + toneDb(s, f) + (s.compOn ? s.compMakeup : 0) + path + toneDb(o, f) + (o.compOn ? o.compMakeup : 0) + faderDb(o.fader) + dcaDb(mix, o);
}
export const allStrips = Array.from({ length: STRIPS }, (_, i) => i);
