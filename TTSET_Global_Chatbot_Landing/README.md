
# TTSET GLOBAL LTD — AI-Powered Chatbot Sales Assistant (Static Site)

This is a production-ready, **HTML/CSS/JS/Bootstrap** landing page + chatbot that lets customers **browse products, add to cart, and checkout via WhatsApp** (`+237650055282`).

## Quick Start

**Option A — Double-click (preview only):**
- Double-click `index.html` to open in your browser.
- If product list doesn't load (some browsers block `fetch` over `file://`), the page uses a built-in fallback so it still works.

**Option B — Local server (recommended):**
```bash
# Python
python -m http.server 8080

# Or Node
npx serve
# then open http://localhost:3000 or http://localhost:8080
```

## WhatsApp Checkout

- All orders go to WhatsApp number **+237650055282**.
- The cart and chatbot share the same data. Checkout opens a WhatsApp `wa.me` link with a prefilled order summary.

## Edit / Add Products

- File: `assets/data/products.json`
- Fields: `id`, `name`, `category`, `price_xaf`, `image`, `short_desc`, `specs`
- Place images in `assets/img/` or link to a full URL.
- The grid and chatbot update automatically on reload.

## Contact Form (Formspree)

- In `index.html`, replace `https://formspree.io/f/your_form_id` with your own Formspree endpoint.
- The form is submitted via Fetch to show success/error messages inline.

## Google Map

- In `index.html`, update the iframe `src` query `q=4.0511,9.7679` to your exact coordinates if different.

## Customize

- Colors are set in `assets/css/style.css`:
  - `--brand: #009B77` (Emerald Green)
  - `--accent: #FF7A00` (Orange)
- Update logo at `assets/img/logo.svg`.

## Files

- `index.html` — page structure and UI
- `assets/css/style.css` — theme and components
- `assets/js/script.js` — products, cart, checkout, contact form
- `assets/js/chatbot.js` — chatbot UI + intents (add to cart, browse, checkout)
- `assets/data/products.json` — product catalog
- `assets/img/logo.svg` — placeholder logo

## Notes

- No backend server required.
- SEO meta and Open Graph tags included.
- Bootstrap and icons are loaded via CDN.
- Works great on Netlify, GitHub Pages, Vercel, or any static host.
