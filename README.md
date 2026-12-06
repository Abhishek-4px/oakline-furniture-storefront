# Oakline Furniture: demo storefront

A small furniture shop in plain HTML, CSS and JavaScript. No build step, no dependencies, no network calls. I built it as a quick, believable front-end for a new brand: eight products, AUD pricing, a working cart and a checkout that behaves like the real thing.

It is a front-end demo, not a Shopify or WooCommerce replacement. There is no real payment, no email sending and no backend; orders live in the browser's localStorage.

## What it does

- Filter by room (Living, Dining, Bedroom, Office) and sort by price.
- Product pages with a live stock count and a low-stock warning.
- Cart drawer that survives a page reload. Quantity can never go above stock.
- Shipping: flat AUD 90 under AUD 1,500, free above it, and the cart tells you how much more to spend to qualify.
- Checkout validation, including Australian 4-digit postcodes.
- Placing an order saves it with a number, decrements stock, flags low-stock items for reordering, and shows a confirmation email preview (it would go through an email service in production).
- Responsive down to phone width.

## Run it

Open `index.html`, or run `python3 -m http.server` in this folder and visit http://localhost:8000. The "Reset demo data" button on the Orders page restores stock and clears orders.

## Try it in two minutes

1. Pick **Living**, sort by price, open the **Otway Bookshelf** (low-stock warning) and add it.
2. Add the **Halden 3-Seater Sofa** and watch shipping flip to free past AUD 1,500.
3. Reload the page: the cart is still there.
4. Check out with the form empty to see validation, then fill it in and place the order.
5. Open **Orders**: the order is saved and stock has gone down.

## What I'd add for a real store

Payments (Stripe), live inventory sync, transactional email, and a backend or headless platform behind it. The cart, stock and order logic in `app.js` is written so it can move behind an API.
