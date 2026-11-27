import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const location = useLocation();
  const navRef = useRef(null);
  const [indicator, setIndicator] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(
    () => window.localStorage.getItem('portfolio-theme') === 'dark',
  );

  const isActive = (path) => location.pathname === path;

  useLayoutEffect(() => {
    const theme = isDarkMode ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('portfolio-theme', theme);
  }, [isDarkMode]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const activeLink = nav?.querySelector('a[aria-current="page"]');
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
            <li>
              <Link to="/admin" className={isActive('/admin') ? 'active' : ''} aria-current={isActive('/admin') ? 'page' : undefined}>
                Admin
              </Link>
            </li>
            <li>
              <Link to="/signup" className={isActive('/signup') ? 'active' : ''} aria-current={isActive('/signup') ? 'page' : undefined}>
                Sign up
              </Link>
            </li>
            <li>
              <Link to="/signin" className={isActive('/signin') ? 'active' : ''} aria-current={isActive('/signin') ? 'page' : undefined}>
                Sign in
              </Link>
            </li>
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