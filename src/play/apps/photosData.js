import captions from '../photos/captions';
import { formatMonth } from '../utils';

// Every image dropped into src/play/photos, as a URL Vite can serve.
const files = import.meta.glob('../photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const fileName = (path) => path.split('/').pop();

const fromFolder = Object.entries(files).map(([path, src]) => {
  const name = fileName(path);
  const info = captions[name] ?? {};
  return {
    id: name,
    src,
    caption: info.caption ?? '',
    place: info.place ?? '',
    date: info.date ?? '',
    album: info.album ?? '',
  };
});

const profile = {
  id: 'profile',
  src: `${import.meta.env.BASE_URL}profile.jpg`,
  caption: 'The profile photo. Every CV needs one.',
  place: '',
  date: '',
  album: '',
};

// Newest first; undated photos after dated ones, then by file name.
const byDate = (a, b) => {
  if (a.date !== b.date) {
    if (!a.date) return 1;
    if (!b.date) return -1;
    return b.date.localeCompare(a.date);
  }
  return a.id.localeCompare(b.id);
};

export const PHOTOS = [...fromFolder.sort(byDate), profile];

/** True until real photos have been added to the folder. */
export const ONLY_PROFILE = fromFolder.length === 0;

/** Albums named in captions.js, biggest first. */
export const ALBUMS = Object.values(
  PHOTOS.reduce((albums, photo) => {
    if (photo.album) {
      albums[photo.album] ??= { name: photo.album, photos: [] };
      albums[photo.album].photos.push(photo);
    }
    return albums;
  }, {}),
).sort((a, b) => b.photos.length - a.photos.length || a.name.localeCompare(b.name));

/** "Isle of Skye · Jun 2024", or whichever parts there are. */
export const photoMeta = (photo) => [photo.place, photo.date && formatMonth(photo.date)].filter(Boolean).join(' · ');
