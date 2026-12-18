# TickTock – Online Watch Store

A responsive, premium e-commerce website for buying watches. Customers can browse the catalogue, search and filter watches, view product details, manage a cart and wishlist, register or log in, check out and track their orders. Administrators can manage products and orders.

**Live website:** https://hartejinnovations.github.io/TickTock/

## Features

| Module | What it does |
| --- | --- |
| Home | Hero banner, shop-by-category, featured watches, store promises |
| Product catalogue | Product grid with ratings, discounts, add-to-cart and wishlist buttons |
| Categories | Men's, Women's and Smart Watches pages |
| Product details | Image gallery, price and discount, description, full specifications, stock status, quantity selector, related products |
| Search | Search watches by name or brand (header search and catalogue search) |
| Filters & sorting | Filter by category, brand and price range; sort by price, rating or name |
| Shopping cart | Add, remove, update quantity, clear cart; subtotal, shipping, 18% GST and total are calculated live |
| Wishlist | Save and remove favourite watches |
| Authentication | Registration and login with validation; passwords stored as SHA-256 hashes; protected routes |
| Checkout | Validated customer and delivery form (Indian mobile number and PIN code), payment method selection, order summary |
| Orders | Order confirmation page and per-customer order history with status |
| Admin | Dashboard with stats; add, edit and delete products; update order status |
| Responsive UI | Mobile, tablet and desktop layouts with a collapsible menu |

### Admin demo account

- Email: `admin@ticktock.com`
- Password: `Admin@123`

## Technology

- React 18 + TypeScript
- Vite (build tool)
- React Router (hash routing so deep links work on static hosting)
- Custom CSS design system (black, white and champagne gold)
- Browser `localStorage` as the data store for products, users, cart, wishlist and orders, so the deployed site works end-to-end with no exposed API keys or database secrets
- GitHub Pages (served from the `gh-pages` branch, which holds the production build) and a GitHub Actions build check on `main`

## Project structure

```
src/
├── components/   Header, footer, product card, watch artwork, route guard
├── context/      StoreContext: data service (products, auth, cart, wishlist, orders)
├── data/         Seed product catalogue
├── lib/          Formatting, totals, hashing, storage helpers
├── pages/        Home, Shop, ProductDetail, Cart, Wishlist, Auth, Checkout, Orders, Admin
├── types/        TypeScript models
├── App.tsx       Routes
└── styles.css    Design system and responsive styles
```

## Run locally

```bash
npm install
npm run dev      # development server
npm run build    # production build in dist/
```

## Pricing rules

- Shipping is free above ₹10,000, otherwise ₹199.
- GST is 18% of the subtotal.
- Stock is reduced when an order is placed; quantities cannot exceed available stock.
