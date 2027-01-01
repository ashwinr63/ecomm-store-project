# Shelby Auto Company

A static car storefront rebuilt from the original **Sale of Cars** class demo. The live site is a public Netlify deploy: no login, no server, and no API keys.

## Features

- Inventory catalog with search, colour, fuel, price-band, and rating filters
- Price and rating sort, plus pagination
- One data-driven product page (`product.html?id=...`) instead of duplicated HTML
- Cart and favourites stored in `localStorage`
- Demo-only checkout that validates a form, stores a local confirmation, and clears the cart
- Responsive layout for desktop and mobile, including a working menu button

## Stack

- HTML, CSS, and vanilla JavaScript
- [Vite](https://vitejs.dev/) multi-page build
- Local inventory data in `src/js/data.js`
- Optimized images in `public/img/`

## Screenshots

### Desktop

![Desktop catalog](docs/screenshots/desktop-catalog.png)

![Desktop filters](docs/screenshots/desktop-filters.png)

![Desktop product page](docs/screenshots/desktop-product.png)

![Desktop cart](docs/screenshots/desktop-cart.png)

![Desktop demo checkout](docs/screenshots/desktop-checkout.png)

### Mobile

![Mobile catalog](docs/screenshots/mobile-catalog.png)

![Mobile product page](docs/screenshots/mobile-product.png)

![Mobile cart](docs/screenshots/mobile-cart.png)

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Vite writes the static site to `dist/`.

## Deploy

Netlify reads `netlify.toml` from the repo root:

- Base: `/`
- Build command: `npm run build`
- Publish directory: `dist`

The original public demo lived at [https://ashwinr63-ecomm-store-project.netlify.app/](https://ashwinr63-ecomm-store-project.netlify.app/). After this branch is merged, that site should rebuild from the new static output.

## What was broken

- `js/script.js` queried a missing `.nav-toggle-container` button. The thrown error stopped the catalog script before any cars rendered.
- Price sort used `y.prod-price`, which is invalid JavaScript.
- `product.html` showed a full-resolution Civic photo with no responsive constraint, so the page overflowed sideways.
- Filter CSS hid or misaligned the panel across breakpoints, and several filter groups had no matching inventory.

## Photo credits

Original project photos are used where they still fit. Additional vehicle photos come from Wikimedia Commons under free licences. Prices, ratings, and availability are fictional demo data.
