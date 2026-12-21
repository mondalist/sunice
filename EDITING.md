# Working on SUN ICE going forward

Here's how to keep editing this site after launch without breaking anything.

## Where the site lives

- **This project** is your source of truth — edit here.
- **Netlify** is the host — it serves whatever you upload to it.
- **drinksunice.com** is the domain — points at Netlify.

You make changes in this project → publish to Netlify → the live site updates.

## How to publish a change

**Easiest (drag & drop):**
1. Download the project as a zip from this app
2. Go to https://app.netlify.com → your SUN ICE site → "Deploys" tab
3. Drag the zip onto the "Drag and drop your site output folder here" area
4. New version is live in ~30 seconds

**Better (Git, recommended once stable):**
1. Push the project to GitHub
2. In Netlify → Site settings → Build & deploy → connect the repo
3. Every push to `main` auto-deploys

**Best (skip Netlify UI entirely):**
1. Install Netlify CLI: `npm install -g netlify-cli`
2. From a local copy: `netlify deploy --prod`

## Things to watch out for when editing

### 1. The age gate
Lives in `scripts/age-gate.js`. To test, open the site, then in DevTools console run:
```js
localStorage.removeItem('sunice_age_ok_v1')
```
…and refresh. To change the look, edit the inline CSS at the top of that file.

### 2. The contact form
- Netlify auto-detects forms on deploy — the form named `contact` in `contact.html` and `opt-out` in `opt-out.html` will appear in your Netlify dashboard under **Forms**.
- Submissions show up there. Set up email notifications: Netlify → Forms → Settings → Form notifications → add your email.
- Free tier: 100 submissions/month. Plenty for now.

### 3. Plausible analytics
- Sign up at https://plausible.io, add the domain `drinksunice.com`, and your stats will start populating within minutes of deploy.
- The script tag is already in every page; no further code changes needed.

### 4. URLs
- New page? Add it to `sitemap.xml` and (if you want a pretty URL) add a line to `_redirects` like `/about /about.html 200`.
- Removed a page? Add a 301 in `_redirects` so the old URL goes somewhere sensible.
- Don't touch the existing Shopify redirects in `_redirects` — they're keeping your SEO ranking from cratering.

### 5. The OG image
- Lives at `assets/og/sun-ice-8-flavors-rtd-cocktail-og-image.jpg` (1200×630, 8-flavor lineup). The older `og-default.png` is no longer used.
- If you want a per-page OG image (e.g. a different photo for the Retailer Hub), drop a 1200×630 PNG in `assets/og/` and update that page's `<meta property="og:image">` line.
- Test previews at https://opengraph.xyz before announcing on social.

### 6. The locator data
- Pulled live from the Supabase feed set in `find.html` (`window.SUN_ICE_STORE_FEED`). It republishes Mon/Wed/Fri after the VIP run — nothing to do on the site.
- `scripts/retailers.json` is only a fallback snapshot used if the feed is unreachable. Refresh it occasionally with `scripts/build-retailers.mjs` or by saving a copy of the live feed over it.
- To move the feed, change the one URL in `find.html`.

### 7. Legal pages
- `privacy.html` and `opt-out.html` currently have placeholder text.
- **Paste your actual privacy policy** from the old Shopify page (`drinksunice.com/pages/sun-ice-privacy-policy`) into the marked section in `privacy.html`. Same for opt-out.

## Things you should NOT change without thinking

- `_redirects` — controls URL routing. Breaking this breaks SEO.
- `robots.txt` and `sitemap.xml` — Google reads these. Update sitemap when you add pages.
- The canonical tags in `<head>` — these tell Google what URL to index. Keep them matching the page's actual public URL.

## Post-launch one-time checklist

- [ ] Verify the site in Google Search Console → submit `sitemap.xml`
- [ ] Verify in Bing Webmaster Tools too
- [ ] Set up Plausible at plausible.io
- [ ] Set up Netlify Forms email notifications
- [ ] Test the OG preview at https://opengraph.xyz
- [ ] Test all 4 Shopify-era URLs (e.g. `/pages/store-locator`) and confirm they 301 to the new equivalent
- [ ] Paste real privacy + opt-out policy text into the placeholder pages

### 7. Header nav and links
- The header nav is the same on every page: Flavors, FAQ, Wholesale, Media, Find in store. If you add a page to it, add it to every .html file (including press/).
- Link to pages with root-relative pretty URLs (`/wholesale`, `/press/sun-ice-trendhunter`), never `wholesale.html`, so search engines see one URL per page that matches the canonical tag.

### 8. Web-sized images
- The homepage uses compressed WebP copies in `assets/web/`. The full-size originals in `assets/bottles/` and `assets/imagery/` stay for the Retailer Hub downloads. If you replace a homepage image, make a WebP copy (about 400 px wide for bottles, 900 px for photos) and point the page at it.
