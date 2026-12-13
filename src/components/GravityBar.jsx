/** Shown while gravity mode is on. */
const GravityBar = ({ onExit }) => (
  <div className="gravity-bar" role="status">
    <span>🍎 Gravity is on. Drag things around.</span>
    <button type="button" onClick={onExit}>
      Put it back
    </button>
  </div>
);

export default GravityBar;
