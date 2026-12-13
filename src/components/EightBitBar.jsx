/** Shown while 8-bit mode is on. */
const EightBitBar = ({ onExit }) => (
  <div className="eight-bit-bar" role="status">
    <span className="eight-bit-blink">▶</span> 8-BIT MODE
    <button type="button" onClick={onExit}>
      EXIT
    </button>
  </div>
);

export default EightBitBar;
