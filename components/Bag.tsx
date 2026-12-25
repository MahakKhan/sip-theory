"use client";
import { useEffect, useState } from "react";
import { cupSrc } from "@/lib/flavours";
import { MAX_QTY, describe, money, productById, unitPrice } from "@/lib/menu";
import { useStore } from "@/lib/store";
import { scrollToId } from "@/lib/scroll";
import Sheet, { Stepper } from "./Sheet";

type Step = "bag" | "checkout" | "done";

export default function Bag() {
  const { panel, setPanel, bag, subtotal, count, setQty, clearBag } = useStore();
  const [step, setStep] = useState<Step>("bag");
  const [name, setName] = useState("");
  const [error, setError] = useState(false);
  const open = panel === "bag";
  useEffect(() => { if (open) setStep("bag"); }, [open]);

  const place = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError(true); document.getElementById("pickup-name")?.focus(); return; }
    clearBag();
    setStep("done");
  };
  const title = step === "bag" ? `Your bag${count ? ` (${count})` : ""}` : step === "checkout" ? "Demo checkout" : "That's the demo";

  return (
    <Sheet open={open} onClose={() => setPanel(null)} title={title}>
      {step === "bag" && (bag.length === 0 ? (
        <div className="sheet-body empty">
          <p>Nothing in here yet. Pick a flavour and it will show up.</p>
          <button type="button" className="btn-solid" onClick={() => { setPanel(null); window.setTimeout(() => scrollToId("menu"), 50); }}>See the menu</button>
        </div>
      ) : (
        <>
          <ul className="sheet-body lines">
            {bag.map((l) => {
              const x = productById(l.productId)!;
              return (
                <li key={l.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cupSrc(x.flavour, true)} alt="" width={190} height={280} />
                  <div>
                    <div className="line-top"><h3>{x.name}</h3><span className="tabular-nums">{money(unitPrice(x, l.options) * l.options.qty)}</span></div>
                    <p>{describe(l.options)}</p>
                    <div className="line-act">
                      <Stepper value={l.options.qty} max={MAX_QTY} label={`${x.name} quantity`} onChange={(n) => setQty(l.key, n)} />
                      <button type="button" className="btn-text" aria-label={`Remove ${x.name}`} onClick={() => setQty(l.key, 0)}>Remove</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="sheet-foot">
            <p className="sum"><span>Subtotal</span><b className="tabular-nums" data-testid="subtotal">{money(subtotal)}</b></p>
            <button type="button" className="btn-solid justify-center!" onClick={() => setStep("checkout")}>Go to demo checkout</button>
          </div>
        </>
      ))}

      {step === "checkout" && (
        <form className="sheet-body checkout" onSubmit={place} noValidate>
          <p>This is a demonstration. No payment is taken, no order is sent, and we never ask for card details.</p>
          <label htmlFor="pickup-name">Name for the cup</label>
          <input id="pickup-name" autoComplete="off" value={name} aria-invalid={error} aria-describedby={error ? "name-err" : undefined}
            onChange={(e) => { setName(e.target.value); setError(false); }} />
          {error && <p id="name-err" className="err">Add a name so we know what to write on the cup.</p>}
          <p className="sum"><span>Demo total</span><b className="tabular-nums">{money(subtotal)}</b></p>
          <button type="submit" className="btn-solid justify-center!">Finish demo order</button>
          <button type="button" className="btn-text self-start" onClick={() => setStep("bag")}>Back to bag</button>
        </form>
      )}

      {step === "done" && (
        <div className="sheet-body empty">
          <p>Thanks, {name.trim()}. In a real shop we would be crushing ice by now. Nothing was charged and no order was placed.</p>
          <button type="button" className="btn-solid" onClick={() => setPanel(null)}>Back to the flavours</button>
        </div>
      )}
    </Sheet>
  );
}
