import type { FlavourId } from "./flavours";

export type Category = "Coffee" | "Matcha" | "Frappés" | "Fruit refreshers";
export const CATEGORIES: Category[] = ["Coffee", "Matcha", "Frappés", "Fruit refreshers"];

export type Product = {
  id: string;
  name: string;
  flavour: FlavourId;
  category: Category;
  /** cents, size S */
  price: number;
  line: string;
  ingredients: string;
  milk: boolean;
};

/** The first product listed for a flavour is its signature, shown when you swipe there. */
export const PRODUCTS: Product[] = [
  { id: "matcha-ritual", name: "Matcha Ritual", flavour: "matcha", category: "Matcha", price: 575, milk: true,
    line: "Whisked green tea poured slowly over cold milk, so the first sip is grassy and the last is sweet.", ingredients: "Matcha, milk, ice" },
  { id: "coconut-matcha", name: "Coconut Matcha Cloud", flavour: "matcha", category: "Matcha", price: 625, milk: true,
    line: "The Ritual with a thick coconut foam on top. Drink it through the foam, not around it.", ingredients: "Matcha, coconut foam, milk, ice" },
  { id: "straight-matcha", name: "Straight Matcha", flavour: "matcha", category: "Matcha", price: 495, milk: false,
    line: "Just tea, water and ice, shaken hard. Bright, a little bitter, very green.", ingredients: "Matcha, water, ice" },
  { id: "caramel-cloud", name: "Caramel Cloud", flavour: "caramel", category: "Coffee", price: 595, milk: true,
    line: "Espresso falling through cream, with caramel left to run down the inside of the cup.", ingredients: "Espresso, caramel, cream, ice" },
  { id: "salted-cold-brew", name: "Salted Caramel Cold Brew", flavour: "caramel", category: "Coffee", price: 565, milk: true,
    line: "Slow-steeped coffee, a pinch of salt and just enough caramel to round it off.", ingredients: "Cold brew, salted caramel, milk, ice" },
  { id: "strawberry-crush", name: "Strawberry Crush", flavour: "strawberry", category: "Frappés", price: 645, milk: true,
    line: "Strawberries crushed by the handful and folded through cold pink cream.", ingredients: "Strawberry, cream, milk, ice" },
  { id: "strawberry-cooler", name: "Strawberry Leaf Cooler", flavour: "strawberry", category: "Fruit refreshers", price: 545, milk: false,
    line: "Sharp strawberry juice over a lot of ice, with sliced fruit to eat at the end.", ingredients: "Strawberry, lemon, ice" },
  { id: "tropical-escape", name: "Tropical Escape", flavour: "mango", category: "Fruit refreshers", price: 595, milk: false,
    line: "Ripe mango and passion fruit, seeds and all. It crunches. That is the point.", ingredients: "Mango, passion fruit, ice" },
  { id: "berry-dream", name: "Berry Dream", flavour: "berry", category: "Frappés", price: 645, milk: true,
    line: "Blueberries bleeding into lavender cream until the whole cup turns violet.", ingredients: "Blueberry, lavender, cream, ice" },
  { id: "lavender-fizz", name: "Blueberry Lavender Fizz", flavour: "berry", category: "Fruit refreshers", price: 555, milk: false,
    line: "Berry syrup and sparkling water, with a floral finish that hangs around.", ingredients: "Blueberry, lavender, sparkling water, ice" },
  { id: "midnight-mocha", name: "Midnight Mocha", flavour: "mocha", category: "Coffee", price: 625, milk: true,
    line: "Dark chocolate melted straight into espresso, then left to streak the cup.", ingredients: "Espresso, dark chocolate, milk, ice" },
  { id: "mocha-rubble", name: "Mocha Rubble Frappé", flavour: "mocha", category: "Frappés", price: 675, milk: true,
    line: "Midnight Mocha blended with ice and broken chocolate. Bring a wide straw.", ingredients: "Espresso, chocolate chunks, milk, ice" },
];

export const productById = (id: string) => PRODUCTS.find((x) => x.id === id);
export const signatureOf = (f: FlavourId) => PRODUCTS.find((x) => x.flavour === f)!;

export const SIZES = [
  { id: "S", label: "Small", add: 0, scale: 0.9 },
  { id: "M", label: "Medium", add: 80, scale: 1 },
  { id: "L", label: "Large", add: 150, scale: 1.08 },
] as const;
export type SizeId = (typeof SIZES)[number]["id"];

export const MILKS = [
  { id: "Whole", add: 0 },
  { id: "Oat", add: 70 },
  { id: "Almond", add: 70 },
  { id: "Coconut", add: 70 },
] as const;
export const ICE = ["None", "Light", "Regular", "Extra"] as const;
export const SWEET = ["0%", "25%", "50%", "75%", "100%"] as const;
export const TOPPINGS = [
  { id: "Vanilla cold foam", add: 90 },
  { id: "Whipped cream", add: 70 },
  { id: "Caramel drizzle", add: 60 },
  { id: "Chocolate shavings", add: 60 },
  { id: "Fruit pearls", add: 80 },
  { id: "Espresso shot", add: 100 },
] as const;

export type Options = {
  size: SizeId;
  milk: string | null;
  ice: string;
  sweet: string;
  toppings: string[];
  qty: number;
};

export const MAX_QTY = 12;
export const defaultOptions = (x: Product, size: SizeId = "M"): Options => ({
  size, milk: x.milk ? "Whole" : null, ice: "Regular", sweet: "50%", toppings: [], qty: 1,
});

export function unitPrice(x: Product, o: Pick<Options, "size" | "milk" | "toppings">) {
  const size = SIZES.find((s) => s.id === o.size)?.add ?? 0;
  const milk = x.milk ? (MILKS.find((m) => m.id === o.milk)?.add ?? 0) : 0;
  const tops = o.toppings.reduce((n, t) => n + (TOPPINGS.find((k) => k.id === t)?.add ?? 0), 0);
  return x.price + size + milk + tops;
}

export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export const lineKey = (id: string, o: Options) =>
  [id, o.size, o.milk, o.ice, o.sweet, [...o.toppings].sort().join("+")].join("|");
export const describe = (o: Options) =>
  [SIZES.find((s) => s.id === o.size)?.label, o.milk && `${o.milk} milk`, `${o.ice} ice`, `${o.sweet} sweet`, ...o.toppings]
    .filter(Boolean).join(", ");
