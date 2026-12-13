# Profile Picture Setup

The site uses two copies of the photo:

- `profile.webp` – shown on the page (set in `src/data/cvData.js`)
- `profile.jpg` – used in the structured data in `index.html`, and in the link preview images (see `scripts/og/`)

Keep both small. The photo displays at 200px, so 600×800 is plenty:

```bash
convert original.jpg -resize 600x800 -strip -quality 82 profile.webp
convert original.jpg -resize 600x800 -strip -interlace Plane -quality 82 profile.jpg
```
