import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cvData } from '../data/cvData';
import { getAssetUrl } from '../utils/logoUtils';
import { useTheme } from '../utils/theme';
import Icon from './Icon';
import { PDF_FILE, PDF_URL, prettyUrl } from '../utils/cvPdf';
import { unlock } from '../utils/achievements';
import { track } from '../utils/analytics';

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

// Like Android's hidden developer options: tap the logo 7 times.
const TAPS_NEEDED = 7;
const TAP_GAP_MS = 1500;

const PLAY_URL = `${import.meta.env.BASE_URL}play/`;
const TERMINAL_URL = `${import.meta.env.BASE_URL}terminal/`;
const SITE_URL = 'https://rossmacfarlane.github.io/cv/';

// The PDF is made when the site is built, so in development fall back to printing.
const onPdfClick = (e) => {
  unlock('pdf');
  track('pdf-download', 'Downloaded the PDF');
  if (import.meta.env.DEV) {
    e.preventDefault();
    window.print();
  }
};

/** Which section is on screen, for highlighting the nav. */
const useActiveSection = () => {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        setActive(SECTIONS.at(-1).id);
        return;
      }
      let current = SECTIONS[0].id;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.3) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return active;
};

const scrollToSection = (id) => {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
};

/**
 * The sidebar (name, photo, links and section nav) and, on smaller screens,
 * a slim bar along the top with a menu.
 */
const Header = ({ onSecret }) => {
  const { about, experience } = cvData;
  const current = experience.find((job) => job.endDate === 'Present');
  const photo = about.profilePicture ? getAssetUrl(about.profilePicture) : null;

  const active = useActiveSection();
  const [theme, toggleTheme] = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [devToast, setDevToast] = useState(null);
  const logoTaps = useRef({ count: 0, last: 0 });

  useEffect(() => {
    if (!devToast) return undefined;
    const id = setTimeout(() => setDevToast(null), 1800);
    return () => clearTimeout(id);
  }, [devToast]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const goTo = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollToSection(id);
  };

  const onLogoClick = (e) => {
    goTo(e, 'about');

    const taps = logoTaps.current;
    const now = e.timeStamp;
    taps.count = now - taps.last < TAP_GAP_MS ? taps.count + 1 : 1;
    taps.last = now;

    const left = TAPS_NEEDED - taps.count;
    if (left === 0) {
      taps.count = 0;
      setDevToast({ text: 'You are now a developer!', key: now });
      onSecret?.();
    } else if (left <= 4) {
      setDevToast({ text: `You are now ${left} step${left > 1 ? 's' : ''} away from being a developer.`, key: now });
    }
  };

  const initials = about.name.split(' ').map((n) => n[0]).join('');
  const brand = (
    <a href="#about" className="brand" onClick={onLogoClick} aria-label={`${about.name}, back to top`}>
      {initials}
    </a>
  );

  const themeButton = (
    <button
      type="button"
      className="icon-button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  );

  const navLinks = SECTIONS.map(({ id, label }) => (
    <li key={id}>
      <a
        href={`#${id}`}
        className={active === id ? 'active' : undefined}
        aria-current={active === id ? 'location' : undefined}
        onClick={(e) => goTo(e, id)}
      >
        {label}
      </a>
    </li>
  ));

  return (
    <>
      <header className={`topbar ${menuOpen ? 'open' : ''}`}>
        {brand}
        <div className="topbar-actions">
          <a className="play-link" href={PLAY_URL}>
            <Icon name="sparkles" /> Play
          </a>
          {themeButton}
          <button
            type="button"
            className="icon-button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="topbar-menu"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={18} />
          </button>
        </div>
        <nav id="topbar-menu" className="topbar-menu" hidden={!menuOpen} aria-label="Sections">
          <ul>{navLinks}</ul>
          <a className="text-button" href={PDF_URL} download={PDF_FILE} onClick={onPdfClick}>
            <Icon name="download" /> Download PDF
          </a>
          <a className="text-button" href={TERMINAL_URL}>
            <Icon name="terminal" /> Terminal version
          </a>
        </nav>
      </header>

      <aside className="sidebar">
        <div className="sidebar-brand">{brand}</div>

        <div className="profile">
          {photo && <img className="avatar" src={photo} alt="" width="88" height="88" />}
          <h1 className="name">{about.name}</h1>
          <p className="headline">
            {about.title}
            {current && <span> at {current.company}</span>}
          </p>
          <p className="location">
            <Icon name="pin" size={14} /> {about.location}
          </p>
          <ul className="profile-links">
            {about.email && (
              <li>
                <a href={`mailto:${about.email}`}>
                  <Icon name="mail" size={14} /> <span className="screen-label">Email</span>
                  <span className="print-label">{about.email}</span>
                </a>
              </li>
            )}
            {about.linkedin && (
              <li>
                <a href={about.linkedin} target="_blank" rel="noopener noreferrer">
                  <span className="screen-label">LinkedIn</span>
                  <span className="print-label">{prettyUrl(about.linkedin)}</span> <Icon name="arrow" size={12} />
                </a>
              </li>
            )}
            {about.github && (
              <li>
                <a href={about.github} target="_blank" rel="noopener noreferrer">
                  <span className="screen-label">GitHub</span>
                  <span className="print-label">{prettyUrl(about.github)}</span> <Icon name="arrow" size={12} />
                </a>
              </li>
            )}
            <li className="print-only">
              <a href={SITE_URL}>{prettyUrl(SITE_URL)}</a>
            </li>
          </ul>
        </div>

        <nav className="sidebar-nav" aria-label="Sections">
          <ul>{navLinks}</ul>
        </nav>

        <div className="sidebar-actions">
          <a className="play-link" href={PLAY_URL} title="The fun version of this CV">
            <Icon name="sparkles" /> Play mode
          </a>
          <a
            className="icon-button"
            href={PDF_URL}
            download={PDF_FILE}
            onClick={onPdfClick}
            aria-label="Download CV as PDF"
            title="Download PDF"
          >
            <Icon name="download" />
          </a>
          <a className="icon-button" href={TERMINAL_URL} aria-label="Terminal version of this CV" title="Terminal version">
            <Icon name="terminal" />
          </a>
          {themeButton}
        </div>
      </aside>

      {/* Rendered on <body> so nothing on the page can trap it */}
      {devToast &&
        createPortal(
          <div className="dev-toast" key={devToast.key} role="status">
            {devToast.text}
          </div>,
          document.body,
        )}
    </>
  );
};

export default Header;
