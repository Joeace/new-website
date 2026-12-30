import { useMemo, useRef } from "react";
import { meters, readSpectrum, sampleRate } from "../audio/engine";
import { bandDb, eqDb, hpfDb } from "../dsp/biquad";
import { SPEC, fromPos, toPos } from "../model/laws";
import { caps, type Strip } from "../model/types";
import { editBand, patchUi } from "../model/store";
import { useFrame } from "../ui/frame";
import { touch } from "../ui/readout";

const FREQS = Array.from({ length: 160 }, (_, i) => 20 * Math.pow(1000, i / 159));
const X = (f: number, w: number) => (Math.log(f / 20) / Math.log(1000)) * w;
const R = 18; // dB shown each side of zero
const Y = (db: number, h: number) => h / 2 - (Math.max(-R - 2, Math.min(R + 2, db)) / R) * (h / 2);
const line = (f: (hz: number) => number, w: number, h: number) => "M" + FREQS.map((x) => `${X(x, w).toFixed(1)} ${Y(f(x), h).toFixed(1)}`).join("L");
const GRID = [50, 100, 200, 500, 1000, 2000, 5000, 10000];

/** Live spectrum of the selected strip, drawn behind the curve. */
export function Spectrum({ w, h, className = "" }: { w: number; h: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useFrame(() => {
    const g = ref.current?.getContext("2d"), d = readSpectrum();
    if (!g || !d) return;
    g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, w, h);
    g.fillStyle = "#123a63";
    const bins = 60, hz = sampleRate() / 4096;
    for (let b = 0; b < bins; b++) {
      const f0 = 20 * Math.pow(1000, b / bins), f1 = 20 * Math.pow(1000, (b + 1) / bins);
      let m = -200;
      for (let k = Math.max(1, Math.floor(f0 / hz)); k <= Math.min(2047, Math.max(Math.floor(f0 / hz) + 1, Math.floor(f1 / hz))); k++) m = Math.max(m, d[k]);
      const v = Math.max(0, Math.min(1, (m + 95) / 75)) * h;
      g.fillRect((b / bins) * w, h - v, w / bins - 1, v);
    }
  });
  return <canvas ref={ref} className={className} width={w * 2} height={h * 2} style={{ width: w, height: h }} aria-hidden />;
}

export function EqGraph({ s, i, w, h, edit, band = -1, rta }: { s: Strip; i: number; w: number; h: number; edit?: boolean; band?: number; rta?: boolean }) {
  const cut = s.hpfOn && caps(i).hpf;
  const total = useMemo(() => line((f) => (s.eqOn ? eqDb(s.eq, f) : 0) + (cut ? hpfDb(s.hpf, f) : 0), w, h), [s.eq, s.eqOn, s.hpf, cut, w, h]);
  const one = useMemo(() => (band >= 0 && s.eqOn ? line((f) => bandDb(s.eq[band], f), w, h) + `L${w} ${h / 2}L0 ${h / 2}Z` : ""), [s.eq, s.eqOn, band, w, h]);
  const drag = (b: number) => (e: React.PointerEvent<SVGCircleElement>) => {
    if (!(e.buttons & 1)) return;
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const f = fromPos(SPEC.eqF, (e.clientX - box.left) / box.width);
    const g = fromPos(SPEC.eqG, toPos(SPEC.eqG, (0.5 - (e.clientY - box.top) / box.height) * 2 * R));
    touch(`EQ ${SPEC.eqF.fmt(f)}`, SPEC.eqG.fmt(g));
    editBand(i, b, { f, g });
  };
  return (
    <div className="eq-graph" style={{ width: w, height: h }}>
      {rta && <Spectrum w={w} h={h} />}
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h}>
        {GRID.map((f) => <path key={f} d={`M${X(f, w)} 0V${h}`} className="grid" />)}
        {[-12, -6, 0, 6, 12].map((d) => <path key={d} d={`M0 ${Y(d, h)}H${w}`} className={d ? "grid" : "grid zero"} />)}
        {edit && GRID.filter((_, k) => k % 2).map((f) => <text key={f} x={X(f, w) + 2} y={h - 3}>{f >= 1000 ? f / 1000 + "k" : f}</text>)}
        {one && <path d={one} className="band" />}
        <path d={total} className={`curve${s.eqOn ? "" : " off"}`} />
        {edit && s.eq.map((e, b) => <circle key={b} cx={X(e.f, w)} cy={Y(e.type === "lcut" || e.type === "hcut" ? 0 : e.g, h)} r={b === band ? 7 : 5.5} className={b === band ? "node on" : "node"} onPointerDown={(ev) => { ev.currentTarget.setPointerCapture(ev.pointerId); patchUi({ band: b }); }} onPointerMove={drag(b)} />)}
      </svg>
    </div>
  );
}

/** Input against output for gate or compressor, with a dot at the live level. */
export function DynGraph({ s, i, kind, size }: { s: Strip; i: number; kind: "gate" | "comp"; size: number }) {
  const dot = useRef<SVGCircleElement>(null);
  const fn = (x: number) => {
    if (kind === "gate") return s.gateOn && x < s.gateThr ? x - s.gateRange : x;
    if (!s.compOn) return x;
    const k = s.compKnee * 3, o = x - s.compThr, sl = 1 - 1 / s.compRatio;
    return x - (o >= k / 2 ? o * sl : o > -k / 2 ? (sl * (o + k / 2) ** 2) / (2 * k) : 0) + s.compMakeup;
  };
  const px = (d: number) => ((d + 60) / 60) * size, py = (d: number) => size - ((Math.max(-60, d) + 60) / 60) * size;
  const path = "M" + Array.from({ length: 61 }, (_, k) => `${px(k - 60).toFixed(1)} ${py(fn(k - 60)).toFixed(1)}`).join("L");
  useFrame(() => {
    const x = Math.max(-60, Math.min(0, meters.get(i, "in")));
    dot.current?.setAttribute("cx", String(px(x)));
    dot.current?.setAttribute("cy", String(py(fn(x))));
  });
  const thr = kind === "gate" ? s.gateThr : s.compThr;
  return (
    <svg className="dyn-graph" viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden>
      {[-48, -36, -24, -12].map((d) => <path key={d} d={`M${px(d)} 0V${size}M0 ${py(d)}H${size}`} className="grid" />)}
      <path d={`M0 ${size}L${size} 0`} className="grid zero" />
      <path d={`M${px(thr)} 0V${size}`} className="thr" />
      <path d={path} className="curve" />
      <circle ref={dot} r="4" className="live" />
    </svg>
  );
}

/** Horizontal level bar for the LCD. */
export function Bar({ read, max = 0, min = -60, reverse, className = "" }: { read: () => number; max?: number; min?: number; reverse?: boolean; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useFrame(() => { if (ref.current) { const off = `${(1 - Math.max(0, Math.min(1, (read() - min) / (max - min)))) * 100}%`; ref.current.style.clipPath = className.includes("up") ? `inset(${off} 0 0)` : reverse ? `inset(0 0 0 ${off})` : `inset(0 ${off} 0 0)`; } });
  return <span className={`bar ${className}`}><i ref={ref} /></span>;
}
