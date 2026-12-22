# ARDY: perfume website

A simple static site for selling authentic perfumes and decants. Customers can:

- message you about a single perfume with the **WhatsApp** button on each product, or
- add several items to the **cart**, fill in their delivery details, and send the whole order to your WhatsApp in one message. They can pay cash on delivery, or by JazzCash, Easypaisa or bank transfer.

No server, database or payment gateway is needed. Prepaid orders are confirmed by the payment screenshot the customer sends on WhatsApp.

## Editing the site

| What to change | File |
| --- | --- |
| Brand name, WhatsApp number, Instagram, currency, **delivery fee**, **payment account details**, **hero photo** | `js/config.js` |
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

### Adding to cart from a card

The bag button on a product card opens a side pane with the photo, price (and price per ml), a button for each size, a link to the full page and **Add to cart**. Adding opens the cart. The sizes and prices come from each product's `options` in `js/products.js`.

### Messages bar at the top of the home page

The dark bar above the header rotates up to 3 messages. Edit them in `announcements` in `js/config.js` (text, plus an optional link). `{freeDeliveryFrom}` in a message is replaced with the free-delivery amount. One message shows on its own, without arrows.

### Tab icon

`favicon.svg` (browser tab), `favicon-32.png` (older browsers) and `apple-touch-icon.png` (iPhone home screen) show the RD monogram, drawn from the logo's Cormorant Garamond letters.

### Shop pages

`shop.html` lists perfumes on their own, with sorting but no filter panel. The menu's Shop links are For Him (`?filter=men`), For Her (`?filter=women`), Unisex (`?filter=unisex`) and Decant sets (`?type=set`). `shop.html` on its own, `?type=decant` and `?type=bottle` also work. The Filter panel is on the home page.

### Decant sets

A set (for example a "Summer Set" of 4 × 10 ml) is an entry in `js/products.js` with `kind: "set"`, a `contains` list and one price. There is a sample, "Discovery Set for Him", at the end of the file to copy; the instructions are at the top of the file. A set's page lists the perfumes inside, and orders list them too. Give a set a `gender` only if it should also appear under For Him, For Her or Unisex.

### The sliding banner at the top of the home page

The top of the home page is a sliding banner. Edit the slides in `heroSlides` in `js/config.js`: each has a photo, a small line, a title, a sentence and a button (an optional second button too). Up to 3 slides are shown. Slides crossfade every 6 seconds, can be swiped, and pause on hover or with the pause button.

- `fit: "bottle"` is for a product photo on a white background: it is shown in a soft spotlight.
- `fit: "photo"` is for a square or upright styled photo (like the Aventus one): it sits on the right (on top on phones) and fades into the slide colour set with `bg`, e.g. `bg: "#4a3d36"`.
- `fit: "cover"` is for a wide lifestyle photo (at least 1600 px wide) that fills the whole banner.

An empty list (`heroSlides: []`) shows the plain "Find your signature scent" banner.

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
- **Payment:** cash on delivery, JazzCash, Easypaisa or bank transfer.
- **Order note:** optional.

Pressing **Place order on WhatsApp** opens WhatsApp with the whole order and an order number (for example `ARDY-261219-6V4W`). The customer presses send. Nothing is stored on a server.

### Payments and delivery

All of these are in `js/config.js`:
- `deliveryFee` (450) is charged on orders below `freeDeliveryFrom` (20,000). Orders of 20,000 or more get free delivery. The checkout shows the fee, the total, and how much more is needed for free delivery.
- `payments` lists the payment methods. **Fill in your JazzCash, Easypaisa and bank account details** there. Until a method's details are filled in, the checkout tells the customer you will send the details on WhatsApp. Once they are filled in, the details are shown at checkout and on the order screen.
- To remove a method, delete its entry from `payments`.

## Viewing it locally

Open `index.html` in any browser.

## Putting it online for free (GitHub Pages)

1. On GitHub, open the repository, then **Settings → Pages**.
2. Under "Build and deployment", choose **Deploy from a branch**, pick the branch and the `/ (root)` folder, and save.
3. After a minute or two the site is live at `https://<your-username>.github.io/perfume-site/`.

Add that link to your Instagram bio.
