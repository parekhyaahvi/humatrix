
import { useEffect, useRef, useState } from 'react';
import { KeyRound, Menu, Moon, Sun, X } from 'lucide-react';
import BrandMark from './BrandMark';
import type { PageId } from './types';

interface NavbarProps {
  page: PageId;
  dark: boolean;
  onTheme: () => void;
  onNavigate: (page: PageId) => void;
  onSettings: () => void;
  configured: boolean;
}

const pages: { id: PageId; label: string }[] = [
  { id: 'overview', label: 'Home' },
  { id: 'explore', label: 'Explore data' },
  { id: 'predict', label: 'HDI predictor' },
  { id: 'scenarios', label: 'Scenarios' },
];

export default function Navbar({
  page,
  dark,
  onTheme,
  onNavigate,
  onSettings,
  configured,
}: NavbarProps) {
  const [open, setOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);

  // Close menu and manage keyboard interactions.
  useEffect(() => {
    if (!open) return;

    const activeLink =
      headerRef.current?.querySelector<HTMLAnchorElement>(
        'nav a[aria-current="page"]'
      ) ??
      headerRef.current?.querySelector<HTMLAnchorElement>('nav a');

    activeLink?.focus();

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuRef.current?.focus();
      }
    };

    const mediaQuery = window.matchMedia('(min-width: 1081px)');

    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    mediaQuery.addEventListener('change', handleResize);

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
      mediaQuery.removeEventListener('change', handleResize);
    };
  }, [open]);

  // Handle navigation.
  const navigate = (id: PageId) => {
    setOpen(false);
    onNavigate(id);
  };

  return (
    <header className="site-header" ref={headerRef}>
      <div className="nav-container">

        {/* Brand Logo */}
        <a
          className="site-brand"
          href="#overview"
          onClick={() => navigate('overview')}
          aria-label="Humatrix home"
        >
          <BrandMark size={30} />

          <span className="brand-name">Humatrix</span>
        </a>

        {/* Main Navigation */}
        <nav
          id="site-navigation"
          className={`site-navigation ${open ? 'is-open' : ''}`}
          aria-label="Main navigation"
        >
          {pages.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={page === item.id ? 'active' : ''}
              aria-current={
                page === item.id ? 'page' : undefined
              }
              onClick={() => navigate(item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Navigation Actions */}
        <div className="nav-actions">

          {/* AI settings */}
          <button
            type="button"
            className={`icon-button api-settings-button ${
              configured ? 'is-configured' : ''
            }`}
            aria-label="AI settings"
            title={
              configured
                ? 'AI settings · personal key configured'
                : 'AI settings · add your Groq key'
            }
            onClick={() => {
              setOpen(false);
              onSettings();
            }}
          >
            <KeyRound size={20} aria-hidden="true" />

            {configured && (
              <span className="connection-dot" />
            )}
          </button>

          {/* Dark / Light Theme */}
          <button
            type="button"
            className="icon-button theme-button"
            aria-label={
              dark
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
            title={
              dark
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
            onClick={onTheme}
          >
            {dark ? (
              <Sun size={20} aria-hidden="true" />
            ) : (
              <Moon size={20} aria-hidden="true" />
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            ref={menuRef}
            type="button"
            className="icon-button menu-toggle"
            aria-label={
              open ? 'Close navigation' : 'Open navigation'
            }
            aria-expanded={open}
            aria-controls="site-navigation"
            onClick={() => setOpen((previous) => !previous)}
          >
            {open ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>

        </div>
      </div>
    </header>
  );
}
