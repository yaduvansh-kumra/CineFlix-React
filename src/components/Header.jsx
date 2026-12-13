import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'TV Shows', to: '/tv-shows' },
  { label: 'Movies', to: '/movies' },
  { label: 'New & Popular', to: '/new-popular' },
  { label: 'My List', to: '/my-list' },
];

export default function Header({ active = '', showSearch = true }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 30);
  const { theme, toggleTheme, currentUser, signOut, searchQuery, setSearchQuery } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchQuery('');
    document.body.classList.remove('menu-open');
  }, [location.pathname, setSearchQuery]);

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  const toggleMenu = () => {
    setMenuOpen((open) => {
      document.body.classList.toggle('menu-open', !open);
      return !open;
    });
  };

  return (
    <header id="main-header" className={`primary-header${scrolled ? ' scrolled' : ''}`}>
      <div className="header-left">
        <Link to="/" className="brand-logo" aria-label="CineFlix Home">CINEFLIX</Link>
        <nav id="primary-nav" className={`primary-nav${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === '/'} className={({ isActive }) => (isActive || active === item.to ? 'active' : undefined)}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="header-right">
        {showSearch && (
          <label className="search-box" htmlFor="movie-search">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              id="movie-search"
              type="search"
              placeholder={active === '/movies' ? 'Search movies...' : active === '/tv-shows' ? 'Search TV shows...' : 'Search titles...'}
              autoComplete="off"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </label>
        )}
        <button id="theme-toggle" className="icon-button theme-button" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={toggleTheme}>☼</button>
        {currentUser ? (
          <div className="header-account">
            <span className="header-username">{currentUser.username}</span>
            <button className="btn-login" type="button" onClick={handleSignOut}>Sign Out</button>
          </div>
        ) : (
          <Link to="/login" className="btn-login">Sign In</Link>
        )}
        <button id="menu-toggle" className="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={toggleMenu}>
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </header>
  );
}
