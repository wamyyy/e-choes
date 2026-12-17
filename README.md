# CasaShoes
 
CasaShoes is an online sneaker store in Morocco. Browse Adidas and Nike models, add them to your cart and order with cash on delivery.
 
## 🌐 Visit the store
 
**[casashoes.store](https://casashoes.store/)**
 
## About
 
- Adidas Samba, Campus and Nike Air Force 1
- Search, filters, product pages with image galleries and favourites
- Cart and checkout with Moroccan phone number validation and a WhatsApp link to confirm the order
- Customer accounts and order history
- Admin dashboard to manage orders, with status updates and CSV export
- Works on phone and desktop, and can be installed as an app
 
## How it's built
 
No framework and no build step: the store is plain HTML, CSS and JavaScript.
 
| What | Used for |
|---|---|
| HTML, CSS, JavaScript | The whole store (cart, checkout, filters, accounts) |
| [Supabase](https://supabase.com) | Login, customer accounts, orders and reviews |
| [Tailwind CSS](https://tailwindcss.com) | Styling of the admin pages |
| [Google Fonts](https://fonts.google.com) (Inter, Outfit) | Typography |
| WhatsApp (`wa.me` links) | Order confirmation message |
| PWA (manifest + service worker) | Install as an app and offline support |
| [Vercel](https://vercel.com) | Hosting |
| Git and GitHub | Version control |
 
## Run locally
 
Use a local web server, because service workers don't work when you open `index.html` directly.
 
```bash
python -m http.server 8000
```
 
Then open <http://localhost:8000>.
 
## Project layout
 
```text
├── index.html            Store
├── admin-login.html      Admin sign-in
├── admin.html            Order dashboard
├── css/                  Styles
├── js/                   Store, cart, checkout and admin scripts
├── images/               Product photos and app icons
├── manifest.json         Store PWA settings
├── admin-manifest.json   Admin PWA settings
├── service-worker.js     Caching and offline support
└── vercel.json           Vercel cache headers
```
 
Products are listed in `js/products.js`.
 
## Supabase
 
The client is set up in `js/supabase-client.js` and `js/admin-supabase.js`. The app uses Supabase Auth and the tables `profiles`, `orders`, `order_items` and `reviews`. The repository doesn't include a database schema, so to use your own project you need to create these tables, turn on Row Level Security, and replace the URL and anon key in those two files.
 
An admin is an account with the `admin` role in `profiles`.
 
The anon key is meant to be public, but never put a `service_role` key in this repository.
 
## Deploy
 
On Vercel, import the repository, choose the **Other** preset and leave the build command empty. Vercel serves the static files and provides the HTTPS that the service worker needs.
 
##By Ayoub EL WAMY##
