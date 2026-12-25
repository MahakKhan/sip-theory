import type { Metadata, Viewport } from "next";
import { Anybody, Instrument_Sans, Marcellus } from "next/font/google";
import "./globals.css";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mark = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-mark", display: "swap" });

export const metadata: Metadata = {
  title: "SIP THEORY | Every sip, a different world",
  description: "Six flavour universes in one cup. Swipe through matcha, caramel, strawberry, mango, berry and mocha, then make one your own.",
};
export const viewport: Viewport = { themeColor: "#294D32", viewportFit: "cover" };

// Runs before paint so returning visitors never see the intro flash.
const introGate = `try{if(sessionStorage.getItem("sip-intro")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="done"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mark.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
        <noscript><style>{`.intro{display:none!important}`}</style></noscript>
        {children}
      </body>
    </html>
  );
}
