# Ribbon & Bloom

Plain HTML, CSS and JavaScript. No build step: open the folder in VS Code and use Live Server, or import the repo in Vercel (Framework: Other).

## Where things live
| To change | Edit |
|---|---|
| WhatsApp, delivery fees, bank account, budgets, ribbons | `js/config.js` |
| Products, prices, packaging, ready gifts | `js/catalog.js` |
| Colours, fonts, spacing | `css/tokens.css` |
| Photos | `assets/img/products/<product id>.webp`, square, about 800 x 800 |

Text in `[square brackets]` in `js/config.js` is waiting for the client. Visitors never see it: the page says "we confirm it with you" until you fill it in.

## Replace a stand-in photo
Products marked `stand: 1` in `js/catalog.js` use free Unsplash photos. Save her photo over the file with the same name, then delete `stand: 1`.

## Take a product off the site
Add `hide: true` to its line in `js/catalog.js`. Ready gifts that contain it disappear too.

## Turn on Paystack
1. Put the **public** key (`pk_test_...` first, then `pk_live_...`) in `paystackPublicKey` in `js/config.js`.
2. In Vercel, Project > Settings > Environment Variables, add `PAYSTACK_SECRET_KEY` with the **secret** key. Never put it in the code.
3. Redeploy and make a test payment. `api/verify-payment.js` checks the payment and the amount on the server. It only runs on Vercel, not in Live Server.

## Branches and Vercel
- Every push to a branch other than `main` gets its own preview link in Vercel.
- Merging into `main` updates the live site.

## Before launch
- Client confirms every price, and replaces the stand-in photos
- Bank details, delivery fees and times, opening hours, returns window
- Client approves the About, Delivery, Privacy and Terms wording
- With the real domain, make `og:image` a full address so WhatsApp link previews show the picture
