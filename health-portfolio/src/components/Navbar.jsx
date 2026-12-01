import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/authContextStore';

export default function Navbar() {
  const location = useLocation();
  const { isAuthenticated, isAdmin, logout, username } = useAuth();
  const navRef = useRef(null);
  const accountMenuRef = useRef(null);
  const [indicator, setIndicator] = useState(null);
  const [accountMenuPath, setAccountMenuPath] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(
    () => window.localStorage.getItem('portfolio-theme') === 'dark',
  );

  const isActive = (path) => location.pathname === path;
  const isAccountMenuOpen = accountMenuPath === location.pathname;

  useLayoutEffect(() => {
    const theme = isDarkMode ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('portfolio-theme', theme);
  }, [isDarkMode]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const activeLink = nav?.querySelector(':scope > ul > li > a[aria-current="page"]');
    if (!nav || !activeLink) {
      setIndicator(null);
      return undefined;
    }

    function updateIndicator() {
      const navBounds = nav.getBoundingClientRect();
      const linkBounds = activeLink.getBoundingClientRect();
      setIndicator({
        width: linkBounds.width,
        height: linkBounds.height,
        x: linkBounds.left - navBounds.left,
        y: linkBounds.top - navBounds.top,
      });
    }

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [location.pathname]);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!accountMenuRef.current?.contains(event.target)) {
        setAccountMenuPath(null);
      }
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setAccountMenuPath(null);
      }
    }

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return (
    <header>
      <div className="nav-container">
        <Link to="/" className="logo">
          <img src="/images/JB_logo.png" alt="Jordan Logo" />
        </Link>
        <nav ref={navRef}>
          <span
            className="nav-active-indicator"
            aria-hidden="true"
            style={indicator ? {
              width: indicator.width,
              height: indicator.height,
              opacity: 1,
              transform: `translate(${indicator.x}px, ${indicator.y}px)`,
            } : undefined}
          />
          <ul>
            <li>
              <Link to="/" className={isActive('/') ? 'active' : ''} aria-current={isActive('/') ? 'page' : undefined}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className={isActive('/about') ? 'active' : ''} aria-current={isActive('/about') ? 'page' : undefined}>
                About
              </Link>
            </li>
            <li>
              <Link to="/projects" className={isActive('/projects') ? 'active' : ''} aria-current={isActive('/projects') ? 'page' : undefined}>
                Projects
              </Link>
            </li>
            <li>
              <Link to="/services" className={isActive('/services') ? 'active' : ''} aria-current={isActive('/services') ? 'page' : undefined}>
                Services
              </Link>
            </li>
            <li>
              <Link to="/references" className={isActive('/references') ? 'active' : ''} aria-current={isActive('/references') ? 'page' : undefined}>
                References
              </Link>
            </li>
            <li>
              <Link to="/contact" className={isActive('/contact') ? 'active' : ''} aria-current={isActive('/contact') ? 'page' : undefined}>
                Contact
              </Link>
            </li>
            {!isAuthenticated && (
              <li>
                <Link to="/signup" className={isActive('/signup') ? 'active' : ''} aria-current={isActive('/signup') ? 'page' : undefined}>
                  Sign up
                </Link>
              </li>
            )}
            {!isAuthenticated && (
              <li>
                <Link to="/signin" className={isActive('/signin') ? 'active' : ''} aria-current={isActive('/signin') ? 'page' : undefined}>
                  Sign in
                </Link>
              </li>
            )}
            {isAuthenticated && (
              <li className="account-menu" ref={accountMenuRef}>
                <button
                  type="button"
                  className="account-menu-trigger"
                  aria-haspopup="true"
                  aria-expanded={isAccountMenuOpen}
                  onClick={() => setAccountMenuPath(isAccountMenuOpen ? null : location.pathname)}
                >
                  {username || 'Account'}
                  <span aria-hidden="true">{isAccountMenuOpen ? '▴' : '▾'}</span>
                </button>
                {isAccountMenuOpen && (
                  <div className="account-dropdown">
                    <Link to="/admin" onClick={() => setAccountMenuPath(null)}>
                      {isAdmin ? 'Admin Dashboard' : 'Dashboard'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuPath(null);
                        logout();
                      }}
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </li>
            )}
            <li>
              <button
                type="button"
                className="theme-toggle"
                aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-pressed={isDarkMode}
                onClick={() => setIsDarkMode((darkMode) => !darkMode)}
              >
                <span aria-hidden="true">{isDarkMode ? '☀' : '☾'}</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}