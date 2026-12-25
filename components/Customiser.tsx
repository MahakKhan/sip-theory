"use client";
import { FLAVOURS, cupSrc } from "@/lib/flavours";
import { ICE, MAX_QTY, MILKS, SIZES, SWEET, TOPPINGS, money, unitPrice } from "@/lib/menu";
import { useStore } from "@/lib/store";
import Sheet, { Stepper } from "./Sheet";

function Choice({ legend, name, value, items, onPick }: {
  legend: string; name: string; value: string | null; onPick: (v: string) => void;
  items: readonly { id: string; label?: string; add?: number }[];
}) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div>
        {items.map((m) => (
          <label key={m.id}>
            <input type="radio" name={name} checked={value === m.id} onChange={() => onPick(m.id)} />
            <span>{m.label ?? m.id}{m.add ? <small>+{money(m.add)}</small> : null}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Customiser() {
  const { panel, setPanel, product, options: o, setOptions, addToBag, active } = useStore();
  const plain = (xs: readonly string[]) => xs.map((id) => ({ id }));
  return (
    <Sheet open={panel === "customise"} onClose={() => setPanel(null)} title={`Your ${product.name}`}>
      <div className="sheet-body">
        <div className="cz-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cupSrc(FLAVOURS[active].id, true)} alt="" width={190} height={280} />
          <p>{product.line}</p>
        </div>
        <Choice legend="Size" name="size" value={o.size} items={SIZES} onPick={(v) => setOptions({ size: v as typeof o.size })} />
        {product.milk && <Choice legend="Milk" name="milk" value={o.milk} items={MILKS} onPick={(milk) => setOptions({ milk })} />}
        <Choice legend="Ice" name="ice" value={o.ice} items={plain(ICE)} onPick={(ice) => setOptions({ ice })} />
        <Choice legend="Sweetness" name="sweet" value={o.sweet} items={plain(SWEET)} onPick={(sweet) => setOptions({ sweet })} />
        <fieldset className="choice">
          <legend>Toppings</legend>
          <div>
            {TOPPINGS.map((t) => (
              <label key={t.id}>
                <input type="checkbox" checked={o.toppings.includes(t.id)}
                  onChange={(e) => setOptions({ toppings: e.target.checked ? [...o.toppings, t.id] : o.toppings.filter((x) => x !== t.id) })} />
                <span>{t.id}<small>+{money(t.add)}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="sheet-foot cz-foot">
        <Stepper value={o.qty} max={MAX_QTY} label="Quantity" onChange={(qty) => setOptions({ qty })} />
        <button type="button" className="btn-solid" onClick={addToBag}>
          <span>Add to bag</span><span className="tabular-nums" data-testid="cz-price">{money(unitPrice(product, o) * o.qty)}</span>
        </button>
      </div>
    </Sheet>
  );
}
