// 8-bit mode for the classic CV: a pixel font, a retro palette (App.css,
// html.eight-bit) and pixelated photos and logos.

const FONT_ID = 'font-8bit';
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap';

// How many pixels across each image gets redrawn at.
const IMAGES = [
  ['.avatar', 22],
  ['.org-logo img', 12],
];

/** Redraw an image at a tiny size; CSS then scales it up without smoothing. */
const pixelate = (img, size, crop) => {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (crop) {
    // Square from the middle, like the photo's object-fit: cover.
    const side = Math.min(w, h);
    canvas.width = size;
    canvas.height = size;
    ctx.drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
  } else {
    canvas.width = size;
    canvas.height = Math.max(1, Math.round((size * h) / w));
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }
  try {
    return canvas.toDataURL();
  } catch {
    return null;
  }
};

/** Switch 8-bit mode on. Returns a function that switches it off. */
export const startEightBit = () => {
  if (!document.getElementById(FONT_ID)) {
    const link = document.createElement('link');
    link.id = FONT_ID;
    link.rel = 'stylesheet';
    link.href = FONT_URL;
    document.head.appendChild(link);
  }
  document.documentElement.classList.add('eight-bit');

  let active = true;
  const swapped = [];
  const waiting = [];

  for (const [selector, size] of IMAGES) {
    for (const img of document.querySelectorAll(selector)) {
      const swap = () => {
        if (!active) return;
        const url = pixelate(img, size, img.classList.contains('avatar'));
        if (!url) return;
        swapped.push([img, img.getAttribute('src')]);
        img.src = url;
      };
      if (img.complete && img.naturalWidth) swap();
      else {
        // Logos further down load lazily: pixelate them when they arrive.
        img.addEventListener('load', swap, { once: true });
        waiting.push([img, swap]);
      }
    }
  }

  return () => {
    active = false;
    for (const [img, swap] of waiting) img.removeEventListener('load', swap);
    for (const [img, src] of swapped) img.src = src;
    document.documentElement.classList.remove('eight-bit');
  };
};
