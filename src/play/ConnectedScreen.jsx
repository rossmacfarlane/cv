import { cvData } from '../data/cvData';

const firstName = cvData.about.name.split(' ')[0];

// What the phone shows while an app is open on the laptop.
const ConnectedScreen = ({ appName, onDisconnect }) => (
  <div className="connected-screen">
    <div className="connected-card">
      <span className="connected-icon" aria-hidden="true">💻</span>
      <p className="connected-title">Connected to {firstName}&apos;s laptop</p>
      <p className="connected-text">{appName} is open on the laptop.</p>
      <button type="button" className="connected-button" onClick={onDisconnect}>
        Disconnect
      </button>
    </div>
  </div>
);

export default ConnectedScreen;
