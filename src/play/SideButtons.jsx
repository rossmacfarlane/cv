import { MAX_VOLUME, useFeedback } from './feedback';

/** The phone's physical buttons, on the frame (computer screens only). */
export const SideButtons = ({ onPower, onVolume }) => (
  <div className="phone-buttons">
    <button type="button" className="phone-btn volume-up" aria-label="Volume up" title="Volume up" onClick={() => onVolume(1)} />
    <button type="button" className="phone-btn volume-down" aria-label="Volume down" title="Volume down" onClick={() => onVolume(-1)} />
    <button type="button" className="phone-btn power" aria-label="Side button" title="Side button" onClick={onPower} />
  </div>
);

/** The volume pill that shows briefly after a volume button is pressed. */
export const VolumeHud = () => {
  const { sounds, volume } = useFeedback();
  const level = sounds ? volume / MAX_VOLUME : 0;
  return (
    <div className="volume-hud" role="status" aria-label={sounds ? `Volume ${volume} of ${MAX_VOLUME}` : 'Sounds off'}>
      <span className="volume-fill" style={{ height: `${level * 100}%` }} />
      <span className="volume-icon" aria-hidden="true">
        {level === 0 ? '🔇' : level < 0.5 ? '🔉' : '🔊'}
      </span>
    </div>
  );
};
