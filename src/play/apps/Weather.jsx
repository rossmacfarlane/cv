import { useMemo, useState } from 'react';
import { unlock } from '../../utils/achievements';
import { PLACE, forecast } from './weatherData';

// Refresh this many times and the sun finally comes out.
const REFRESHES_FOR_SUN = 5;

// Where the raindrops fall: fixed, so they don't jump about on re-render.
const DROPS = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${((i * 53) % 100) / 100}s`,
  duration: `${0.7 + ((i * 29) % 40) / 100}s`,
}));

const Weather = () => {
  const [now] = useState(() => new Date());
  const [refreshes, setRefreshes] = useState(0);
  const sunny = refreshes >= REFRESHES_FOR_SUN;
  const data = useMemo(() => forecast(now, refreshes, sunny), [now, refreshes, sunny]);
  const range = useMemo(() => {
    const lo = Math.min(...data.days.map((d) => d.lo));
    const hi = Math.max(...data.days.map((d) => d.hi));
    return { lo, span: Math.max(1, hi - lo) };
  }, [data]);

  const refresh = () => {
    const next = refreshes + 1;
    setRefreshes(next);
    if (next === REFRESHES_FOR_SUN) unlock('optimist');
  };

  const { current } = data;
  const status =
    refreshes === 0
      ? null
      : sunny
        ? 'Wait… is that the sun? ☀️ Check the 7-day forecast.'
        : `Still raining. (${refreshes}/${REFRESHES_FOR_SUN} refreshes, but who's counting)`;

  const tiles = [
    { icon: '💧', label: 'Chance of rain', value: '100%', note: 'Same as yesterday. And tomorrow.' },
    { icon: '🌬️', label: 'Wind', value: 'Bracing', note: 'Strong enough to turn an umbrella inside out.' },
    { icon: '☀️', label: 'UV index', value: '0', note: 'Sun cream optional. So is the sun.' },
    { icon: '💦', label: 'Humidity', value: 'Yes', note: 'Your hair has already given up.' },
    {
      icon: '🌅',
      label: 'Sunset',
      value: data.sunset,
      note: data.summer ? 'Light until bedtime, at least.' : 'Dark by teatime.',
    },
    { icon: '🧥', label: 'What to wear', value: 'A jacket', note: 'Yes, even in July.' },
  ];

  return (
    <div className={`weather-app ${sunny ? 'sunny' : ''}`}>
      {!sunny && (
        <div className="weather-rain" aria-hidden="true">
          {DROPS.map((drop, i) => (
            <span
              key={i}
              style={{ left: drop.left, animationDelay: drop.delay, animationDuration: drop.duration }}
            />
          ))}
        </div>
      )}

      <div className="weather-scroll">
        <header className="weather-now">
          <p className="weather-place">{PLACE}</p>
          <p className="weather-temp">{current.temp}°</p>
          <p className="weather-condition">{current.name}</p>
          <p className="weather-range">
            H:{data.high}° L:{data.low}° · Feels like {data.feelsLike}°
          </p>
          {current.note && <p className="weather-note">{current.note}</p>}
        </header>

        <section className="weather-card" aria-label="Hourly forecast">
          <p className="weather-card-title">Drizzle all day, with a chance of more drizzle.</p>
          <ol className="weather-hours">
            {data.hourly.map((h, i) => (
              <li key={i}>
                <span className="weather-hour">{h.label}</span>
                <span className="weather-icon" role="img" aria-label={h.name}>
                  {h.icon}
                </span>
                <span>{h.temp}°</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="weather-card" aria-label="7-day forecast">
          <p className="weather-card-title">7-day forecast</p>
          <ol className="weather-days">
            {data.days.map((d) => (
              <li key={d.label} className={d.name === 'Sunny spell' ? 'sun-day' : ''}>
                <span className="weather-day">{d.label}</span>
                <span className="weather-icon" role="img" aria-label={d.name}>
                  {d.icon}
                </span>
                <span className="weather-lo">{d.lo}°</span>
                <span className="weather-bar" aria-hidden="true">
                  <span
                    style={{
                      left: `${((d.lo - range.lo) / range.span) * 100}%`,
                      right: `${100 - ((d.hi - range.lo) / range.span) * 100}%`,
                    }}
                  />
                </span>
                <span>{d.hi}°</span>
              </li>
            ))}
          </ol>
          {sunny && <p className="weather-note">☀️ A sunny spell! About four minutes of it. Don't blink.</p>}
        </section>

        <div className="weather-tiles">
          {tiles.map((tile) => (
            <section key={tile.label} className="weather-card weather-tile" aria-label={tile.label}>
              <p className="weather-card-title">
                <span aria-hidden="true">{tile.icon}</span> {tile.label}
              </p>
              <p className="weather-tile-value">{tile.value}</p>
              <p className="weather-tile-note">{tile.note}</p>
            </section>
          ))}
        </div>

        <button type="button" className="weather-refresh" onClick={refresh} disabled={sunny}>
          {sunny ? 'Quit while you’re ahead' : '↻ Refresh, just in case'}
        </button>
        <p className="weather-status" aria-live="polite">
          {status}
        </p>
        <p className="weather-source">Data from looking out the window.</p>
      </div>
    </div>
  );
};

export default Weather;
