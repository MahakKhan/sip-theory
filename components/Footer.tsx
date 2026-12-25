"use client";
import { useState } from "react";
import { FLAVOURS } from "@/lib/flavours";
import { signatureOf } from "@/lib/menu";
import { useStore } from "@/lib/store";

export default function Footer() {
  const { selectProduct } = useStore();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "ok">("idle");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setState(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? "ok" : "error");
  };
  return (
    <footer className="foot">
      <div className="foot-top">
        <form onSubmit={submit} noValidate>
          <h2>Hear about the seventh world</h2>
          {state === "ok" ? (
            <p role="status">That address works. This is a demo form, so it was not sent or saved anywhere.</p>
          ) : (
            <>
              <label htmlFor="news">Email address</label>
              <div className="news">
                <input id="news" type="email" autoComplete="email" value={email} aria-invalid={state === "error"} aria-describedby={state === "error" ? "news-err" : undefined}
                  onChange={(e) => { setEmail(e.target.value); setState("idle"); }} />
                <button type="submit">Sign up</button>
              </div>
              {state === "error" && <p id="news-err" className="err">Enter a full address, like name@example.com.</p>}
            </>
          )}
        </form>
        <nav aria-label="Flavours">
          <ul>
            {FLAVOURS.map((f) => { const x = signatureOf(f.id); return <li key={f.id}><button type="button" onClick={() => selectProduct(x.id)}>{x.name}</button></li>; })}
          </ul>
        </nav>
      </div>
      <p className="foot-word" aria-hidden>SIP THEORY</p>
      <p className="foot-note">Sip Theory is a concept brand. The menu, prices, bag and checkout are for demonstration only. Product images are AI-generated.</p>
    </footer>
  );
}
