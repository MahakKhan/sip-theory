"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { FLAVOURS, MOTION, cupSrc, spriteSize, spriteSrc, type Flavour, type Particle } from "@/lib/flavours";
import { SIZES, money, unitPrice } from "@/lib/menu";
import { prefersReduced, scrollToId } from "@/lib/scroll";
import { useStore } from "@/lib/store";

const N = FLAVOURS.length;
const wrap = (i: number) => ((i % N) + N) % N;
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Shortest way round the circle; ties go forwards. */
const direction = (from: number, to: number) => (wrap(to - from) <= N / 2 ? 1 : -1);

const themeVars = (f: Flavour) => ({ "--ink": f.ink, "--bg": f.bg });

function Sprite({ f, p }: { f: Flavour; p: Particle }) {
  const [w, h] = spriteSize(f.id, p.sprite);
  return (
    <div
      className="pt" data-depth={p.depth} data-speed={p.speed} data-rot={p.rot}
      data-slot={p.mobile ?? "none"}
      style={{ "--x": `${p.x}%`, "--y": `${p.y}%`, "--s": p.size, "--r": h / w } as CSSProperties}
    >
      <div className="pt-par">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={spriteSrc(f.id, p.sprite)} alt="" width={w} height={h} draggable={false} decoding="async"
          style={{ rotate: `${p.rot}deg`, filter: p.blur ? `blur(${p.blur}px)` : undefined }}
        />
      </div>
    </div>
  );
}

export default function Hero() {
  const store = useStore();
  const { active, product, options, productFor } = store;
  const latest = useRef(store);
  latest.current = store;

  const stage = useRef<HTMLElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  // the first universe and its neighbours load at once, the rest when the browser is idle
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0, 1, N - 1]));
  const loadedRef = useRef(loaded);
  loadedRef.current = loaded;

  const cur = useRef(0);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const busy = useRef(false);
  const queued = useRef<number | null>(null);
  const floats = useRef<Map<number, gsap.core.Timeline>>(new Map());

  const q = useCallback((sel: string) => gsap.utils.toArray<HTMLElement>(sel, stage.current!), []);

  const ensure = useCallback(async (i: number) => {
    if (!loadedRef.current.has(i)) flushSync(() => setLoaded((s) => new Set(s).add(i)));
    const imgs = q(`[data-scene="${i}"] img`) as HTMLImageElement[];
    const ready = Promise.all(imgs.map((m) => m.decode().catch(() => undefined)));
    await Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]);
  }, [q]);

  /** One timeline moves everything: backdrop, word, cup, ingredients, copy and interface colour. */
  const build = useCallback((from: number, to: number, dir: number) => {
    const el = stage.current!;
    const vw = el.clientWidth;
    const A = FLAVOURS[from], B = FLAVOURS[to];
    const out = (s: string) => q(`${s}[data-scene="${from}"]`);
    const inn = (s: string) => q(`${s}[data-scene="${to}"]`);
    const t = gsap.timeline({ paused: true, defaults: { duration: 1, ease: "none", force3D: true } });
    const chrome = [el, document.getElementById("site-header")].filter(Boolean);

    t.set(q(`[data-scene="${to}"]`), { autoAlpha: 1 }, 0);
    t.set(inn(".bg"), { zIndex: 2 }, 0).set(out(".bg"), { zIndex: 1 }, 0);
    t.fromTo(chrome, themeVars(A), { ...themeVars(B), duration: 0.4, immediateRender: false }, 0.35);

    if (prefersReduced()) {
      t.fromTo(inn(".bg"), { opacity: 0, clipPath: "none" }, { opacity: 1 }, 0);
      t.fromTo([...inn(".cup"), ...inn(".pts"), ...inn(".copy")], { opacity: 0 }, { opacity: 1 }, 0);
      t.fromTo([...out(".cup"), ...out(".pts"), ...out(".copy")], { opacity: 1 }, { opacity: 0 }, 0);
      return t;
    }

    // backdrop: a slanted edge sweeps in from the side the new flavour arrives from
    const wipe = dir > 0
      ? ["polygon(118% 0%, 240% 0%, 240% 100%, 100% 100%)", "polygon(0% 0%, 240% 0%, 240% 100%, -18% 100%)"]
      : ["polygon(-140% 0%, 0% 0%, -18% 100%, -140% 100%)", "polygon(-140% 0%, 118% 0%, 100% 100%, -140% 100%)"];
    t.fromTo(inn(".bg"), { clipPath: wipe[0] }, { clipPath: wipe[1], duration: 0.92 }, 0.04);

    // type: the old word slides under the wipe while the new letters rise through their mask
    t.fromTo(out(".word"), { xPercent: 0 }, { xPercent: -26 * dir }, 0);
    t.fromTo(inn(".word"), { xPercent: 30 * dir }, { xPercent: 0, ease: "power1.out" }, 0);
    t.fromTo(q(`.word[data-scene="${to}"] .ch`), { yPercent: 108 },
      { yPercent: 0, duration: 0.5, ease: "power2.out", stagger: { amount: 0.24, from: dir > 0 ? "start" : "end" } }, 0.24);

    // cups
    t.fromTo(out(".cup"), { x: 0, rotation: 0, scale: 1 }, { x: -vw * 0.82 * dir, rotation: -13 * dir, scale: 0.86, duration: 0.86 }, 0);
    t.fromTo(inn(".cup"), { x: vw * 0.82 * dir, rotation: 13 * dir, scale: 0.86 }, { x: 0, rotation: 0, scale: 1, duration: 0.86, ease: "power1.out" }, 0.14);

    // ingredients: near ones travel further and faster than far ones
    const travel = (d: HTMLElement) => vw * (0.72 + Number(d.dataset.depth) * 0.34) * Number(d.dataset.speed);
    const parts = (i: number) => q(`.pts[data-scene="${i}"] .pt`);
    parts(from).forEach((d) => {
      const s = Number(d.dataset.speed);
      t.fromTo(d, { x: 0, y: 0, rotation: 0 }, { x: -travel(d) * dir, y: (s - 1) * 90, rotation: -30 * s * dir, duration: 0.9 }, 0);
    });
    parts(to).forEach((d, k) => {
      const s = Number(d.dataset.speed);
      t.fromTo(d, { x: travel(d) * dir, y: (1 - s) * 90, rotation: 36 * s * dir },
        { x: 0, y: 0, rotation: 0, duration: 0.8, ease: "power2.out" }, 0.1 + (k % 5) * 0.022);
    });

    // the order controls step aside while a cup passes behind them
    t.fromTo(q(".order"), { opacity: 1 }, { opacity: 0, duration: 0.16 }, 0.04);
    t.fromTo(q(".order"), { opacity: 0 }, { opacity: 1, duration: 0.2, immediateRender: false }, 0.78);

    // product story
    t.fromTo(q(`.copy[data-scene="${from}"] .ln`), { yPercent: 0, opacity: 1 }, { yPercent: -105, opacity: 0, duration: 0.3, stagger: 0.03 }, 0);
    t.fromTo(q(`.copy[data-scene="${to}"] .ln`), { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.36, stagger: 0.05, ease: "power2.out" }, 0.52);
    return t;
  }, [q]);

  const land = useCallback((i: number) => {
    FLAVOURS.forEach((_, k) => { if (k !== i) { gsap.set(q(`[data-scene="${k}"]`), { autoAlpha: 0 }); floats.current.get(k)?.pause(); } });
    gsap.set(q(`.bg[data-scene="${i}"]`), { clipPath: "none" });
    cur.current = i;
    tl.current?.kill();
    tl.current = null;
    busy.current = false;
  }, [q]);

  const cancel = useCallback(() => {
    const t = tl.current;
    if (!t) return;
    t.progress(0).kill();
    land(cur.current);
  }, [land]);

  /** Play the current timeline to the end from wherever it is, then settle. */
  const finish = useCallback((to: number, duration: number, ease: string) => {
    busy.current = true;
    latest.current.commitFlavour(to);
    gsap.to(tl.current!, {
      progress: 1, duration, ease,
      onComplete: () => {
        land(to);
        const next = queued.current;
        queued.current = null;
        if (next !== null && next !== to) goRef.current(next);
      },
    });
  }, [land]);

  const go = useCallback(async (to: number, dir?: number) => {
    to = wrap(to);
    if (busy.current) { queued.current = to; return; }
    if (to === cur.current) return;
    busy.current = true;
    await ensure(to);
    if (!stage.current) return;
    floats.current.get(to)?.play();
    tl.current = build(cur.current, to, dir ?? direction(cur.current, to));
    finish(to, prefersReduced() ? MOTION.reduced : MOTION.swipe, "power2.inOut");
  }, [build, ensure, finish]);
  const goRef = useRef(go);
  goRef.current = go;

  const step = useCallback((d: 1 | -1) => {
    const base = busy.current ? (queued.current ?? latest.current.active) : cur.current;
    goRef.current(base + d, d);
  }, []);

  // initial state, idle loading
  useIsoLayout(() => {
    FLAVOURS.forEach((f, i) => gsap.set(q(`[data-scene="${i}"]`), { autoAlpha: i === cur.current ? 1 : 0 }));
    const all = () => setLoaded(new Set(FLAVOURS.map((_, i) => i)));
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle ? window.requestIdleCallback(all, { timeout: 4000 }) : window.setTimeout(all, 2500);
    return () => { if (idle) window.cancelIdleCallback(id); else clearTimeout(id); };
  }, [q]);

  // floating: one repeating timeline per universe, only the visible one runs
  useEffect(() => {
    if (prefersReduced()) return;
    const map = floats.current;
    loaded.forEach((i) => {
      if (map.has(i)) return;
      const t = gsap.timeline({ paused: true });
      q(`.pts[data-scene="${i}"] img`).forEach((m, k) => {
        const host = m.closest<HTMLElement>(".pt")!;
        const s = Number(host.dataset.speed);
        t.fromTo(m, { y: -7 * s, rotation: -3.5 * s }, {
          y: 9 * s, rotation: 4 * s, duration: (2.6 + ((k * 7) % 5) * 0.45) / s, ease: "sine.inOut", yoyo: true, repeat: -1,
        }, 0);
      });
      t.fromTo(q(`.cup[data-scene="${i}"] .cup-float`), { y: -7 }, { y: 8, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);
      t.fromTo(q(`.cup[data-scene="${i}"] .cup-shadow`), { scale: 0.94, opacity: 0.42 }, { scale: 1.04, opacity: 0.6, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);
      t.time(1.3);
      map.set(i, t);
      if (i === cur.current) t.play();
    });
  }, [loaded, q]);
  useEffect(() => () => { floats.current.forEach((t) => t.kill()); floats.current.clear(); tl.current?.kill(); }, []);

  // pointer parallax + pausing when the hero is off screen
  useEffect(() => {
    const el = stage.current!;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      const t = floats.current.get(cur.current);
      if (visible) t?.play(); else t?.pause();
    });
    io.observe(el);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || prefersReduced()) return () => io.disconnect();

    const target = { x: 0, y: 0 }, now = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const tick = () => {
      if (!visible) return;
      const dx = target.x - now.x, dy = target.y - now.y;
      if (Math.abs(dx) + Math.abs(dy) < 0.0015) return;
      now.x += dx * 0.07; now.y += dy * 0.07;
      // depth layers read these three pairs, so one write moves every ingredient
      MOTION.parallax.forEach((a, d) => {
        el.style.setProperty(`--px${d}`, `${(-now.x * a).toFixed(2)}px`);
        el.style.setProperty(`--py${d}`, `${(-now.y * a * 0.7).toFixed(2)}px`);
      });
      el.style.setProperty("--tx", `${(now.x * 6).toFixed(2)}deg`);
      el.style.setProperty("--ty", `${(-now.y * 4).toFixed(2)}deg`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    gsap.ticker.add(tick);
    return () => { io.disconnect(); window.removeEventListener("pointermove", move); gsap.ticker.remove(tick); };
  }, []);

  // drag and swipe: the finger scrubs the same master timeline the arrows play
  useEffect(() => {
    gsap.registerPlugin(Draggable);
    const proxy = document.createElement("div");
    let dir = 0, to = 0, lastX = 0, lastT = 0, v = 0;
    const [drag] = Draggable.create(proxy, {
      type: "x", trigger: surface.current!, minimumMovement: 6, allowContextMenu: true, zIndexBoost: false, cursor: "grab", activeCursor: "grabbing",
      onPress() { gsap.set(proxy, { x: 0 }); this.update(); dir = 0; v = 0; lastX = 0; lastT = performance.now(); },
      onDragStart() { if (busy.current) this.endDrag(null as unknown as Event); },
      onDrag() {
        if (busy.current) return;
        const now = performance.now();
        v = (this.x - lastX) / Math.max(1, now - lastT) * 0.6 + v * 0.4;
        lastX = this.x; lastT = now;
        const d = this.x < 0 ? 1 : -1;
        if (d !== dir) {
          cancel();
          dir = d; to = wrap(cur.current + d);
          if (!loadedRef.current.has(to)) setLoaded((s) => new Set(s).add(to));
          floats.current.get(to)?.play();
          tl.current = build(cur.current, to, d);
        }
        if (!prefersReduced()) tl.current!.progress(Math.min(0.92, Math.abs(this.x) / (stage.current!.clientWidth * 1.05)));
      },
      onDragEnd() {
        if (busy.current || !tl.current) return;
        const w = stage.current!.clientWidth;
        const flick = Math.abs(v) > MOTION.flick && Math.sign(v) === -dir && performance.now() - lastT < 80;
        if (Math.abs(this.x) > w * MOTION.threshold || flick) {
          const left = 1 - tl.current.progress();
          finish(to, prefersReduced() ? MOTION.reduced : Math.max(MOTION.settle, MOTION.swipe * left), "power2.out");
        } else {
          busy.current = true;
          gsap.to(tl.current, { progress: 0, duration: 0.4, ease: "power2.out", onComplete: cancel });
        }
      },
    });
    return () => { drag.kill(); };
  }, [build, cancel, finish]);

  // arrow keys, while the hero is what you are looking at
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey || latest.current.panel) return;
      if ((e.target as HTMLElement).closest?.("input, textarea, select")) return;
      if (window.scrollY > window.innerHeight * 0.5) return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [step]);

  // a resize mid-swipe would leave stale distances behind
  useEffect(() => {
    let w = window.innerWidth;
    const on = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      if (tl.current && !busy.current) cancel();
    };
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, [cancel]);

  // menu picks scroll back up, then change universe
  const { registerHero } = store;
  useEffect(() => {
    registerHero((i) => {
      scrollToId("top");
      const wait = window.scrollY > 40 && !prefersReduced() ? 700 : 0;
      window.setTimeout(() => goRef.current(i), wait);
    });
    return () => registerHero(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const size = SIZES.find((s) => s.id === options.size)!;
  const first = FLAVOURS[0];

  return (
    <section
      ref={stage} id="top" className="stage" aria-roledescription="carousel" aria-label="Flavours"
      style={{ ...themeVars(first), "--cup": size.scale } as CSSProperties}
    >
      {FLAVOURS.map((f, i) => (
        <div key={f.id} className="bg" data-scene={i} aria-hidden style={{ "--g": f.glow, backgroundColor: f.bg, visibility: i ? "hidden" : undefined } as CSSProperties}>
          <div className="word" data-scene={i} style={{ color: f.wordColor, "--w": f.wdth, "--mfs": `${f.mobileType}vw` } as CSSProperties} data-word={f.id}>
            {[...f.word].map((c, k) => <span key={k} className="ch-mask"><span className="ch">{c}</span></span>)}
          </div>
        </div>
      ))}

      {[0, 1].map((layer) => (
        <div key={layer} className="contents">
          {layer === 1 && FLAVOURS.map((f, i) => (
            <div key={f.id} className="cup" data-scene={i} style={{ visibility: i ? "hidden" : undefined }}>
              <div className="cup-shadow" />
              <div className="cup-float">
                <div className="cup-tilt">
                  {loaded.has(i) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cupSrc(f.id)} width={760} height={1120} draggable={false} decoding={i === 0 ? "sync" : "async"}
                      fetchPriority={i === 0 ? "high" : "auto"} alt={`${productFor(f.id).name} in a clear Sip Theory cup`} />
                  )}
                </div>
              </div>
            </div>
          ))}
          {FLAVOURS.map((f, i) => (
            <div key={f.id} className={layer ? "pts pts-front" : "pts"} data-scene={i} aria-hidden style={{ visibility: i ? "hidden" : undefined }}>
              {loaded.has(i) && f.particles.map((p, k) => (layer ? p.depth > 0 : p.depth === 0) && <Sprite key={k} f={f} p={p} />)}
            </div>
          ))}
        </div>
      ))}

      <div ref={surface} className="surface" data-surface />

      <div className="hero-ui">
        <h1 className="tagline">Every sip, a&nbsp;different&nbsp;world.</h1>

        <div className="copies">
          {FLAVOURS.map((f, i) => {
            const x = productFor(f.id);
            return (
              <div key={f.id} className="copy" data-scene={i} aria-hidden={i !== active} style={{ visibility: i ? "hidden" : undefined }}>
                <h2><span className="ln-mask"><span className="ln">{x.name}</span></span></h2>
                <p className="ln-mask copy-line"><span className="ln">{x.line}</span></p>
                <p className="ln-mask copy-ing"><span className="ln">{x.ingredients}</span></p>
              </div>
            );
          })}
        </div>

        <div className="order">
          <div className="sizes" role="group" aria-label="Cup size">
            {SIZES.map((s) => (
              <button key={s.id} type="button" aria-pressed={options.size === s.id} aria-label={s.label} onClick={() => store.setOptions({ size: s.id })}>
                {s.id}
              </button>
            ))}
          </div>
          <button type="button" className="btn-solid" onClick={store.addToBag}>
            <span>Add to bag</span><span className="tabular-nums">{money(unitPrice(product, options) * options.qty)}</span>
          </button>
          <button type="button" className="btn-text" onClick={() => store.setPanel("customise")}>Milk, ice and toppings</button>
        </div>

        <div className="rail">
          <button type="button" className="arrow" aria-label="Previous flavour" onClick={() => step(-1)}><Arrow flip /></button>
          <div className="thumbs">
            {FLAVOURS.map((f, i) => (
              <button key={f.id} type="button" aria-label={productFor(f.id).name} aria-current={i === active || undefined} onClick={() => go(i)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cupSrc(f.id, true)} alt="" width={190} height={280} draggable={false} />
              </button>
            ))}
          </div>
          <button type="button" className="arrow" aria-label="Next flavour" onClick={() => step(1)}><Arrow /></button>
          <p className="progress" aria-hidden><b>{String(active + 1).padStart(2, "0")}</b> / {String(N).padStart(2, "0")}</p>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{product.name}, flavour {active + 1} of {N}</p>
    </section>
  );
}

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M3 11h15M12.5 5.5 18 11l-5.5 5.5" />
    </svg>
  );
}
