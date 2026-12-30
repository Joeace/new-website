/** Shared data model. Plain JSON only: this crosses into the audio thread and into saved scenes. */

export type EqType = "lcut" | "lshv" | "peq" | "hshv" | "hcut";
export interface EqBand { type: EqType; f: number; g: number; q: number }

/** Where a bus send is picked up: after low cut, before the fader, after it, or as a unity-gain subgroup. */
export type Tap = "in" | "pre" | "post" | "grp";
export type Colour = "red" | "green" | "yellow" | "blue" | "magenta" | "cyan" | "white";

export interface Strip {
  name: string; colour: Colour;
  source: number;
  gain: number; phantom: boolean; phase: boolean;
  hpfOn: boolean; hpf: number;
  gateOn: boolean; gateThr: number; gateRange: number; gateAtt: number; gateHold: number; gateRel: number;
  compOn: boolean; compThr: number; compRatio: number; compKnee: number; compAtt: number; compRel: number; compMakeup: number;
  eqOn: boolean; eq: EqBand[];
  /** Fader and send levels are stored as travel, 0..1, using the X32 fader law. */
  fader: number; mute: boolean; pan: number;
  lr: boolean; mono: boolean; monoLevel: number;
  /** Inputs: 16 bus sends. Buses and mains: the first six are matrix sends. */
  sends: number[]; taps: Tap[];
  /** Bit masks. */
  dca: number; mg: number;
  solo: boolean; link: boolean;
}
export interface Dca { name: string; colour: Colour; fader: number; mute: boolean; solo: boolean }

export type FxType = "hall" | "plate" | "room" | "delay" | "chorus" | "flanger";
export interface FxSlot { type: FxType; p: number[]; source: number }

/** Everything a scene stores. */
export interface Mix { strips: Strip[]; dcas: Dca[]; mgs: boolean[]; fx: FxSlot[] }

/** What is plugged into each input socket. `pad` is how far below line level it arrives, in dB. */
export type SourceType = "dynamic" | "condenser" | "line";
export interface Source { label: string; type: SourceType; pad: number; loaded: boolean }

export interface Monitor {
  level: number; phones: number; listen: "speakers" | "phones";
  mono: boolean; dim: boolean;
  /** -1 = LR + M/C, otherwise a strip index. */
  source: number;
  soloMode: "pfl" | "afl";
  talkLevel: number; talkA: boolean; talkB: boolean;
}

/** Simulated problems injected by training: they sit in front of the preamp, like the real world does. */
export interface Fault {
  strip: number;
  kind: "resonance" | "hum" | "feedback";
  f: number; g: number; q: number;
  /** Feedback only: which bus or main strip the microphone is hearing. */
  from?: number;
}

export type LcdPage = "home" | "meters" | "routing" | "setup" | "library" | "effects" | "groups" | "utility" | "scenes" | "usb";

export interface Ui {
  selected: number; band: number; sendBank: number;
  inLayer: number; grpLayer: number; sof: boolean;
  page: LcdPage; tab: number; layer: number; lcdBig: boolean;
  /** 0-7 DCA, 8-13 mute group: the target being edited on the groups page. */
  groupTarget: number;
  assignSet: number; libIndex: number;
  message: string;
}
export interface Scene { name: string; mix: Mix; factory?: boolean }
export interface UserPreset { name: string; patch: Partial<Strip> }
export interface AssignSet { enc: string[]; btn: string[] }

export interface State {
  mix: Mix;
  monitor: Monitor;
  sources: Source[];
  faults: Fault[];
  ui: Ui;
  scenes: Scene[]; sceneCursor: number; sceneActive: number; undoMix: Mix | null;
  presets: UserPreset[];
  assign: AssignSet[];
  clipboard: Strip | null;
  transport: { ready: boolean; busy: string; playing: boolean; recording: boolean; loop: boolean };
  /** True while the demo band is on the inputs. The bank not in use waits in `other` with its own mix. */
  demo: boolean;
  other: { sources: Source[]; mix: Mix };
}

export const CH = 0, AUX = 32, FXR = 40, BUS = 48, MTX = 64, LR = 70, MONO = 71, STRIPS = 72;
export type Kind = "ch" | "aux" | "fxr" | "bus" | "mtx" | "lr" | "mono";
export function kindOf(i: number): Kind {
  return i < AUX ? "ch" : i < FXR ? "aux" : i < BUS ? "fxr" : i < MTX ? "bus" : i < LR ? "mtx" : i === LR ? "lr" : "mono";
}
/** Which processing blocks exist on each kind of strip. */
export function caps(i: number) {
  const k = kindOf(i);
  return {
    preamp: k === "ch" || k === "aux",
    gate: k === "ch",
    hpf: k === "ch",
    dyn: k !== "fxr" && k !== "aux",
    pan: k !== "mtx" && k !== "mono",
    toMains: k === "ch" || k === "aux" || k === "fxr" || k === "bus",
    sends: k === "mtx" ? 0 : k === "ch" || k === "aux" || k === "fxr" ? 16 : 6,
    link: k !== "lr" && k !== "mono",
    groups: k !== "lr" && k !== "mono" && k !== "mtx",
  };
}
export function stripTag(i: number): string {
  const k = kindOf(i);
  const n = (b: number) => String(i - b + 1).padStart(2, "0");
  switch (k) {
    case "ch": return "Ch " + n(CH);
    case "aux": return "Aux " + n(AUX);
    case "fxr": return `FX ${((i - FXR) >> 1) + 1}${(i - FXR) % 2 ? "R" : "L"}`;
    case "bus": return "Bus " + n(BUS);
    case "mtx": return "Mtx " + (i - MTX + 1);
    case "lr": return "Main LR";
    default: return "Main M/C";
  }
}

/** Input patch numbers. 1-32 are the track player. */
export const SRC_OFF = 0, SRC_MIC = 33, SRC_NOISE = 34, SRC_SINE = 35, SRC_COUNT = 36;

/** Meter block layout posted by the audio thread. */
export const M_STRIDE = 5; // input peak, pre-fader peak, post-fader peak, gate reduction dB, compressor reduction dB
export const M_EXTRA = STRIPS * M_STRIDE; // LR left, LR right, listen left, listen right, position (samples), length, solo active
export const M_SIZE = M_EXTRA + 7;
