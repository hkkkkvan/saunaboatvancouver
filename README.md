# saunaboatvancouver.ca

Single-page, mobile-first landing page that sends Google Ads visitors to book a private sauna boat with Hot Voyage.

Built with [Astro](https://astro.build), Three.js (3D route map, loaded only when it scrolls near) and GSAP (map camera and route animation). The first screen is plain HTML and CSS, so the offer and booking button appear before any 3D code loads.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## Where things live

- `src/data/site.ts`: all voyages, prices, occasions, inclusions and booking links (from hotvoyage.ca, checked 2026-12-06). Update prices here.
- `src/pages/index.astro`: page layout and styles.
- `src/components/Art.astro`: placeholder illustrations.
- `src/scripts/routeMap.ts`: 3D route map (hand-traced, approximate geography; not a navigation chart).
- `src/scripts/picker.ts`: duration picker, sticky mobile button, video carousel.

## To swap before launch

- Hero gallery: boat at anchor photo, cedar sauna interior photo, short guest video (currently illustrations).
- False Creek card: a correctly labelled, licensed False Creek waterfront photo.
- Video carousel: Hot Voyage guest videos.
- Confirm permission to use Hot Voyage photos and videos, and confirm all prices and links against https://www.hotvoyage.ca/packages/.
- Add analytics / Google Ads conversion tracking on the booking buttons.
