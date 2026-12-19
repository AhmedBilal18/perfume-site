# ARDY: perfume website

A simple static site for selling authentic perfumes and decants. Customers can:

- message you about a single perfume with the **WhatsApp** button on each product, or
- add several items to the **cart**, fill in their delivery details, and send the whole order to your WhatsApp in one message (cash on delivery).

No server, database or payment setup is needed.

## Editing the site

| What to change | File |
| --- | --- |
| Brand name, WhatsApp number, Instagram, currency, delivery note, **hero photo** | `js/config.js` |
| Products, sizes, prices, sold-out status, photos | `js/products.js` |
| Text on the page (hero, how to order, FAQ) | `index.html` |
| Colours and fonts | top of `css/style.css` |

**The products and prices in `js/products.js` are samples.** Replace them with your real stock and prices before sharing the site.

### Adding a product photo

1. Put the photo in the `images/` folder, for example `images/sauvage.jpg`. Square photos look best.
2. In `js/products.js`, set `image: "images/sauvage.jpg"` on that product.

Without a photo, the product shows a plain bottle outline.

### Labels and the Bestsellers row

Add `labels: ["Bestseller"]`, `labels: ["New"]` or both, for example `labels: ["Limited Edition", "New"]`, to a product in `js/products.js`. Labels appear on the product photo. Every product labelled **Bestseller** also shows in the Bestsellers row at the top of the home page. The current labels are samples.

### Shop pages

`shop.html` lists perfumes on their own, with sorting but no filter panel. Its links: `shop.html` (all), `shop.html?filter=men`, `?filter=women`, `?filter=unisex`, `?type=decant`. The Filter panel is on the home page.

### Adding the big photo at the top of the home page

Upload a wide photo (at least 1600 px wide) to `images/`, for example `images/hero.jpg`, then set `heroImage: "images/hero.jpg"` in `js/config.js`. Without one, the top of the page shows a plain dark background.

### Shop filters

The Filter panel builds its options from `js/products.js`:

- **Gender, Brand, Size, Price, Availability** come from each product's normal fields.
- **Scent family** uses `family`, and **Concentration** uses `concentration`.
- **Season** and **Day or night** use `details.seasons` and `details.time`.

A new brand or scent family appears in the filter automatically once a product uses it.

### Checkout

The cart's **Checkout** button opens `checkout.html`. It asks for:
- **Contact:** name, phone/WhatsApp number, and email (optional).
- **Delivery address:** address, area, city, province, postal code and landmark.
- **Payment:** cash on delivery.
- **Order note:** optional.

Pressing **Place order on WhatsApp** opens WhatsApp with the whole order and an order number (for example `ARDY-261219-6V4W`). The customer presses send. Nothing is stored on a server.

## Viewing it locally

Open `index.html` in any browser.

## Putting it online for free (GitHub Pages)

1. On GitHub, open the repository, then **Settings → Pages**.
2. Under "Build and deployment", choose **Deploy from a branch**, pick the branch and the `/ (root)` folder, and save.
3. After a minute or two the site is live at `https://<your-username>.github.io/perfume-site/`.

Add that link to your Instagram bio.
