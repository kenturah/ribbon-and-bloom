# Ribbon & Bloom

Plain HTML, CSS and JavaScript. No build step: open the folder in VS Code and use Live Server, or import the repo in Vercel (Framework: Other).

## Where things live
| To change | Edit |
|---|---|
| WhatsApp, delivery fees, bank account, budgets, ribbons | `js/config.js` |
| Products, prices, packaging, ready gifts | The dashboard (`admin.html`) once the database is connected. `js/catalog.js` is only the starting list |
| Dashboard | `admin.html`, `js/admin.js`, `css/admin.css`; `js/db.js` talks to the database |
| Colours, fonts, spacing | `css/tokens.css` |
| Photos | `assets/img/products/<product id>.webp`, square, about 800 x 800 |

Text in `[square brackets]` in `js/config.js` is waiting for the client. Visitors never see it: the page says "we confirm it with you" until you fill it in.

## Replace a stand-in photo
Products marked `stand: 1` in `js/catalog.js` use free Unsplash photos. Save her photo over the file with the same name, then delete `stand: 1`.

## Take a product off the site
Add `hide: true` to its line in `js/catalog.js`. Ready gifts that contain it disappear too.

## The dashboard
Open `admin.html`. With no database in `js/config.js` it runs in **practice mode**: changes stay in that browser only.

### Connect the database (once)
1. In Supabase, make a new project. In the SQL Editor run `supabase/1-setup.sql`, then `supabase/2-products.sql`.
2. Authentication > Users > Add user > Create new user. Tick Auto Confirm User. Then put that email in `supabase/3-owner.sql` and run it.
3. Authentication > Sign In / Providers: switch off "Allow new users to sign up".
4. Project Settings > API Keys: copy the project URL and the **publishable** key into `supabaseUrl` and `supabaseKey` in `js/config.js`. Never the secret key.
5. Push. Sign in at `/admin.html` and change a price; the shop shows it within about a minute.

How it stays safe: visitors can read products but never orders, only the login in `admins` can change anything, and the database works out every order total from its own prices.

## Turn on Paystack
1. Put the **public** key (`pk_test_...` first, then `pk_live_...`) in `paystackPublicKey` in `js/config.js`.
2. In Vercel, Project > Settings > Environment Variables, add `PAYSTACK_SECRET_KEY` (from Paystack) and `SUPABASE_SECRET_KEY` (from Supabase, `sb_secret_...`). Never put either in the code.
3. Redeploy and make a test payment. `api/verify-payment.js` checks the payment and the amount on the server. It only runs on Vercel, not in Live Server.

## Branches and Vercel
- Every push to a branch other than `main` gets its own preview link in Vercel.
- Merging into `main` updates the live site.

## Before launch
- Client confirms every price, and replaces the stand-in photos
- Bank details, delivery fees and times, opening hours, returns window
- Client approves the About, Delivery, Privacy and Terms wording
- With the real domain, make `og:image` a full address so WhatsApp link previews show the picture
