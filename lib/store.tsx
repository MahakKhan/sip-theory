"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FLAVOURS, flavourIndex, type FlavourId } from "./flavours";
import { MAX_QTY, defaultOptions, lineKey, productById, signatureOf, unitPrice, type Options, type Product } from "./menu";

export type Line = { key: string; productId: string; options: Options };
type Panel = "bag" | "customise" | null;

type Store = {
  active: number;
  product: Product;
  productFor: (f: FlavourId) => Product;
  options: Options;
  setOptions: (patch: Partial<Options>) => void;
  commitFlavour: (i: number) => void;
  selectProduct: (id: string) => void;
  registerHero: (go: ((i: number) => void) | null) => void;
  bag: Line[];
  count: number;
  subtotal: number;
  addToBag: () => void;
  setQty: (key: string, qty: number) => void;
  clearBag: () => void;
  panel: Panel;
  setPanel: (p: Panel) => void;
  notice: string;
};

const Ctx = createContext<Store | null>(null);
const KEY = "sip-theory-bag";

/** Ignore anything in storage that no longer matches the menu. */
function readBag(): Line[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw)
      ? raw.filter((l) => l?.key && productById(l.productId) && Array.isArray(l.options?.toppings) && l.options.qty > 0)
      : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [picks, setPicks] = useState<Partial<Record<FlavourId, string>>>({});
  const [options, setOpts] = useState<Options>(() => defaultOptions(signatureOf(FLAVOURS[0].id)));
  const [bag, setBag] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [notice, setNotice] = useState("");
  const heroGo = useRef<((i: number) => void) | null>(null);

  useEffect(() => { setBag(readBag()); setReady(true); }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { /* storage blocked: bag lives for this visit */ }
  }, [bag, ready]);

  const productFor = useCallback((f: FlavourId) => productById(picks[f] ?? "") ?? signatureOf(f), [picks]);
  const product = productFor(FLAVOURS[active].id);

  const commitFlavour = useCallback((i: number) => {
    setActive(i);
    setOpts((o) => defaultOptions(productFor(FLAVOURS[i].id), o.size));
  }, [productFor]);

  const selectProduct = useCallback((id: string) => {
    const next = productById(id);
    if (!next) return;
    setPicks((s) => ({ ...s, [next.flavour]: id }));
    setOpts((o) => defaultOptions(next, o.size));
    heroGo.current?.(flavourIndex(next.flavour));
  }, []);

  const addToBag = useCallback(() => {
    const key = lineKey(product.id, options);
    setBag((b) => {
      const hit = b.find((l) => l.key === key);
      return hit
        ? b.map((l) => l === hit ? { ...l, options: { ...l.options, qty: Math.min(MAX_QTY, l.options.qty + options.qty) } } : l)
        : [...b, { key, productId: product.id, options }];
    });
    setNotice(`${options.qty} × ${product.name} added to your bag`);
    setOpts((o) => ({ ...o, qty: 1 }));
    setPanel("bag");
  }, [product, options]);

  const setQty = useCallback((key: string, qty: number) => {
    setBag((b) => qty < 1 ? b.filter((l) => l.key !== key)
      : b.map((l) => l.key === key ? { ...l, options: { ...l.options, qty: Math.min(MAX_QTY, qty) } } : l));
  }, []);

  const value = useMemo<Store>(() => ({
    active, product, productFor, options,
    setOptions: (patch) => setOpts((o) => ({ ...o, ...patch })),
    commitFlavour, selectProduct,
    registerHero: (go) => { heroGo.current = go; },
    bag,
    count: bag.reduce((n, l) => n + l.options.qty, 0),
    subtotal: bag.reduce((n, l) => n + unitPrice(productById(l.productId)!, l.options) * l.options.qty, 0),
    addToBag, setQty, clearBag: () => setBag([]),
    panel, setPanel, notice,
  }), [active, product, productFor, options, commitFlavour, selectProduct, bag, addToBag, setQty, panel, notice]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
