# SIP THEORY

**Every sip, a different world.** A concept drinks site where swiping left or right changes the whole flavour universe.

![The six flavours: matcha, caramel, strawberry, mango, berry and mocha](docs/flavours.jpg)

Built with Next.js, React, TypeScript, Tailwind CSS, GSAP (Draggable, ScrollTrigger), Lenis.

## Run it

    npm install
    npm run dev        # http://localhost:5230

## Where things are

- `lib/flavours.ts`: colours, words, ingredient positions, depth, speed, animation settings
- `lib/menu.ts`: products, prices, sizes, milk, toppings
- `components/Hero.tsx`: the flavour stage. Drag, arrows, keys and thumbnails all drive one GSAP timeline
- `public/assets`: transparent WebP. `cup-<flavour>.webp` (760x1120) and `<flavour>-1..9.webp`

## Artwork
Cups and ingredients were generated with Canva's image generator, because the Higgsfield connector was not
available when the site was built. To replace them, keep the same file names, or replace `art/master-sheet.png`
and run `python scripts/slice_assets.py . contact.png`.

Bag, checkout and newsletter are demonstrations. Nothing is charged, sent or stored on a server.
