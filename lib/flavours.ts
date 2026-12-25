import sizes from "./sprite-sizes.json";

/** Single source of truth for the six universes: colour, artwork, type and particle choreography. */
export type FlavourId = "matcha" | "caramel" | "strawberry" | "mango" | "berry" | "mocha";

/** back = behind the cup, mid = level with it, front = close to the lens */
export type Depth = 0 | 1 | 2;

export type Particle = {
  sprite: number;
  /** centre position, % of the stage */
  x: number;
  y: number;
  /** width in stage units (see --u in globals.css) */
  size: number;
  rot: number;
  depth: Depth;
  /** relative travel speed during transitions and float */
  speed: number;
  blur: number;
  /** slot on small screens; particles without one are dropped there */
  mobile?: number;
};

export type Flavour = {
  id: FlavourId;
  word: string;
  /** hero colours */
  bg: string;
  glow: string;
  wordColor: string;
  ink: string;
  /** page colours below the hero */
  deep: string;
  mid: string;
  light: string;
  /** Anybody width axis: every word is stretched to fill the same measure */
  wdth: number;
  /** font size in vw on small screens, where the narrowest cut is used */
  mobileType: number;
  particles: Particle[];
};

type Row = [sprite: number, x: number, y: number, size: number, rot: number, depth: Depth, speed: number, blur?: number, mobile?: number];
const p = (rows: Row[]): Particle[] =>
  rows.map(([sprite, x, y, size, rot, depth, speed, blur = 0, mobile]) => ({ sprite, x, y, size, rot, depth, speed, blur, mobile }));

export const FLAVOURS: Flavour[] = [
  {
    id: "matcha", word: "MATCHA",
    bg: "#294D32", glow: "#4d7a4a", wordColor: "#E3EBCB", ink: "#EFF4DF",
    deep: "#294D32", mid: "#8EA85D", light: "#E3EBCB", wdth: 100, mobileType: 38,
    particles: p([
      [4, 30, 17, 15, 0, 0, 0.7, 1, 0],
      [3, 73, 19, 11, 24, 0, 0.8, 1, 1],
      [8, 69, 61, 10, -12, 0, 0.9, 0],
      [1, 32, 44, 12, -28, 1, 1, 0, 2],
      [6, 68, 78, 10, 14, 1, 1.05, 0, 5],
      [2, 65, 36, 10, 38, 1, 1.15, 0, 3],
      [7, 34, 76, 9.5, -8, 1, 1, 0, 4],
      [9, 61, 13, 3.6, 18, 1, 1.2],
      [6, 13, 24, 8, -22, 0, 0.75, 1.5],
      [2, 3, 47, 21, 62, 2, 1.5, 5],
      [3, 97, 27, 24, -30, 2, 1.6, 6],
      [1, 77, 101, 17, -52, 2, 1.45, 4],
    ]),
  },
  {
    id: "caramel", word: "CARAMEL",
    bg: "#BC8246", glow: "#dda565", wordColor: "#EED4AD", ink: "#2B1407",
    deep: "#57321D", mid: "#BC8246", light: "#EED4AD", wdth: 93, mobileType: 35.5,
    particles: p([
      [7, 28, 24, 13, -18, 0, 0.75, 0, 0],
      [2, 72, 14, 7, 20, 0, 0.8, 1, 1],
      [8, 68, 73, 12.5, 0, 0, 0.9, 0, 5],
      [4, 34, 58, 9, -16, 1, 1.05, 0, 2],
      [5, 67, 42, 10.5, 12, 1, 1, 0, 3],
      [3, 36, 15, 7.5, 34, 1, 1.2],
      [9, 63, 20, 4, 8, 1, 1.15],
      [1, 34, 82, 5.5, -40, 1, 1.1, 0, 4],
      [2, 85, 32, 6, 70, 0, 0.7, 1.5],
      [1, 10, 34, 5, 24, 0, 0.7, 1.5],
      [6, 101, 49, 12, 16, 2, 1.55, 5],
      [1, 0, 52, 16, 38, 2, 1.6, 6],
      [3, 76, 102, 14, -12, 2, 1.4, 4],
    ]),
  },
  {
    id: "strawberry", word: "STRAWBERRY",
    bg: "#F19CB3", glow: "#ffc6d3", wordColor: "#B72C50", ink: "#4A0A1D",
    deep: "#B72C50", mid: "#F19CB3", light: "#FFE3E9", wdth: 64, mobileType: 24.5,
    particles: p([
      [7, 71, 23, 15, 8, 0, 0.8, 0, 1],
      [5, 28, 15, 9, -30, 0, 0.75, 1, 0],
      [8, 33, 63, 8, 14, 0, 0.9],
      [1, 33, 36, 10.5, -20, 1, 1.05, 0, 2],
      [3, 68, 60, 11, 18, 1, 1, 0, 3],
      [4, 35, 82, 8, 0, 1, 1.15, 0, 4],
      [2, 62, 11, 7, 26, 1, 1.2],
      [9, 70, 84, 8, -14, 1, 1.05, 0, 5],
      [6, 80, 41, 5, 58, 0, 0.7, 1],
      [2, 9, 23, 7, -44, 0, 0.7, 1.5],
      [1, 99, 18, 22, 28, 2, 1.6, 6],
      [3, 1, 50, 18, -26, 2, 1.5, 5],
      [6, 76, 101, 14, 30, 2, 1.4, 4],
    ]),
  },
  {
    id: "mango", word: "MANGO",
    bg: "#FFC443", glow: "#ffe08a", wordColor: "#E98B13", ink: "#3F2100",
    deep: "#5C2F00", mid: "#FFC443", light: "#FFF0AF", wdth: 120, mobileType: 41,
    particles: p([
      [7, 29, 20, 19, -34, 0, 0.7, 0, 0],
      [6, 73, 22, 18, 18, 0, 0.75, 0, 1],
      [8, 35, 69, 11, 0, 0, 0.9],
      [2, 32, 48, 12, -14, 1, 1, 0, 2],
      [4, 68, 52, 11, 10, 1, 1.05, 0, 3],
      [3, 64, 15, 5, 22, 1, 1.2],
      [5, 37, 86, 8.5, -20, 1, 1.15, 0, 4],
      [9, 70, 80, 10, 24, 1, 1, 0, 5],
      [3, 14, 38, 4.5, -30, 0, 0.8, 1],
      [1, 84, 45, 6.5, 12, 0, 0.7, 1.5],
      [6, -1, 45, 24, 70, 2, 1.5, 6],
      [1, 100, 27, 18, -18, 2, 1.6, 5],
      [7, 74, 103, 22, 34, 2, 1.45, 5],
    ]),
  },
  {
    id: "berry", word: "BERRY",
    bg: "#A28ACB", glow: "#c7b3e6", wordColor: "#EFE6FF", ink: "#1F1238",
    deep: "#514079", mid: "#A28ACB", light: "#E5D9FA", wdth: 134, mobileType: 42,
    particles: p([
      [8, 71, 20, 15, 10, 0, 0.8, 0, 1],
      [4, 27, 27, 14, -22, 0, 0.75, 0, 0],
      [9, 34, 70, 9, -20, 0, 0.9],
      [2, 67, 46, 13, 8, 1, 1, 0, 3],
      [1, 35, 48, 7.5, 0, 1, 1.1, 0, 2],
      [5, 69, 76, 7, 26, 1, 1.05, 0, 5],
      [6, 36, 13, 6, 40, 1, 1.25],
      [7, 62, 10, 5, -62, 1, 1.2],
      [3, 37, 85, 6, 0, 1, 1.1, 0, 4],
      [1, 9, 23, 5, 20, 0, 0.7, 1.5],
      [6, 86, 37, 5, 100, 0, 0.7, 1],
      [3, 99, 28, 17, -20, 2, 1.55, 6],
      [4, 1, 66, 25, 24, 2, 1.5, 5],
      [7, 76, 101, 13, 30, 2, 1.4, 4],
    ]),
  },
  {
    id: "mocha", word: "MOCHA",
    bg: "#251710", glow: "#62402D", wordColor: "#B08B70", ink: "#F1DFD1",
    deep: "#251710", mid: "#62402D", light: "#D9BFAB", wdth: 120, mobileType: 42,
    particles: p([
      [7, 29, 22, 16, 0, 0, 0.75, 0, 0],
      [8, 67.5, 74, 12.5, 0, 0, 0.9, 0, 5],
      [6, 72, 15, 9, -18, 0, 0.8, 1, 1],
      [1, 33, 52, 12, -12, 1, 1, 0, 2],
      [2, 68, 38, 11, 22, 1, 1.05, 0, 3],
      [4, 34, 82, 7.5, 18, 1, 1.1, 0, 4],
      [5, 62, 12, 5, 34, 1, 1.25],
      [3, 80, 27, 6.5, -24, 0, 0.7, 1],
      [5, 13, 33, 5, -50, 0, 0.7, 1.5],
      [9, 38, 14, 7, 30, 1, 1.15],
      [2, 0, 50, 19, 30, 2, 1.55, 6],
      [5, 99, 55, 15, 20, 2, 1.6, 5],
      [1, 76, 104, 16, -16, 2, 1.45, 4],
    ]),
  },
];

export const flavourIndex = (id: FlavourId) => FLAVOURS.findIndex((f) => f.id === id);
export const cupSrc = (id: FlavourId, small = false) => `/assets/cup-${id}${small ? "-sm" : ""}.webp`;
export const spriteSrc = (id: FlavourId, n: number) => `/assets/${id}-${n}.webp`;
export const spriteSize = (id: FlavourId, n: number) =>
  (sizes as unknown as Record<FlavourId, Record<string, [number, number]>>)[id][n];

/** Animation settings shared by the hero timeline. Seconds unless noted. */
export const MOTION = {
  swipe: 1.25,
  settle: 0.55,
  reduced: 0.25,
  /** share of the stage width a drag must cover to commit */
  threshold: 0.14,
  /** px per ms that counts as a flick */
  flick: 0.45,
  parallax: [10, 22, 46] as const,
};
