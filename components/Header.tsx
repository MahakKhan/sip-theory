"use client";
import { useEffect, useRef, useState } from "react";
import { scrollToId } from "@/lib/scroll";
import { useStore } from "@/lib/store";

const LINKS = [["menu", "Menu"], ["ingredients", "Ingredients"], ["story", "Story"]] as const;

export default function Header() {
  const { count, setPanel } = useStore();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const hero = document.getElementById("top")!;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  const nav = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(false); scrollToId(id); history.replaceState(null, "", id === "top" ? "/" : `#${id}`); };

  return (
    <header id="site-header" className="head" data-solid={solid || open}>
      <a href="#top" onClick={nav("top")} className="mark">SIP THEORY</a>
      <nav id="site-nav" aria-label="Main" data-open={open}>
        {LINKS.map(([id, label]) => <a key={id} href={`#${id}`} onClick={nav(id)}>{label}</a>)}
      </nav>
      <div className="flex items-center gap-2">
        <button type="button" className="bag-btn" onClick={() => setPanel("bag")} aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}>
          Bag <span key={count} className="bag-count">{count}</span>
        </button>
        <button ref={toggle} type="button" className="nav-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
