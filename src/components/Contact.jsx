import { cvData } from '../data/cvData';
import { ACHIEVEMENTS, useUnlocked } from '../utils/achievements';
import { NOW } from '../utils/dates';
import AICredit from './AICredit';
import { analyticsEnabled } from '../utils/analytics';
import Icon from './Icon';
import Section from './Section';

const Contact = () => {
  const { about } = cvData;
  const found = useUnlocked().length;

  return (
    <>
      <Section id="contact" title="Contact" className="contact">
        <p className="contact-text">
          Open to conversations about senior and staff engineering roles, mobile development, and
          interesting technical problems. The quickest way to reach me is email.
        </p>
        {about.email && (
          <a className="contact-email" href={`mailto:${about.email}`}>
            <Icon name="mail" size={18} /> {about.email}
          </a>
        )}
        <p className="contact-links">
          {about.linkedin && (
            <a href={about.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <Icon name="arrow" size={12} />
            </a>
          )}
          {about.github && (
            <a href={about.github} target="_blank" rel="noopener noreferrer">
              GitHub <Icon name="arrow" size={12} />
            </a>
          )}
        </p>
      </Section>

      <footer className="footer">
        <p>
          © {NOW.getFullYear()} {about.name} · Built with React and Vite <AICredit />
        </p>
        {analyticsEnabled && (
          <p className="footer-note">Visits are counted anonymously with GoatCounter: no cookies, nothing personal.</p>
        )}
        <a className="secrets-counter" href={`${import.meta.env.BASE_URL}play/#trophies`}>
          🏆 {found}/{ACHIEVEMENTS.length} secrets found
        </a>
      </footer>
    </>
  );
};

export default Contact;
