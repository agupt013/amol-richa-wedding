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

Use the domain you own; no domain has been preconfigured in this export.

1. In repository Settings → Pages → Custom domain, enter your domain (without `https://`) and Save. GitHub creates a `CNAME` file. Pull that commit before your next local push.
2. At your domain provider, set these DNS records for the root domain:

| Type | Host/name | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | YOUR-USERNAME.github.io |

Replace YOUR-USERNAME with your GitHub username. The www target contains no repository name or `https://`. Replace conflicting root-domain website records; preserve email records.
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

Append a guest name to your published URL:

`https://YOUR-DOMAIN/?to=Dr.%20Amol%20Gupta`

For separate Hindi/English names use `to_hi` and `to_en`, for example:

`https://YOUR-DOMAIN/?to_en=Dr.%20Amol%20Gupta&to_hi=डॉ.%20अमोल%20गुप्ता`

Without a name, the envelope keeps the blank recipient line. Relative asset paths work on both a GitHub project URL and a custom domain.

This export contains the current original Shubh Vivah site. Your hosted ChatGPT site is unchanged.
