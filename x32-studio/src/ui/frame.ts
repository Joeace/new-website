import { useEffect, useRef } from "react";

/** One animation loop shared by every meter and graph. */
const jobs = new Set<() => void>();
let running = false;
function tick() { jobs.forEach((j) => j()); if (jobs.size) requestAnimationFrame(tick); else running = false; }
export function useFrame(fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => { ref.current = fn; });
  useEffect(() => {
    const j = () => ref.current();
    jobs.add(j);
    if (!running) { running = true; requestAnimationFrame(tick); }
    return () => { jobs.delete(j); };
  }, []);
}
