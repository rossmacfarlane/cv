import { addProgress, useUnlocked } from '../../utils/achievements';
import { WALLPAPERS, setWallpaper, useWallpaper } from '../wallpapers';
import { APPEARANCES, setAppearance, useAppearance } from '../appearance';
import { formatLongDate, formatTime, useClock } from '../useClock';
import { canVibrate, feedback, setFeedback, useFeedback } from '../feedback';

const Switch = ({ label, detail, on, disabled, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    className="switch-row"
    disabled={disabled}
    onClick={() => onChange(!on)}
  >
    <span className="switch-text">
      <span>{label}</span>
      {detail && <span className="muted">{detail}</span>}
    </span>
    <span className={`switch ${on ? 'on' : ''}`} aria-hidden="true" />
  </button>
);

const DECORATOR_GOAL = 5;

const Settings = () => {
  const current = useWallpaper();
  const { setting: appearance } = useAppearance();
  const unlocked = useUnlocked();
  const now = useClock();
  const { sounds, haptics } = useFeedback();
  const vibrates = canVibrate();

  const toggle = (key, on) => {
    setFeedback({ [key]: on });
    if (on) feedback('unlock');
  };

  const choose = (id) => {
    setWallpaper(id);
    addProgress('decorator', id, DECORATOR_GOAL);
  };

  const available = WALLPAPERS.filter((w) => !w.secret || unlocked.includes(w.secret));
  const hidden = WALLPAPERS.length - available.length;

  const surprise = () => {
    const others = available.filter((w) => w.id !== current.id);
    choose(others[Math.floor(Math.random() * others.length)].id);
  };

  return (
    <div className="settings">
      <div className="wallpaper-preview" style={{ background: current.background }} aria-hidden="true">
        <p className="wallpaper-preview-date">{formatLongDate(now)}</p>
        <p className="wallpaper-preview-time">{formatTime(now)}</p>
      </div>

      <h2 className="settings-heading">Appearance</h2>
      <div className="segmented" role="radiogroup" aria-label="Appearance">
        {APPEARANCES.map((a) => (
          <button
            key={a.id}
            type="button"
            role="radio"
            aria-checked={appearance === a.id}
            className={appearance === a.id ? 'selected' : undefined}
            onClick={() => setAppearance(a.id)}
          >
            <span aria-hidden="true">{a.icon}</span> {a.name}
          </button>
        ))}
      </div>
      <p className="settings-note muted settings-note-left">
        {appearance === 'auto' ? 'Matches your device.' : `Apps stay ${appearance}.`} The wallpaper doesn&apos;t change.
      </p>

      <h2 className="settings-heading">Sounds &amp; haptics</h2>
      <div className="switch-group">
        <Switch label="Sounds" detail="Taps, messages and secrets" on={sounds} onChange={(on) => toggle('sounds', on)} />
        <Switch
          label="Haptics"
          detail={vibrates ? 'Little buzzes as you tap' : "This browser can't vibrate"}
          on={haptics && vibrates}
          disabled={!vibrates}
          onChange={(on) => toggle('haptics', on)}
        />
      </div>

      <div className="settings-row">
        <h2 className="settings-heading">Wallpaper</h2>
        <button type="button" className="settings-link" onClick={surprise}>
          🎲 Surprise me
        </button>
      </div>

      <ul className="wallpaper-grid">
        {available.map((w) => (
          <li key={w.id}>
            <button
              type="button"
              className={`wallpaper-option ${w.id === current.id ? 'selected' : ''}`}
              onClick={() => choose(w.id)}
              aria-pressed={w.id === current.id}
            >
              <span className="wallpaper-swatch" style={{ background: w.background }} aria-hidden="true">
                {w.id === current.id && <span className="wallpaper-check">✓</span>}
              </span>
              <span className="wallpaper-name">{w.name}</span>
            </button>
          </li>
        ))}
        {hidden > 0 && (
          <li>
            <span className="wallpaper-option locked" title="Find the white rabbit to unlock it">
              <span className="wallpaper-swatch" aria-hidden="true">🔒</span>
              <span className="wallpaper-name">Secret</span>
            </span>
          </li>
        )}
      </ul>

      <p className="settings-note muted">Saved on this device. You can also type <code>wallpaper</code> in the Terminal.</p>
    </div>
  );
};

export default Settings;
