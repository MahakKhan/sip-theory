"use client";
import type { CSSProperties } from "react";
import { FLAVOURS } from "@/lib/flavours";
import { StoreProvider, useStore } from "@/lib/store";
import Bag from "./Bag";
import Customiser from "./Customiser";
import Editorial from "./Editorial";
import Footer from "./Footer";
import Header from "./Header";
import Hero from "./Hero";
import Intro from "./Intro";
import Menu from "./Menu";
import SmoothScroll from "./SmoothScroll";
import Story from "./Story";

function World() {
  const { active, notice } = useStore();
  const f = FLAVOURS[active];
  return (
    <div className="world" style={{ "--deep": f.deep, "--mid": f.mid, "--light": f.light } as CSSProperties}>
      <a href="#menu" className="skip">Skip to menu</a>
      <Intro />
      <Header />
      <main>
        <Hero />
        <Menu />
        <Editorial />
        <Story />
      </main>
      <Footer />
      <Customiser />
      <Bag />
      <p className="sr-only" role="status">{notice}</p>
    </div>
  );
}

export default function Experience() {
  return <StoreProvider><SmoothScroll /><World /></StoreProvider>;
}
