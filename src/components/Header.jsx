import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { scrollToElement } from '../utils/animations';
import { cvData } from '../data/cvData';

// Like Android's hidden developer options: tap the logo 7 times.
const TAPS_NEEDED = 7;
const TAP_GAP_MS = 1500;

const Header = ({ onSecret }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [devToast, setDevToast] = useState(null);
  const logoTaps = useRef({ count: 0, last: 0 });
  const [activeSection, setActiveSection] = useState('about');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      const sections = ['about', 'experience', 'education', 'skills', 'projects', 'contact'];
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const navItems = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'education', label: 'Education' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
  ];

  useEffect(() => {
    if (!devToast) return undefined;
    const id = setTimeout(() => setDevToast(null), 1800);
    return () => clearTimeout(id);
  }, [devToast]);

  const onLogoClick = (e) => {
    e.preventDefault();
    handleNavClick('about');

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

  const handleNavClick = (sectionId) => {
    scrollToElement(sectionId);
    setMenuOpen(false);
  };

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="nav container">
        <div className="nav-brand">
          <a href="#about" onClick={onLogoClick}>
            {cvData.about.name.split(' ').map((n) => n[0]).join('')}
          </a>
        </div>

        <div className="nav-right">
          <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={activeSection === item.id ? 'active' : ''}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            <a
              className="nav-play"
              href={`${import.meta.env.BASE_URL}play/`}
              title="The fun version of this CV"
            >
              ✨ Play
            </a>
            <button
              type="button"
              className="nav-print"
              onClick={() => window.print()}
              aria-label="Download CV as PDF"
            >
              PDF
            </button>
            <button
              type="button"
              className={`nav-toggle ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </nav>
      {/* Rendered on <body>: the header's blur would otherwise trap it at the top */}
      {devToast &&
        createPortal(
          <div className="dev-toast" key={devToast.key} role="status">
            {devToast.text}
          </div>,
          document.body,
        )}
    </header>
  );
};

export default Header;
