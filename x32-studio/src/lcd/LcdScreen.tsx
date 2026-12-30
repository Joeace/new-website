import { useEffect, useRef, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { patchUi, useStore } from "../model/store";
import { stripTag, type LcdPage } from "../model/types";
import { encoderLayers, TABS } from "./encoders";
import { Config, DynPage, EffectsPage, EqPage, GatePage, GroupsPage, Home, LibraryPage, MainPage, MeterPage, RoutingPage, ScenesPage, SendsPage, SetupPage, UsbPage, UtilityPage } from "./pages";

const HOME = [Home, Config, GatePage, DynPage, EqPage, SendsPage, MainPage];
const PAGE: Record<Exclude<LcdPage, "home">, ComponentType> = { meters: MeterPage, routing: RoutingPage, setup: SetupPage, library: LibraryPage, effects: EffectsPage, groups: GroupsPage, utility: UtilityPage, scenes: ScenesPage, usb: UsbPage };

function Screen({ big }: { big?: boolean }) {
  const s = useStore((x) => x);
  const { page, tab, selected: i, layer, message } = s.ui;
  const Body = page === "home" ? HOME[tab] : PAGE[page];
  const layers = encoderLayers(s), row = layers[Math.min(layer, layers.length - 1)];
  const scene = s.sceneActive >= 0 ? `${String(s.sceneActive + 1).padStart(2, "0")} ${s.scenes[s.sceneActive]?.name}` : "-- Unsaved mix";
  return (
    <div className="lcd" data-help="lcd">
      <header><b>{stripTag(i)}</b><span>{s.mix.strips[i].name}</span><em>{message || s.transport.busy || scene}</em><button type="button" aria-label={big ? "Close large screen" : "Enlarge screen"} onClick={() => patchUi({ lcdBig: !big })}>{big ? "✕" : "⤢"}</button></header>
      <nav>{TABS[page].map((t, k) => <button type="button" key={t} className={k === tab ? "on" : ""} onClick={() => patchUi({ tab: k, layer: 0 })}>{t}</button>)}{layers.length > 1 && <span>Layer {Math.min(layer, layers.length - 1) + 1}/{layers.length}</span>}</nav>
      <main><Body /></main>
      <footer>{row.map((e, k) => <div key={k} className={e ? "" : "none"}>{e && <><span>{e.label}</span><b>{e.spec.fmt(e.value)}</b></>}</div>)}</footer>
    </div>
  );
}
export function LcdScreen() {
  const big = useStore((s) => s.ui.lcdBig);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!big) return;
    ref.current?.focus();
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") patchUi({ lcdBig: false }); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [big]);
  const scale = typeof window === "undefined" ? 1 : Math.min(2.2, (window.innerWidth - 24) / 480, (window.innerHeight - 24) / 250);
  return <><Screen />{big && createPortal(<div className="lcd-pop" onClick={(e) => { if (e.target === e.currentTarget) patchUi({ lcdBig: false }); }}><div ref={ref} tabIndex={-1} role="dialog" aria-label="Mixer screen" style={{ width: 480 * scale, height: 250 * scale }}><div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: 480, height: 250 }}><Screen big /></div></div></div>, document.body)}</>;
}
