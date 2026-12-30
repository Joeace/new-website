/**
 * The built-in band: 16 stems synthesised on load, so the console has something to mix with no downloads.
 * Eight bars at 100 BPM (Am F C G twice), written to loop seamlessly. Stems carry the faults real
 * microphones have: rumble, bleed, mud and uneven playing.
 */
export const BPM = 100;
const BEAT = 60 / BPM;
const BARS = 8;
export const DEMO_SECONDS = BARS * 4 * BEAT;

type Buf = Float32Array;
const TAU = Math.PI * 2;
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const ROOTS = [33, 29, 36, 31];

function rng(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
}

export class DemoBand {
  private n: number;
  constructor(private sr: number) { this.n = Math.round(DEMO_SECONDS * sr); }

  private hit(b: Buf, beat: number, secs: number, f: (t: number, i: number) => number) {
    const at = Math.round(beat * BEAT * this.sr), len = Math.round(secs * this.sr);
    for (let i = 0; i < len; i++) {
      const fade = i > len - 200 ? (len - i) / 200 : 1;
      b[(at + i) % this.n] += f(i / this.sr, i) * fade;
    }
  }
  private lowpass(b: Buf, f: number) { const k = 1 - Math.exp((-TAU * f) / this.sr); let y = 0; for (let p = 0; p < 2; p++) for (let i = 0; i < b.length; i++) { y += (b[i] - y) * k; if (p) b[i] = y; } }
  private highpass(b: Buf, f: number) { const k = 1 - Math.exp((-TAU * f) / this.sr); let y = 0; for (let i = 0; i < b.length; i++) { y += (b[i] - y) * k; b[i] -= y; } }
  private norm(b: Buf, peak: number) { let m = 1e-9; for (const v of b) m = Math.max(m, Math.abs(v)); const g = peak / m; for (let i = 0; i < b.length; i++) b[i] *= g; return b; }
  private add(b: Buf, src: Buf, g: number) { for (let i = 0; i < b.length; i++) b[i] += src[i] * g; }
  private rumble(b: Buf, g: number, seed: number) {
    const r = rng(seed); let a = 0, c = 0; const k = 1 - Math.exp((-TAU * 55) / this.sr);
    for (let i = 0; i < b.length; i++) { a += (r() - a) * k; c += (a - c) * k; b[i] += c * g * 12; }
  }

  private kick() {
    const b = new Float32Array(this.n), r = rng(1);
    const h = (at: number, v: number) => this.hit(b, at, 0.45, (t) => v * (Math.sin(TAU * (52 * t + (110 / 32) * (1 - Math.exp(-32 * t)))) * Math.exp(-t * 8) + 0.35 * Math.sin(TAU * 340 * t) * Math.exp(-t * 28) + 0.35 * r() * Math.exp(-t * 260)));
    for (let bar = 0; bar < BARS; bar++) { h(bar * 4, 1); h(bar * 4 + 2, 0.9); h(bar * 4 + 2.5, 0.7); if (bar % 2) h(bar * 4 + 3.75, 0.55); }
    return b;
  }
  private snare() {
    const b = new Float32Array(this.n), r = rng(2);
    const h = (at: number, v: number) => { let lp = 0; this.hit(b, at, 0.35, (t) => { const x = r(); lp += (x - lp) * 0.55; return v * (0.6 * Math.sin(TAU * (185 * t + 1.2 * (1 - Math.exp(-60 * t)))) * Math.exp(-t * 17) + 0.3 * Math.sin(TAU * 520 * t) * Math.exp(-t * 14) + 0.75 * lp * Math.exp(-t * 15)); }); };
    for (let bar = 0; bar < BARS; bar++) { h(bar * 4 + 1, bar % 3 === 1 ? 0.75 : 1); h(bar * 4 + 3, 0.92); if (bar % 4 === 1) h(bar * 4 + 2.25, 0.25); }
    for (let i = 0; i < 3; i++) h(31 + i * 0.25, 0.4 + i * 0.15);
    return b;
  }
  private hat() {
    const b = new Float32Array(this.n), r = rng(3);
    for (let e = 0; e < BARS * 8; e++) this.hit(b, e / 2, 0.16, (t) => (e % 2 ? 0.55 : 1) * r() * Math.exp(-t * (e % 8 === 7 ? 18 : 55)));
    this.highpass(b, 7000); this.highpass(b, 6000);
    return b;
  }
  private tom() {
    const b = new Float32Array(this.n);
    [[15, 150], [15.5, 120], [30, 150], [30.5, 150], [31, 120], [31.5, 95]].forEach(([at, f]) => this.hit(b, at, 0.7, (t) => Math.sin(TAU * (f * t + 1.1 * (1 - Math.exp(-22 * t)))) * Math.exp(-t * 6)));
    return b;
  }
  private crash() {
    const b = new Float32Array(this.n), r = rng(4);
    [0, 16].forEach((at) => this.hit(b, at, 2.8, (t) => r() * Math.exp(-t * 1.7)));
    this.highpass(b, 3500); return b;
  }
  private tambourine() {
    const b = new Float32Array(this.n), r = rng(5);
    for (let e = 0; e < BARS * 16; e++) this.hit(b, e / 4, 0.1, (t) => [1, 0.3, 0.55, 0.3][e % 4] * r() * (0.6 + 0.4 * Math.sin(TAU * 8200 * t)) * Math.exp(-t * 45));
    this.highpass(b, 5000); return b;
  }
  private bass() {
    const b = new Float32Array(this.n);
    for (let bar = 0; bar < BARS; bar++) {
      const root = ROOTS[bar % 4];
      [0, 1, 1.5, 2, 2.5, 3.5].forEach((at, i) => {
        const f = hz(root + (i === 5 ? 7 : 0)), v = [1, 0.6, 0.85, 1, 0.55, 0.8][i], d = [0.55, 0.26, 0.26, 0.28, 0.5, 0.28][i];
        this.hit(b, bar * 4 + at, d, (t) => {
          let s = 0;
          for (let h = 1; h < 12; h++) s += (Math.sin(TAU * f * h * t) / h) * Math.exp(-t * h * 1.6);
          return v * s * Math.min(1, t * 250) * Math.min(1, (d - t) * 60);
        });
      });
    }
    return b;
  }
  /** Karplus-Strong strums. */
  private guitar(seed: number, oct: number, spread: number) {
    const b = new Float32Array(this.n), r = rng(seed);
    for (let bar = 0; bar < BARS; bar++) for (const [at, v] of [[0, 1], [1.5, 0.7], [2, 0.8], [3, 0.65], [3.5, 0.75]]) {
      const c = CHORDS[bar % 4];
      [...c, c[0] + 12].forEach((note, k) => {
        const len = Math.round(this.sr / hz(note + oct)), ring = new Float32Array(len);
        for (let i = 0; i < len; i++) ring[i] = r();
        for (let i = 1; i < len; i++) ring[i] = 0.5 * ring[i] + 0.5 * ring[i - 1];
        let p = 0;
        this.hit(b, bar * 4 + at + k * spread, 0.85, (t) => { const y = ring[p], q = (p + 1) % len; ring[p] = 0.4985 * (y + ring[q]); p = q; return v * y * Math.exp(-t * 1.6); });
      });
    }
    return b;
  }
  private keys() {
    const b = new Float32Array(this.n);
    for (let bar = 0; bar < BARS; bar++) for (const [at, d] of [[0, 1.6], [2.5, 0.9]]) CHORDS[bar % 4].forEach((note, k) => {
      const f = hz(note + (k === 0 ? 0 : 12));
      this.hit(b, bar * 4 + at, d, (t) => Math.sin(TAU * f * t + 1.6 * Math.exp(-t * 5) * Math.sin(TAU * f * t) + 0.5 * Math.exp(-t * 18) * Math.sin(TAU * f * 7 * t)) * Math.exp(-t * 1.7) * Math.min(1, (d - t) * 25));
      this.hit(b, bar * 4 + at, d, (t) => 0.35 * Math.sin(TAU * (f / 2) * t) * Math.exp(-t * 2) * Math.min(1, (d - t) * 25)); // mud
    });
    return b;
  }
  private padSynth() {
    const b = new Float32Array(this.n);
    for (let bar = 0; bar < BARS; bar++) for (const note of CHORDS[bar % 4]) for (const det of [-0.08, 0.07]) {
      const f = hz(note + 12 + det), d = 4 * BEAT + 0.35;
      this.hit(b, bar * 4, d, (t) => { let s = 0; for (let h = 1; h < 7; h++) s += Math.sin(TAU * f * h * t + h) / (h * h * 0.8); return s * Math.min(1, t * 3) * Math.min(1, (d - t) * 3); });
    }
    return b;
  }
  /** A formant-synthesised singer: harmonics of the note shaped by gliding vowel resonances. */
  private voice(notes: [at: number, len: number, midi: number, vowel: number, vel: number][], seed: number, shift = 1) {
    const V: number[][] = [[730, 1090, 2440], [530, 1840, 2480], [300, 2250, 3000], [570, 840, 2410], [320, 870, 2240]];
    const b = new Float32Array(this.n), r = rng(seed);
    for (const [at, len, midi, vowel, vel] of notes) {
      const f0 = hz(midi), d = len * BEAT, A = V[vowel], B = V[(vowel + 1) % V.length];
      const H = Math.min(28, Math.floor(6000 / f0));
      const amp = new Float32Array(H + 1);
      let ph = 0, br = 0;
      this.hit(b, at, d, (t, i) => {
        if (i % 256 === 0) {
          const x = Math.min(1, (t / d) * 1.2) * 0.6;
          for (let h = 1; h <= H; h++) {
            const f = f0 * h; let g = 0;
            for (let k = 0; k < 3; k++) { const F = (A[k] + (B[k] - A[k]) * x) * shift, bw = 80 + k * 50; g += [1, 0.7, 0.35][k] / (1 + ((f - F) / bw) ** 2); }
            amp[h] = (g + 0.02) / Math.pow(h, 0.55);
          }
        }
        const vib = 1 + 0.007 * Math.sin(TAU * 5.3 * t) * Math.min(1, t * 2.2) - 0.03 * Math.exp(-t * 22);
        ph += (TAU * f0 * vib) / this.sr;
        let s = 0;
        for (let h = 1; h <= H; h++) s += amp[h] * Math.sin(ph * h);
        const n = r(); br += (n - br) * 0.5;
        return vel * (s + 0.12 * (n - br) * (0.3 + Math.exp(-t * 14) * 3)) * Math.min(1, t * 35) * Math.min(1, (d - t) * 14);
      });
    }
    return b;
  }
  private lead() {
    const n: [number, number, number, number, number][] = [
      [0.5, 0.5, 69, 0, 0.55], [1, 0.9, 72, 1, 0.8], [2, 1.4, 71, 2, 1], [3.5, 0.5, 69, 3, 0.4],
      [4.5, 0.5, 69, 0, 0.45], [5, 0.9, 72, 4, 0.7], [6, 1.7, 69, 0, 0.95],
      [8.5, 0.5, 67, 1, 0.35], [9, 0.9, 72, 0, 0.7], [10, 1.2, 74, 2, 1], [11.25, 0.7, 72, 3, 0.6],
      [12, 2.6, 71, 0, 0.9],
      [16.5, 0.5, 72, 0, 0.5], [17, 0.9, 76, 1, 1], [18, 1.4, 74, 2, 0.9], [19.5, 0.5, 72, 3, 0.4],
      [20.5, 0.5, 72, 0, 0.4], [21, 0.9, 76, 4, 0.85], [22, 1.7, 72, 0, 0.7],
      [24.5, 0.5, 67, 1, 0.3], [25, 0.9, 72, 0, 0.65], [26, 1.8, 76, 0, 1], [28, 3, 74, 1, 0.8],
    ];
    return this.voice(n, 11);
  }
  private backing(top: boolean) {
    const n: [number, number, number, number, number][] = [];
    for (let bar = 4; bar < 8; bar++) { const c = CHORDS[bar % 4]; n.push([bar * 4 + 1, 1.4, c[top ? 2 : 1] + 12, 0, 0.9], [bar * 4 + 2.5, 1.3, c[top ? 2 : 1] + 12, 3, 0.7]); }
    for (const bar of [1, 3]) n.push([bar * 4 + 2, 1.8, CHORDS[bar][top ? 2 : 1] + 12, 4, 0.5]);
    return this.voice(n, top ? 13 : 12, top ? 1.08 : 0.94);
  }
  private click() {
    const b = new Float32Array(this.n);
    for (let e = 0; e < BARS * 4; e++) this.hit(b, e, 0.03, (t) => Math.sin(TAU * (e % 4 ? 1000 : 1500) * t) * Math.exp(-t * 120));
    return b;
  }

  /** Renders every stem, yielding between them so the page stays responsive. */
  async render(progress: (done: number, total: number) => void): Promise<Buf[]> {
    const jobs = [() => this.kick(), () => this.snare(), () => this.hat(), () => this.tom(), () => this.crash(), () => this.tambourine(), () => this.bass(), () => this.guitar(21, 0, 0.02), () => this.guitar(22, 0, 0.026), () => this.keys(), () => this.padSynth(), () => this.lead(), () => this.backing(false), () => this.backing(true), () => this.click()];
    const out: Buf[] = [];
    for (const j of jobs) { out.push(this.norm(j(), 1)); progress(out.length, jobs.length); await new Promise((r) => setTimeout(r)); }
    const [kick, snare, hat, tom, crash, tamb, bass, gl, gr, keys, pad, vox, bv1, bv2, click] = out;
    const mixOf = (...p: [Buf, number][]) => { const b = new Float32Array(this.n); p.forEach(([s, g]) => this.add(b, s, g)); return b; };
    const ohl = mixOf([crash, 0.8], [hat, 0.45], [snare, 0.4], [kick, 0.15], [tom, 0.2], [tamb, 0.1]);
    const ohr = mixOf([crash, 0.65], [hat, 0.2], [snare, 0.45], [kick, 0.15], [tom, 0.45], [tamb, 0.2]);
    const k = mixOf([kick, 1], [snare, 0.02], [bass, 0.015]);
    const sn = mixOf([snare, 1], [hat, 0.035], [kick, 0.02]);
    const h = mixOf([hat, 1], [snare, 0.08]); this.rumble(h, 0.06, 31);
    const tm = mixOf([tom, 1], [snare, 0.025], [kick, 0.02]);
    const tb = mixOf([tamb, 1], [snare, 0.04]);
    this.lowpass(gl, 5200); this.lowpass(gr, 4600);
    const lead = mixOf([vox, 1], [snare, 0.012], [hat, 0.006], [gl, 0.012]); this.rumble(lead, 0.09, 33);
    const b1 = mixOf([bv1, 1], [snare, 0.02]); this.rumble(b1, 0.07, 34);
    const b2 = mixOf([bv2, 1], [snare, 0.02]); this.rumble(b2, 0.07, 35);
    this.rumble(ohl, 0.03, 36); this.rumble(ohr, 0.03, 37);
    return [k, sn, h, tm, ohl, ohr, bass, tb, gl, gr, keys, pad, lead, b1, b2, click].map((b) => this.norm(b, 0.4)); // about -8 dBFS peaks
  }
}
