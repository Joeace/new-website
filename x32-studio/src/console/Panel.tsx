import { useEffect, useRef, type ReactNode } from "react";
import { useHighlight } from "../training/session";

export type SectionId = "preamp" | "gate" | "dyn" | "eq" | "sends" | "main" | "usb" | "lcd" | "monitor" | "talk" | "inputs" | "inlayer" | "groups" | "grplayer" | "lr" | "scenes" | "assign" | "mutegrp" | "player";

/** A recessed block of the console. Training can point at one by id. */
export function Panel({ id, title, className = "", children }: { id: SectionId; title?: string; className?: string; children: ReactNode }) {
  const lit = useHighlight() === id;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { if (lit) ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); }, [lit]);
  return (
    <section ref={ref} className={`panel p-${id} ${className}${lit ? " lit" : ""}`} aria-label={title ?? id}>
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}
