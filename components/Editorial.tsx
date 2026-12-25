"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { spriteSize, spriteSrc, type FlavourId } from "@/lib/flavours";
import { prefersReduced } from "@/lib/scroll";

const NOTES: { f: FlavourId; main: number; extra: number; name: string; text: string }[] = [
  { f: "matcha", main: 1, extra: 4, name: "Green tea", text: "Ground to a powder so fine you drink the whole leaf. Whisk it, or it clumps." },
  { f: "caramel", main: 5, extra: 3, name: "Caramel", text: "Sugar taken almost too far. The bitterness at the edge is what makes coffee like it." },
  { f: "strawberry", main: 3, extra: 6, name: "Strawberry", text: "Crushed, not blended, so you still meet a piece of fruit halfway down." },
  { f: "mango", main: 4, extra: 3, name: "Passion fruit", text: "All acid and crunch. It stops the mango from going to sleep." },
  { f: "berry", main: 4, extra: 1, name: "Lavender", text: "A little reads as flowers. A lot reads as soap. We keep it to a little." },
  { f: "mocha", main: 1, extra: 4, name: "Dark chocolate", text: "Broken by hand and melted by the espresso, which is why the streaks never match." },
];

export default function Editorial() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".note").forEach((n, i) => {
        const st = { trigger: n, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo(n.querySelector(".note-main"), { y: 50, rotation: i % 2 ? 9 : -9 }, { y: -50, rotation: i % 2 ? -7 : 7, ease: "none", scrollTrigger: st });
        gsap.fromTo(n.querySelector(".note-extra"), { y: 130, rotation: -30 }, { y: -120, rotation: 40, ease: "none", scrollTrigger: st });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} id="ingredients" className="edit" aria-labelledby="edit-h">
      <h2 id="edit-h" className="big">What falls into the cup</h2>
      <div className="notes">
        {NOTES.map((n) => {
          const [w, h] = spriteSize(n.f, n.main), [ew, eh] = spriteSize(n.f, n.extra);
          return (
            <article key={n.f} className="note">
              <div className="note-art" aria-hidden>
                {/* eslint-disable @next/next/no-img-element */}
                <img className="note-main" src={spriteSrc(n.f, n.main)} alt="" width={w} height={h} loading="lazy" />
                <img className="note-extra" src={spriteSrc(n.f, n.extra)} alt="" width={ew} height={eh} loading="lazy" />
                {/* eslint-enable @next/next/no-img-element */}
              </div>
              <h3>{n.name}</h3>
              <p>{n.text}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
