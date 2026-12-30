/// <reference lib="webworker" />
/** AudioWorklet shell around the mixer core. */
import { MixerCore, type CoreMsg } from "../dsp/core";

declare const sampleRate: number;
declare class AudioWorkletProcessor { readonly port: MessagePort; }
declare function registerProcessor(name: string, ctor: unknown): void;

const METER_BLOCKS = 10; // about 37 updates a second at 48 kHz
const REC_BLOCKS = 32;

class X32Processor extends AudioWorkletProcessor {
  private core = new MixerCore(sampleRate);
  private blocks = 0;
  private rec = new Float32Array(REC_BLOCKS * 128 * 2);
  private recAt = 0;
  constructor() {
    super();
    this.port.onmessage = (e: MessageEvent<CoreMsg>) => {
      this.core.handle(e.data);
      if (e.data.t === "rec" && !e.data.v) this.flush(true);
    };
  }
  private flush(last: boolean) {
    this.port.postMessage({ t: "rec", v: this.rec.slice(0, this.recAt * 2), last });
    this.recAt = 0;
  }
  process(inputs: Float32Array[][], outputs: Float32Array[][]) {
    const [out, main, rta] = outputs;
    this.core.process(inputs[0]?.[0], out[0], out[1], main[0], main[1], rta[0]);
    if (this.core.recording) {
      for (let i = 0; i < 128; i++) { this.rec[(this.recAt + i) * 2] = main[0][i]; this.rec[(this.recAt + i) * 2 + 1] = main[1][i]; }
      this.recAt += 128;
      if (this.recAt >= REC_BLOCKS * 128) this.flush(false);
    }
    if (++this.blocks >= METER_BLOCKS) {
      this.blocks = 0;
      const m = this.core.readMeters();
      this.port.postMessage({ t: "meters", v: m }, [m.buffer]);
    }
    if (this.core.ended) { this.core.ended = false; this.port.postMessage({ t: "ended" }); }
    return true;
  }
}
registerProcessor("x32-mixer", X32Processor);
