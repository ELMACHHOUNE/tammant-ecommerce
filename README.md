# Tammant — Honey e-commerce frontend

Open `index.html` in a modern browser. For reliable cross-page localStorage behavior, use a local static server (optional): from this directory run `python -m http.server 8000` and visit http://localhost:8000. No npm, frameworks, build step or backend required.

## Pages

Home, shop, product details (`product.html?id=1`), checkout, about and contact. English, French and Arabic with RTL support. Cart and wishlist persist locally when browser storage is available. Search, filters, sorting, quick view and demo checkout are implemented.

## Customize

- `js/data.js`: translations (EN, FR, AR order), product catalogue, categories and delivery settings.
- `css/style.css`: design tokens, layouts and responsive rules.
- `assets/images/`: original SVG illustrations, not photographs. Replace with licensed product photos when available and update the image paths in `js/data.js` and `js/app.js`.
- `assets/logo.svg`: replaceable logo and favicon.
- HTML files share a common shell; `js/app.js` renders the appropriate page.

## Demo boundaries

Product names, pricing, marketing, delivery rules and testimonials are illustrative. There is no real order processing, payment, inventory, newsletter subscription or contact delivery. Checkout does not persist personal information. Contact/newsletter forms only show local confirmation; no message or email address is saved or sent. Replace placeholder contact information and validate all claims before publishing. Google Fonts are optional external resources; system fonts are used offline.

## Verification

JavaScript syntax checked with Node. Manual browser, accessibility, performance and RTL testing is recommended before deployment. No measured Lighthouse scores are claimed.
