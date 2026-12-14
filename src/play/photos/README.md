# Photos for the Play mode Photos app

1. Drop images into this folder (`.jpg`, `.jpeg`, `.png`, `.webp` or `.avif`).
   Keep each one around 1600px on its longest side and under about 400 KB,
   since every visitor downloads the ones they look at.
2. Optionally add a caption, place, date and album for each file in
   `captions.js`.
3. Run `npm run build` (or `npm run dev`). New files are picked up
   automatically; no other code needs to change.

Strip location data from phone photos before adding them if you don't want
it public: the original files are published as they are.

Photos are shown newest first, using `date` from `captions.js`, then the
file name. The profile photo is always included.
