# CasaShoes

CasaShoes is a responsive footwear storefront for browsing products, managing a cart, and placing cash-on-delivery orders in Morocco. It also includes customer accounts, order history, and a separate admin dashboard for handling orders.

The site is built with plain HTML, CSS, and JavaScript. There is no frontend build step or package manager to install.

## What’s included

- Product catalogue with search, category filters, product details, and image galleries
- Shopping cart and checkout with Moroccan phone-number validation
- Customer sign-in, order history, and saved favourites
- Admin sign-in and an order dashboard with status management and CSV export
- Supabase integration for authentication, orders, and reviews
- Progressive Web App manifest and service worker for install and offline support

## Run locally

You’ll need a local static web server; opening `index.html` directly does not support service workers.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). The site loads product data from `js/products.js` and images from `images/`.

## Project layout

```text
.
├── css/                 Storefront styles
├── images/              Product photography and app icons
├── js/                  Storefront, cart, checkout, and admin scripts
├── admin-login.html     Admin sign-in
├── admin.html           Order management dashboard
├── index.html           Storefront
├── manifest.json        Storefront PWA settings
├── admin-manifest.json  Admin PWA settings
├── service-worker.js    Storefront caching and offline behavior
└── vercel.json          Vercel cache headers and URL settings
```

## Supabase

The browser client is initialized in `js/supabase-client.js`. The admin data service also has Supabase configuration in `js/admin-supabase.js`.

The app expects Supabase Auth and database tables for `profiles`, `orders`, and `order_items`. The storefront can also read approved entries from `reviews`. This repository does not include a database schema or migration, so configure those tables, relationships, and Row Level Security policies in your Supabase project before using the app with a new database.

The admin account must have an `admin` role in `profiles`. The login code displays a SQL promotion command when an account needs that role; only run it for an account you control.

The Supabase anon key is used by browser code and is not a server secret. Keep Row Level Security enabled and never put a Supabase `service_role` key in frontend code or commit it to GitHub. If you connect your own Supabase project, update the URL and anon key in the browser client and admin data service.

Checkout writes orders directly to Supabase from the browser.

## Deploy to Vercel

1. Push the project to a GitHub repository.
2. In Vercel, import that repository.
3. Use the **Other** framework preset. There is no frontend build command; serve the project from the repository root.
4. Deploy, then test the storefront, account flows, checkout, and admin sign-in on the deployed URL.

Vercel serves the static site. The service worker and install prompt require HTTPS, which Vercel provides on deployed sites.

## Push to GitHub

Create the empty `wamyyy/e-choes` repository on GitHub, then run these commands from the project folder:

```bash
git init
git add .
git commit -m "Add CasaShoes storefront"
git branch -M main
git remote add origin https://github.com/wamyyy/e-choes.git
git push -u origin main
```

Before publishing, check that the repository contains no passwords, service-role keys, or other private credentials. The frontend anon key is designed for browser use, but database access still needs appropriate Row Level Security policies.