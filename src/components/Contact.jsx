import { cvData } from '../data/cvData';
import { ACHIEVEMENTS, useUnlocked } from '../utils/achievements';

const Contact = () => {
  const { about } = cvData;
  const found = useUnlocked().length;

  return (
    <section id="contact" className="section contact-section">
      <div className="container">
        <div className="contact-content scroll-reveal">
          <h2 className="section-title">Get in Touch</h2>
          <p className="contact-text">
            Based in Dunfermline, Scotland. Open to discussing senior and staff engineering roles,
            mobile development opportunities, and interesting technical challenges.
          </p>
          <div className="contact-links">
            {about.email && (
              <a href={`mailto:${about.email}`} className="contact-button">
                <span>📧</span>
                <span>Email Me</span>
              </a>
            )}
            {about.linkedin && (
              <a
                href={about.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-button"
              >
                <span>💼</span>
                <span>LinkedIn</span>
              </a>
            )}
            {about.github && (
              <a
                href={about.github}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-button"
              >
                <span>💻</span>
                <span>GitHub</span>
              </a>
            )}
          </div>
          <a className="secrets-counter" href={`${import.meta.env.BASE_URL}play/#trophies`}>
            🏆 {found}/{ACHIEVEMENTS.length} secrets found
          </a>
        </div>
      </div>
    </section>
  );
};

export default Contact;

