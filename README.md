# Amol & Richa wedding invitation

Complete editable static website, exported December 1, 2026. Includes Hindi/English, personalized envelopes, event illustrations, fonts, seals, maps and background music. No npm install or build is needed.

## Publish on GitHub Pages

1. Create a GitHub repository, for example `amol-richa-wedding`. Choose Public if using GitHub Free.
2. Extract this ZIP. Upload **the contents of this folder** to the repository root: `index.html`, `style.css`, `invite.js`, all assets/subfolders and `.nojekyll`. Do not upload the ZIP itself or nest the entire folder inside the repository.
3. Commit/push to `main`.
4. Open repository **Settings → Pages**. Set Source to **Deploy from a branch**, select **main** and **/ (root)**, then Save.
5. Open the published URL shown in Pages settings. It will normally be `https://YOUR-USERNAME.github.io/amol-richa-wedding/`.

If using Git locally, run from the extracted folder (replace the repository URL):

```bash
git init -b main
git add .
git commit -m "Add wedding invitation"
git remote add origin https://github.com/YOUR-USERNAME/amol-richa-wedding.git
git push -u origin main
```

## Connect your domain

This site is configured for **amolgotrich.com** (see the `CNAME` file in the repository root).

1. In repository Settings → Pages → Custom domain, confirm `amolgotrich.com` is set (the committed `CNAME` file sets it automatically) and Save.
2. At your domain provider, set these DNS records for the root domain:

| Type | Host/name | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | agupt013.github.io |

The www target contains no repository name or `https://`. Replace conflicting root-domain website records; preserve email records.
3. Wait for the DNS check, then enable Enforce HTTPS when available. DNS and certificate setup can take up to 24 hours.

Official instructions:
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Preview and edit

From this folder run `python3 -m http.server 8000` (Windows: `py -m http.server 8000`), then open http://localhost:8000. Stop with Ctrl+C.

- `index.html`: names, family details, event dates/times, venues and map links. Update both `copy-hi` and `copy-en` text.
- `style.css`: colors, typography, spacing and responsive layout.
- `invite.js`: envelope animation, language controls, recipient personalization and music.
- `wedding-music.m4a`: current background track. Replace it using the same filename to change the music.
- Image/font files and subfolders: retain their paths. Font license files are included.

Music attempts to start automatically; browser rules may require the first tap. The music button controls playback. Use an HTTP preview rather than opening index.html as a local file.

## Personalized invitations

### Short guest codes (recommended)

Add a row to `guests.csv` with a short code plus the English and Hindi names:

```csv
code,name_en,name_hi
amol,Dr. Amol Gupta,डॉ. अमोल गुप्ता
"sharma",Mr. & Mrs. Sharma,श्री एवं श्रीमती शर्मा
```

Then share `amolgotrich.com/?g=amol`. This opens the full wedding invitation (every event card) in Hindi. Codes are not case-sensitive.

### Reception-only guest codes

For guests invited only to the reception, add a row to `reception-guests.csv` (same columns as `guests.csv`) and share `amolgotrich.com/reception/?r=CODE`. That page shows the English reception thumbnail (`reception-preview.jpg`) in WhatsApp; `?g=` links keep the wedding thumbnail (`preview.jpg`). WhatsApp reads the thumbnail from the page, not from the code, so always share the `/reception/` form. They see the reception card only, in English, with their name on the envelope. Keep reception codes different from the codes in `guests.csv`. The link with no code (`amolgotrich.com`) also shows the reception card in English, without a name. Guests can still switch language with the Hindi/English buttons.

For WhatsApp, put the `/reception/?r=` link in the `link` column of `guest-links.csv`; `tools/whatsapp_links.py` then uses the reception message (`RECEPTION_MESSAGE`) for that guest.

`reception/index.html` is generated from `index.html`: after any change to `index.html`, run `python3 tools/build_reception_page.py`.

For both lists: wrap a name in double quotes if it contains a comma, and save the file as UTF-8 (in Excel: *CSV UTF-8*). Both files are publicly viewable on the site.

### Names in the link

Append a guest name to your published URL:

`https://amolgotrich.com/?to=Dr.%20Amol%20Gupta`

For separate Hindi/English names use `to_hi` and `to_en`, for example:

`https://amolgotrich.com/?to_en=Dr.%20Amol%20Gupta&to_hi=डॉ.%20अमोल%20गुप्ता`

Without a name, the envelope keeps the blank recipient line. Relative asset paths work on both a GitHub project URL and a custom domain.

This export contains the current original Shubh Vivah site. Your hosted ChatGPT site is unchanged.
