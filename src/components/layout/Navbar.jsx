import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Code2, Lock, Menu, Trophy, X } from 'lucide-react';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'LPR Marks', to: '/lpr-marks' },
  { label: 'Paper Class', to: '/paper-class' },
  { label: 'O/L Marks', hash: '#results' },
  { label: 'Timetable', hash: '#timetable' },
  { label: 'Gallery', hash: '#gallery' },
  { label: 'Reviews', hash: '#reviews' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHashClick = (e, hash) => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      e.preventDefault();
      navigate('/');
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  };

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <Link
          to="/"
          className="navbar__brand"
          aria-label="Nilushka Poornima O/L ICT Home"
          onClick={() => {
            setMenuOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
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
        </Link>

        <nav className="navbar__nav" aria-label="Primary navigation">
          {NAV_LINKS.map((item) =>
            item.to ? (
              <Link
                key={item.to}
                to={item.to}
                className="navbar__link"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={`${item.hash}-${item.label}`}
                href={`/${item.hash}`}
                className="navbar__link"
                onClick={(e) => handleHashClick(e, item.hash)}
              >
                {item.label}
              </a>
            )
          )}
          <a
            href="https://artofictcompetition.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="navbar__cta"
          >
            <Trophy size={16} />
            <span>Annual Competition</span>
          </a>
          <Link
            to="/admin"
            className="navbar__admin-btn"
            aria-label="Admin Login"
            title="Admin Login"
            onClick={() => setMenuOpen(false)}
          >
            <Lock size={15} />
          </Link>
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
          {NAV_LINKS.map((item) =>
            item.to ? (
              <Link
                key={item.to}
                to={item.to}
                className="navbar__mobile-link"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={`${item.hash}-${item.label}`}
                href={`/${item.hash}`}
                className="navbar__mobile-link"
                onClick={(e) => handleHashClick(e, item.hash)}
              >
                {item.label}
              </a>
            )
          )}
          <a
            href="https://artofictcompetition.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="navbar__cta"
            onClick={() => setMenuOpen(false)}
          >
            <Trophy size={16} />
            <span>Annual Competition</span>
          </a>
          <Link
            to="/admin"
            className="navbar__admin-btn navbar__admin-btn--mobile"
            aria-label="Admin Login"
            title="Admin Login"
            onClick={() => setMenuOpen(false)}
          >
            <Lock size={15} />
          </Link>
        </div>
      )}
    </header>
  );
}
