# Raj Graphics – Kankotri catalogue website

Next.js 16 (App Router, TypeScript, Tailwind) + Supabase (database, photo storage, admin login) + Vercel (hosting).

## Step 1 setup

### 1. Run it on your computer
Needs Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local
npm run dev
```
Open http://localhost:3000. You'll see the logo and a message that Supabase is not set up yet. That's expected.

### 2. Create the Supabase project
1. Go to supabase.com → **New project**. Name it `raj-graphics` and pick the **Mumbai (ap-south-1)** region, which is closest to Surat.
2. Go to **Project Settings → API Keys**. Copy the **Project URL** and the **Publishable key** into `.env.local`.
3. Put the shop's WhatsApp number in `.env.local`, for example `919876543210`.

### 3. Create the tables
Go to Supabase → **SQL Editor → New query**, paste everything from `supabase/schema.sql`, and click **Run**.
This creates:
- **Tables:** `categories`, `designs`, `design_photos`, `admins`
- **Security rules:** anyone can read, only admins can change data
- **Storage:** the public `designs` photo bucket
- **Data:** the 6 starting categories

Restart `npm run dev` and refresh the page. The 6 categories should now appear in English and Gujarati.

### 4. Create your admin login
1. Supabase → **Authentication → Users → Add user**. Enter your email and a password, and tick "Auto confirm".
2. Supabase → **Authentication → Sign In / Providers**. Turn **off** "Allow new users to sign up" so nobody else can create an account.
3. In the SQL Editor, run this with your email:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'YOUR-EMAIL@example.com';
   ```

### 5. Put the code on GitHub
Create an empty repo called `raj-graphics` on GitHub first (no README), then:
```bash
git init
git add .
git commit -m "Step 1: project setup and database"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/raj-graphics.git
git push -u origin main
```
`.env.local` is never uploaded, so your keys stay on your computer.

## Step 2: admin panel

### Update from step 1
If you already ran `schema.sql` in step 1, run this once in **SQL Editor**. It lets the admin panel replace and delete photo files:
```sql
create policy "admin read photos" on storage.objects for select
  using (bucket_id = 'designs' and public.is_admin());
```
(New projects get this automatically from `schema.sql`.)

### Using the admin panel
Open http://localhost:3000/admin (on the live site, `yourdomain/admin`) and log in with your admin email.

- **Designs:** search by code or name, filter by category, then **Edit** or **Delete**. 20 designs show per page.
- **Categories:**
  - Add with an English and Gujarati name
  - Edit the names
  - Change the order with ▲ ▼
  - Delete (the designs move to "Uncategorised" and are not deleted)
- **+ New design:**
  - Up to 6 photos. The first one is the main photo; use ← → or **Make main** to change the order.
  - Code, name, category, range, price per card, minimum quantity, offer % and end date, size, paper, and ready-in days
  - Tick Most popular or Trending
  - Untick **Show on website** to hide a design without deleting it

Photos are made smaller in the browser (WebP, about 100–180 KB) before upload. On a phone, "Add photos" lets you pick from the gallery or take a photo.

## Step 3: customer pages

### Addresses
| English | Gujarati | Page |
|---|---|---|
| `/` | `/gu` | Home: search, offer banner, categories, ranges, most popular, today's offers |
| `/category/box-kankotri` | `/gu/category/box-kankotri` | One category, with Budget / Medium / Heavy buttons |
| `/range/heavy` | `/gu/range/heavy` | All designs in one range |
| `/offers` | `/gu/offers` | All designs with an offer running |
| `/popular` | `/gu/popular` | Popular and trending designs |
| `/search?q=RG-1045` | `/gu/search?q=…` | Search by code or name |
| `/design/RG-1045` | `/gu/design/RG-1045` | Design page: swipe photos, price, minimum order, details, WhatsApp |

- The **EN / ગુજરાતી** button switches language but stays on the same page.
- Long lists show 24 designs first, then a "Show more" button.

### Speed and updates
- Customer pages are cached, so they open fast and Supabase isn't asked for every visitor.
- When you save, delete or change anything in the admin panel, the cache is cleared and customers see the change straight away.
- The cache also refreshes by itself every hour, so offers disappear after their end date.
- Each design page visit adds 1 to its view count, which is used to order "most popular".

### Shop details in the footer
Fill in `src/lib/shop.ts`: address, phone, opening hours, and Google Maps link. Empty fields are hidden.

### WhatsApp
- Put the shop number in `.env.local` as `NEXT_PUBLIC_WHATSAPP_NUMBER` (for example 919876543210).
- Once the site is live, also set `NEXT_PUBLIC_SITE_URL`. The WhatsApp message will then include a link to the exact design.

## Design & WhatsApp (update 2)
- **Look:** Royal Indian style – logo blue + gold on ivory, Playfair Display / Noto Serif Gujarati headings, toran garland, mandala, and a different gold pattern and banner on every page (`src/app/globals.css`, `src/components/site/PageHero.tsx`, `Ornaments.tsx`).
- **WhatsApp button** (`src/components/site/WhatsAppLink.tsx`, `src/lib/whatsapp.ts`):
  - Phones open the WhatsApp app directly (`whatsapp://`). If the app is not installed, it falls back to wa.me.
  - Computers open WhatsApp Web directly.
  - The message includes the design code, name, price, minimum quantity and a link to the design page.
- **Photo in WhatsApp:** WhatsApp doesn't let websites attach photos. Instead, the design link shows a preview with the design photo. The picture is made by `/og/design/<code>` (JPEG, 1200×630), using `sharp`.
- **Site address for previews:** on Netlify this is automatic. With your own domain, set `NEXT_PUBLIC_SITE_URL=https://yourdomain` in Netlify and redeploy.

## PDF Kankotri (digital invitations)
- **Existing database:** run `supabase/update-pdf-kankotri.sql` once in the Supabase SQL Editor. It adds the "PDF Kankotri" category and removes the column from the earlier PDF test. New installs get this from `schema.sql`.
- **Any category can be a PDF category:** Admin → Categories → tick **PDF category**.
- **Adding a design in a PDF category:**
  1. Choose the category first, then click **Upload PDF**.
  2. In the browser, every page becomes a picture with the Raj Graphics logo tiled diagonally across it. The watermark is burned in and can't be removed.
  3. Only these pictures are uploaded. The original PDF never leaves your computer.
  4. Pictures added by hand in a PDF category get the watermark too.
- **Limits:** max 20 pages per design and 40 MB per PDF file.
- **Price** is per PDF, and there's no minimum quantity.
- **Customers** see "per PDF", the page count, and a note that the final PDF comes without the watermark. WhatsApp messages say "per PDF (digital invitation)".
- **Technical:** the PDF reader is `pdfjs-dist` (pinned version). Its helper file is in `public/pdf.worker.min.mjs`. If you update `pdfjs-dist`, copy the new `node_modules/pdfjs-dist/build/pdf.worker.min.mjs` there too.

## Project structure
```
supabase/schema.sql        database tables, security rules, storage bucket
src/proxy.ts               protects /admin pages (needs login)
src/lib/supabase/          Supabase clients (browser + server)
src/lib/pricing.ts         offer price, offer end date, WhatsApp link
src/lib/i18n.ts            English / Gujarati text
src/lib/types.ts           data types
src/lib/image.ts           photo compression (browser)
src/lib/admin-data.ts      delete design + friendly error messages
src/components/admin/      admin screens (shell, design list, categories, design form)
src/app/admin/login        login page
src/app/admin/(panel)/     admin pages: designs, categories, new / edit design
src/app/[lang]/            customer pages (en = English, gu = Gujarati)
src/app/actions.ts         clears the page cache after admin changes
src/lib/catalog.ts         cached data for customer pages
src/lib/shop.ts            shop address / phone / hours for the footer
src/components/site/       customer page parts (header, cards, gallery, WhatsApp button…)
```

## How it works
- **Price** is per card. The offer price = price × (100 − offer %) / 100, rounded. An offer ends automatically after its end date (India time).
- **Photos:** position 0 is the main photo, shown on the home and category pages. All photos show on the design page.
- **Deleting a category** keeps its designs. They become "Uncategorised" (`category_id = null`).
- **Hiding a design:** `is_visible = false` hides it from customers without deleting it.

## Next steps
- Step 4: go live on Vercel and connect the domain
