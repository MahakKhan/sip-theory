"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLAVOURS, cupSrc } from "@/lib/flavours";
import { signatureOf } from "@/lib/menu";
import { prefersReduced } from "@/lib/scroll";
import { useStore } from "@/lib/store";

const LINE = "Our theory is simple. A flavour is not a taste, it is a place. The cup stays the same so everything around it can change.";

export default function Story() {
  const root = useRef<HTMLElement>(null);
  const { selectProduct } = useStore();
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".story-line span", { opacity: 0.22 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".story-line", start: "top 80%", end: "bottom 45%", scrub: true } });
      gsap.fromTo(".parade button", { yPercent: (i) => 14 + (i % 3) * 16 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".parade", start: "top bottom", end: "center 55%", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} id="story" className="story" aria-labelledby="story-h">
      <h2 id="story-h" className="sr-only">Our story</h2>
      <p className="story-line" aria-label={LINE}>{LINE.split(" ").map((w, i) => <span key={i} aria-hidden>{w} </span>)}</p>
      <div className="parade">
        {FLAVOURS.map((f) => (
          <button key={f.id} type="button" onClick={() => selectProduct(signatureOf(f.id).id)} aria-label={`Go to ${signatureOf(f.id).name}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cupSrc(f.id)} alt="" width={760} height={1120} loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}
