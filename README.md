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
├── deploy.ps1            # One-command AWS S3 + CloudFront deploy
├── update-galleries.ps1  # Rebuilds gallery-manifest.js
└── Refresh Galleries.bat # Windows shortcut for the above
```

## Editing content

- **Text and sections:** `index.html`
- **Colours, spacing, layout:** `style.css`
- **Interactions:** `script.js`

## Adding gallery photos

1. Drop any images (any format, any file name) into `images/components/<sector>/`.
2. Run **Refresh Galleries.bat** (or `deploy.ps1`, which does it automatically).
3. Refresh the page.

## Deploying (AWS)

```powershell
.\deploy.ps1
```

Uploads the site and images to S3, invalidates CloudFront, and prints the live URL.
Requires an AWS CLI profile named `impact` with write access to the bucket.

## Credits

Third-party photo attributions are listed in `credits.html`.
