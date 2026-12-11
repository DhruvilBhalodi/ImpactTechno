# Impact Techno Precision LLP — Website

Single-page marketing website for **Impact Techno Precision LLP**, a precision machining company in Shapar, Gujarat.

## Structure

```
.
├── index.html            # Home page
├── style.css             # All site styles
├── script.js             # Navigation, capability tabs, gallery
├── gallery-manifest.js   # Auto-generated list of gallery photos
├── 404.html              # Branded "page not found" page
├── credits.html          # Image attribution
├── images/               # All images, video and gallery photos
│   ├── industries/       # Industry section photos
│   └── components/       # Per-sector gallery photos
├── deploy-aws-legacy.ps1 # Old AWS deploy script (AWS copy decommissioned)
├── update-galleries.ps1  # Rebuilds gallery-manifest.js
└── Refresh Galleries.bat # Windows shortcut for the above
```

## Hosting

The site is served from **Cloudflare Pages**, built automatically from the `main`
branch of this repository. Any push to `main` republishes the live site at
https://impacttechnoprecision.com within a minute.

The previous AWS S3 + CloudFront copy has been decommissioned; `deploy.ps1` is
kept only for reference.

## Editing content

- **Text and sections:** `index.html`
- **Colours, spacing, layout:** `style.css`
- **Interactions:** `script.js`

## Adding gallery photos

1. Drop any images (any format, any file name) into `images/components/<sector>/`.
2. Run **Refresh Galleries.bat** (or `deploy.ps1`, which does it automatically).
3. Refresh the page.

## Deploying

Push to `main` — Cloudflare Pages builds and publishes automatically.

```powershell
git add -A
git commit -m "your message"
git push
```

No other step is required.

## Credits

Third-party photo attributions are listed in `credits.html`.
