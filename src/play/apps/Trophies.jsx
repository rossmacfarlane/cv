import { ACHIEVEMENTS, useUnlocked } from '../../utils/achievements';

const Trophies = () => {
  const unlocked = useUnlocked();
  const found = unlocked.length;
  const total = ACHIEVEMENTS.length;

  return (
    <div className="trophies">
      <div className="trophies-summary">
        <p className="trophies-count">
          {found}<span className="muted">/{total}</span>
        </p>
        <p className="muted">secrets found</p>
        <div className="trophies-bar" role="progressbar" aria-valuenow={found} aria-valuemin={0} aria-valuemax={total}>
          <span style={{ width: `${(found / total) * 100}%` }} />
        </div>
      </div>

      <ul className="trophy-list">
        {ACHIEVEMENTS.map((a) => {
          const done = unlocked.includes(a.id);
          return (
            <li key={a.id} className={`trophy ${done ? 'done' : 'locked'}`}>
              <span className="trophy-icon" aria-hidden="true">{done ? a.icon : '🔒'}</span>
              <span className="trophy-text">
                <strong>{done ? a.title : '???'}</strong>
                <span className="muted">{done ? a.description : `Hint: ${a.hint}`}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Trophies;
