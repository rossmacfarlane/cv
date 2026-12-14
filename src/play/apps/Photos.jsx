import { useCallback, useEffect, useRef, useState } from 'react';
import { feedback } from '../feedback';
import { ALBUMS, ONLY_PROFILE, PHOTOS, photoMeta } from './photosData';

const FAVOURITES_KEY = 'play-photos-favourites';
const SWIPE_PX = 50;

const loadFavourites = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVOURITES_KEY));
    return Array.isArray(saved) ? saved.filter((id) => PHOTOS.some((p) => p.id === id)) : [];
  } catch {
    return [];
  }
};

const saveFavourites = (ids) => {
  try {
    localStorage.setItem(FAVOURITES_KEY, JSON.stringify(ids));
  } catch {
    // Not remembered; favourites still work until the page closes.
  }
};

const altText = (photo) => photo.caption || photoMeta(photo) || 'Photo';

const Grid = ({ photos, onOpen }) => (
  <div className="photos-grid">
    {photos.map((photo) => (
      <button key={photo.id} type="button" className="photos-tile" onClick={() => onOpen(photo, photos)}>
        <img src={photo.src} alt={altText(photo)} loading="lazy" decoding="async" />
      </button>
    ))}
  </div>
);

const Viewer = ({ photos, index, onIndex, onClose, favourites, onFavourite }) => {
  const photo = photos[index];
  const start = useRef(null);
  const favourite = favourites.includes(photo.id);
  const meta = photoMeta(photo);

  const step = useCallback(
    (by) => {
      const next = index + by;
      if (next >= 0 && next < photos.length) {
        feedback('tap');
        onIndex(next);
      }
    },
    [index, photos.length, onIndex],
  );

  // Arrow keys flick through; Escape closes the photo, not the app.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      } else if (event.key === 'ArrowLeft') {
        step(-1);
      } else if (event.key === 'ArrowRight') {
        step(1);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [step, onClose]);

  return (
    <div
      className="photos-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={altText(photo)}
      onPointerDown={(event) => {
        start.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (start.current === null) return;
        const moved = event.clientX - start.current;
        start.current = null;
        if (Math.abs(moved) > SWIPE_PX) step(moved < 0 ? 1 : -1);
      }}
    >
      <div className="photos-viewer-bar">
        <button type="button" className="photos-viewer-close" onClick={onClose}>
          ‹ Back
        </button>
        <span className="photos-viewer-count">
          {index + 1} of {photos.length}
        </span>
        <button
          type="button"
          className={`photos-heart ${favourite ? 'on' : ''}`}
          onClick={() => onFavourite(photo.id)}
          aria-pressed={favourite}
          aria-label={favourite ? 'Remove from Favourites' : 'Add to Favourites'}
        >
          {favourite ? '♥' : '♡'}
        </button>
      </div>

      <div className="photos-stage">
        <img key={photo.id} src={photo.src} alt={altText(photo)} draggable="false" />
        {index > 0 && (
          <button type="button" className="photos-arrow prev" onClick={() => step(-1)} aria-label="Previous photo">
            ‹
          </button>
        )}
        {index < photos.length - 1 && (
          <button type="button" className="photos-arrow next" onClick={() => step(1)} aria-label="Next photo">
            ›
          </button>
        )}
      </div>

      {(photo.caption || meta) && (
        <div className="photos-caption">
          {photo.caption && <p>{photo.caption}</p>}
          {meta && <p className="muted">{meta}</p>}
        </div>
      )}
    </div>
  );
};

const Photos = () => {
  const [tab, setTab] = useState('library');
  const [album, setAlbum] = useState(null); // an album's name, or 'favourites'
  const [viewing, setViewing] = useState(null); // { photos, index }
  const [favourites, setFavourites] = useState(loadFavourites);

  const open = (photo, list) => {
    feedback('open');
    setViewing({ photos: list, index: list.indexOf(photo) });
  };

  const toggleFavourite = (id) => {
    feedback('tap');
    const next = favourites.includes(id) ? favourites.filter((f) => f !== id) : [...favourites, id];
    setFavourites(next);
    saveFavourites(next);
  };

  const favouritePhotos = PHOTOS.filter((p) => favourites.includes(p.id));
  const albums = [{ name: 'Favourites', id: 'favourites', photos: favouritePhotos }, ...ALBUMS.map((a) => ({ ...a, id: a.name }))];
  const openAlbum = albums.find((a) => a.id === album);

  return (
    <div className="photos-app">
      <div className="photos-scroll">
        {tab === 'library' && (
          <>
            <h2 className="photos-heading">Library</h2>
            <Grid photos={PHOTOS} onOpen={open} />
            {ONLY_PROFILE && (
              <div className="photos-empty">
                <span aria-hidden="true">📷</span>
                <p>More photos on the way. For now, it's just the one.</p>
              </div>
            )}
            <p className="photos-count">
              {PHOTOS.length} photo{PHOTOS.length === 1 ? '' : 's'}
            </p>
          </>
        )}

        {tab === 'albums' && !openAlbum && (
          <div className="photos-albums">
            {albums.map((a) => (
              <button
                key={a.id}
                type="button"
                className="photos-album"
                onClick={() => {
                  feedback('tap');
                  setAlbum(a.id);
                }}
              >
                <span className="photos-album-cover">
                  {a.photos[0] ? (
                    <img src={a.photos[0].src} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <span aria-hidden="true">{a.id === 'favourites' ? '♡' : '📷'}</span>
                  )}
                </span>
                <strong>{a.name}</strong>
                <span className="muted">{a.photos.length}</span>
              </button>
            ))}
          </div>
        )}

        {tab === 'albums' && openAlbum && (
          <>
            <div className="photos-album-head">
              <button type="button" className="photos-link" onClick={() => setAlbum(null)}>
                ‹ Albums
              </button>
              <h2 className="photos-heading">{openAlbum.name}</h2>
            </div>
            {openAlbum.photos.length ? (
              <Grid photos={openAlbum.photos} onOpen={open} />
            ) : (
              <div className="photos-empty">
                <span aria-hidden="true">♡</span>
                <p>No favourites yet. Open a photo and tap the heart.</p>
              </div>
            )}
          </>
        )}
      </div>

      <nav className="photos-tabs" aria-label="Photos">
        {[
          ['library', 'Library', '🖼️'],
          ['albums', 'Albums', '🗂️'],
        ].map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            className={tab === id ? 'active' : ''}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => {
              feedback('tap');
              setTab(id);
              setAlbum(null);
            }}
          >
            <span aria-hidden="true">{icon}</span>
            {label}
          </button>
        ))}
      </nav>

      {viewing && (
        <Viewer
          photos={viewing.photos}
          index={viewing.index}
          onIndex={(index) => setViewing((v) => ({ ...v, index }))}
          onClose={() => {
            feedback('close');
            setViewing(null);
          }}
          favourites={favourites}
          onFavourite={toggleFavourite}
        />
      )}
    </div>
  );
};

export default Photos;
