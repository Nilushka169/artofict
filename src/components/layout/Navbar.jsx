import { useEffect, useState } from 'react';
import { Code2, Menu, Trophy, X } from 'lucide-react';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'LPR Marks', href: '#results' },
  { label: 'O/L Marks', href: '#results' },
  { label: 'Timetable', href: '#timetable' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Reviews', href: '#reviews' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <a href="#top" className="navbar__brand" aria-label="Nilushka Poornima O/L ICT Home">
          <div className="navbar__logo-box">
            {!logoError ? (
              <img
                src="/logo.png"
                alt="Nilushka Poornima ICT Logo"
                className="navbar__logo-img"
                onError={() => setLogoError(true)}
              />
            ) : (
              <Code2 size={22} strokeWidth={2.4} />
            )}
          </div>
          <div className="navbar__brand-text">
            <span className="navbar__brand-name">NILUSHKA POORNIMA</span>
            <span className="navbar__brand-sub">INFORMATION &amp; COMMUNICATION TECHNOLOGY</span>
          </div>
        </a>

        <nav className="navbar__nav" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a key={`${item.href}-${item.label}`} href={item.href} className="navbar__link">
              {item.label}
            </a>
          ))}
          <a href="https://artofictcompetition.vercel.app" target="_blank" rel="noopener noreferrer" className="navbar__cta">
            <Trophy size={16} />
            <span>Annual Competition</span>
          </a>
        </nav>

        <button
          type="button"
          className="navbar__toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="navbar__mobile">
          {NAV_LINKS.map((item) => (
            <a
              key={`${item.href}-${item.label}`}
              href={item.href}
              className="navbar__mobile-link"
              onClick={handleLinkClick}
            >
              {item.label}
            </a>
          ))}
          <a href="#competition" className="navbar__cta" onClick={handleLinkClick}>
            <Trophy size={16} />
            <span>Annual Competition</span>
          </a>
        </div>
      )}
    </header>
  );
}
