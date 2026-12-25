"use client";
import type { CSSProperties } from "react";
import { FLAVOURS, cupSrc, flavourIndex } from "@/lib/flavours";
import { CATEGORIES, PRODUCTS, money } from "@/lib/menu";
import { useStore } from "@/lib/store";

export default function Menu() {
  const { selectProduct, product } = useStore();
  return (
    <section id="menu" className="menu" aria-labelledby="menu-h">
      <div className="menu-head">
        <h2 id="menu-h" className="big">Pick a way in</h2>
        <p>Choose any drink and its world opens at the top of the page, ready to customise. Prices are for a small.</p>
      </div>
      {CATEGORIES.map((c) => (
        <div key={c} className="cat">
          <h3>{c}</h3>
          <ul>
            {PRODUCTS.filter((x) => x.category === c).map((x) => {
              const f = FLAVOURS[flavourIndex(x.flavour)];
              return (
                <li key={x.id}>
                  <button type="button" className="row" onClick={() => selectProduct(x.id)} aria-current={product.id === x.id || undefined}
                    style={{ "--rb": f.bg, "--ri": f.ink } as CSSProperties}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cupSrc(x.flavour, true)} alt="" width={190} height={280} loading="lazy" />
                    <span className="row-name">{x.name}</span>
                    <span className="row-ing">{x.ingredients}</span>
                    <span className="row-price tabular-nums">{money(x.price)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
