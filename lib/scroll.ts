import type Lenis from "lenis";

/** The one Lenis instance, or null when smooth scrolling is off (reduced motion). */
let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => { lenis = l; };
export const lockScroll = (on: boolean) => { if (on) lenis?.stop(); else lenis?.start(); };

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.1 });
  else el.scrollIntoView();
}
