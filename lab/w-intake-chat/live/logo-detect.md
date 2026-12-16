# Logo detection on live sites

Run on 16 Dec 2026 with the local Chromium, the cheap read of `packages/site-look`, the home page of each site, no cost.

## frenchbakery.cafe

- logoFound: yes (https://frenchbakery.cafe/wp-content/uploads/2025/02/fb-logo-new-svg.svg)
- hint header-image: https://frenchbakery.cafe/wp-content/uploads/2025/02/fb-logo-new-svg.svg
- hint header-image: data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%200%200'%3E%3C/svg%3E
- hint icon: https://frenchbakery.cafe/wp-content/uploads/2021/10/cropped-logo_512x512-32x32.png
- hint icon: https://frenchbakery.cafe/wp-content/uploads/2021/10/cropped-logo_512x512-192x192.png
- hint icon: https://frenchbakery.cafe/wp-content/uploads/2021/10/cropped-logo_512x512-180x180.png
- hint og-image: https://frenchbakery.cafe/wp-content/uploads/2020/08/French-Bakery-Logo-Black-150.png

## alsuwaidi.ae

- logoFound: yes (https://alsuwaidi.ae/wp-content/uploads/2021/03/logo-full-300x15.jpg)
- hint header-image: https://alsuwaidi.ae/wp-content/uploads/2021/03/logo-full-300x15.jpg
- hint header-background: https://alsuwaidi.ae/wp-content/uploads/2021/05/logo-site-1.jpg
- hint icon: https://alsuwaidi.ae/wp-content/uploads/2021/03/fav.png
- hint og-image: https://alsuwaidi.ae/wp-content/uploads/2021/03/Mohammed-R-Alsuwaidi-new.jpg

## mediclinic.ae

- logoFound: yes (https://edge.sitecorecloud.io/mediclinicma888-mediclinicb5e1-prod1ddf-fa20/media/Project/Mediclinic/MCME/navigation/logo---blue.svg?h=48&iar=0&w=132)
- hint header-image: https://edge.sitecorecloud.io/mediclinicma888-mediclinicb5e1-prod1ddf-fa20/media/Project/Mediclinic/MCME/navigation/logo---blue.svg?h=48&iar=0&w=132
- hint header-image: https://edge.sitecorecloud.io/mediclinicma888-mediclinicb5e1-prod1ddf-fa20/media/Project/Mediclinic/MCME/navigation/Logo---white.svg?h=48&iar=0&w=132
- hint header-svg: https://www.mediclinic.ae/en#inline-svg-logo
- hint icon: https://www.mediclinic.ae/favicon.ico
- hint icon: https://www.mediclinic.ae/favicon.ico?favicon.1qgde16_6lbo_.ico
- hint og-image: https://edge.sitecorecloud.io/mediclinicma888-mediclinicb5e1-prod1ddf-fa20/media/Project/Mediclinic/MCME/navigation/logo---blue.svg?h=48&iar=0&w=132

## emaar.com

- logoFound: yes (https://www.emaar.com/en#inline-svg-logo)
- hint header-svg: https://www.emaar.com/en#inline-svg-logo
- hint icon: https://www.emaar.com/favicon.ico?favicon.21d_weh3r8hbn.ico
- hint icon: https://www.emaar.com/images/favicons/favicon-16x16.png
- hint icon: https://www.emaar.com/images/favicons/favicon-32x32.png
- hint icon: https://www.emaar.com/images/favicons/favicon.svg
- hint icon: https://www.emaar.com/images/favicons/apple-touch-icon.png
- hint og-image: https://uae-cms.emaar.com/uploads/home_hero_landscape_3b3a13b054_prod.jpg

## tashkeel.org

- logoFound: yes (https://tashkeel.org/dist/img/logo_tashkeel_lg_v2024.png?v=2)
- hint header-image: https://tashkeel.org/dist/img/logo_tashkeel_lg_v2024.png?v=2
- hint icon: https://tashkeel.org/favicon.ico
- hint icon: https://tashkeel.org/apple-icon-180x180.png?v=2
- hint icon: https://tashkeel.org/android-icon-192x192.png?v=2
- hint icon: https://tashkeel.org/favicon-32x32.png?v=2
- hint icon: https://tashkeel.org/favicon-16x16.png?v=2
- hint og-image: https://tashkeel.org/volumes/default/_1200x630_crop_center-center_82_none/Tashkeel-Social.png?mtime=1725901668

## What the first pass got wrong, and the fixes

First pass (same five kinds of site; a sixth, a property portal, refused
the automated load with an HTTP error and was replaced by emaar.com):

- mediclinic.ae: the header logo address was a Next.js image proxy
  address (`/_next/image?url=...`). Fixed: the real file named in `url`
  is returned (test `names the real file behind a Next.js image address`).
- emaar.com: no hint but the favicon, so `logoFound` was `yes` with the
  favicon as the "logo". The header logo is a link (id `header-brand`)
  holding inline svg glyphs. Fixed: a header link named logo or brand,
  or the one that goes to the site's own home, holding an image or an
  svg gives a hint; the study also prefers a header logo to an icon
  (tests `finds a brand link holding an svg, and not a plain text link`
  and `prefers a logo in the header to the site's icon`).
- CSS background logo (lead's follow-up): the read now also takes the
  computed `background-image` of elements named logo or brand in the
  header or inside the home link as a `header-background` hint (test
  with a served page; the live pass found one extra on alsuwaidi.ae, a
  second logo file in a header background). An upgrade may carry brand
  `none` only if the survey looked and found no hint AND the client
  said in the chat it has no logo (`noLogoConfirmedAt`, signed intake).
