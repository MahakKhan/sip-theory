"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { lockScroll } from "@/lib/scroll";

/** The full-screen green shrinks until it is the label on the first cup. */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  const end = useCallback(() => {
    try { sessionStorage.setItem("sip-intro", "1"); } catch { /* private mode: it simply plays again */ }
    lockScroll(false);
    setGone(true);
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "done") { setGone(true); return; }
    lockScroll(true);
    const el = root.current!;
    const ctx = gsap.context(() => {
      const cup = document.querySelector<HTMLElement>('.cup[data-scene="0"]')!.getBoundingClientRect();
      const cx = cup.left + cup.width / 2, cy = cup.top + cup.height * 0.517, r = cup.width * 0.186;
      const mark = el.querySelector<HTMLElement>(".intro-mark")!;
      const m = mark.getBoundingClientRect();
      gsap.timeline({ onComplete: end })
        .from(".intro-mark span span", { yPercent: 110, duration: 0.7, stagger: 0.05, ease: "power3.out" }, 0.1)
        .to(mark, {
          x: cx - (m.left + m.width / 2), y: cy - (m.top + m.height / 2), scale: (r * 1.36) / m.width,
          duration: 0.95, ease: "power3.inOut",
        }, 1.15)
        .fromTo(el, { clipPath: `circle(150vmax at 50% 50%)` }, { clipPath: `circle(${r}px at ${cx}px ${cy}px)`, duration: 0.95, ease: "power3.inOut" }, 1.15)
        .to(el, { opacity: 0, duration: 0.25 }, 2.1);
    }, el);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") end(); };
    window.addEventListener("keydown", key);
    return () => { ctx.revert(); window.removeEventListener("keydown", key); lockScroll(false); };
  }, [end]);

  if (gone) return null;
  return (
    <div ref={root} className="intro">
      <div className="intro-mark" aria-label="Sip Theory">
        {["SIP", "THEORY"].map((w) => <span key={w} aria-hidden>{[...w].map((c, i) => <span key={i}>{c}</span>)}</span>)}
      </div>
      <button type="button" onClick={end}>Skip intro</button>
    </div>
  );
}
