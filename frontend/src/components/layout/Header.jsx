import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../common/Button';

function MenuIcon({ open }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      {open ? (
        <path d="M18 6L6 18M6 6l12 12" />
      ) : (
        <path d="M4 7h16M4 12h16M4 17h16" />
      )}
    </svg>
  );
}

export function Header({
  brandName = siteConfig.brandName,
  brandSubtitle = siteConfig.brandSubtitle,
  logoTo = '/',
  logo = null,
  navItems = siteConfig.defaultNavItems,
  primaryAction = { label: 'Quick Quote' },
  onPrimaryAction,
  phoneDisplay = siteConfig.contact.phoneDisplay,
  phoneHref = siteConfig.contact.phoneHref,
  authUser = null,
  onLogout,
  showUtilityBar = true,
  className = '',
}) {
  const menuId = useId();
  const navRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handlePointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const handleActionClick = () => {
    closeMenu();
    if (primaryAction?.onClick) {
      primaryAction.onClick();
    } else {
      onPrimaryAction?.();
    }
  };

  const handleLogoutClick = () => {
    closeMenu();
    onLogout?.();
  };

  const renderPrimaryButton = (isMobile = false) => {
    if (!primaryAction) return null;

    if (primaryAction.to) {
      return (
        <Link
          to={primaryAction.to}
          onClick={closeMenu}
          className={`inline-flex min-h-11 items-center justify-center rounded-lg bg-av-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-av-steel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue ${
            isMobile ? 'w-full py-2.5' : 'shadow-sm'
          }`}
        >
          {primaryAction.label}
        </Link>
      );
    }

    return (
      <Button
        variant="primary"
        size={isMobile ? 'md' : 'sm'}
        fullWidth={isMobile}
        label={primaryAction.label}
        onClick={handleActionClick}
      />
    );
  };

  return (
    <header
      className={`sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md ${className}`.trim()}
    >
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {showUtilityBar && (
        <div className="hidden border-b border-slate-800 bg-av-navy text-xs text-slate-200 md:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium text-sky-200">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-400"
                />
                Guildford Trade Counter · {siteConfig.address.suburb}{' '}
                {siteConfig.address.state} {siteConfig.address.postcode}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                |
              </span>
              <span>{siteConfig.dispatch.carriers}</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-slate-300">ABN {siteConfig.abn}</span>
              <a
                href={phoneHref}
                className="font-semibold text-amber-300 underline-offset-4 hover:text-amber-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
              >
                Trade Desk: {phoneDisplay}
              </a>
              {authUser && (
                <>
                  <span className="text-slate-400" aria-hidden="true">
                    |
                  </span>
                  <span className="text-slate-200">
                    Signed in:{' '}
                    <strong className="font-semibold text-white">
                      {authUser.name}
                    </strong>
                  </span>
                  {onLogout && (
                    <button
                      type="button"
                      onClick={handleLogoutClick}
                      className="cursor-pointer font-semibold text-sky-200 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                    >
                      Sign out
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3 sm:h-18 sm:gap-6">
          <Link
            to={logoTo}
            onClick={closeMenu}
            className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
          >
            {logo ?? (
              <BrandLogo brandName={brandName} subtitle={brandSubtitle} />
            )}
          </Link>

          <nav
            ref={navRef}
            aria-label="Primary"
            className="flex items-center gap-2 sm:gap-3"
          >
            <ul className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end ?? item.to === '/'}
                    className={({ isActive }) =>
                      `inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors xl:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue ${
                        isActive
                          ? 'bg-sky-50 font-semibold text-av-navy underline decoration-av-blue decoration-2 underline-offset-8'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-av-navy'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>

            {primaryAction && (
              <div className="hidden items-center min-[400px]:flex">
                {renderPrimaryButton(false)}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-controls={menuId}
              aria-expanded={menuOpen}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-av-navy shadow-xs transition-colors hover:bg-slate-50 lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
            >
              <MenuIcon open={menuOpen} />
              <span>Menu</span>
            </button>

            {menuOpen && (
              <ul
                id={menuId}
                className="absolute top-full right-4 left-4 z-40 mt-2 rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/15 sm:left-auto sm:right-6 sm:w-80 lg:hidden"
              >
                {navItems.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end ?? item.to === '/'}
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `flex min-h-11 items-center justify-between rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue ${
                          isActive
                            ? 'border-l-4 border-av-blue bg-sky-50 font-semibold text-av-navy'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-av-navy'
                        }`
                      }
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}

                {authUser && onLogout && (
                  <li className="mt-2 border-t border-slate-200 pt-2">
                    <div className="px-3.5 py-1.5 text-xs text-slate-500">
                      Signed in as{' '}
                      <strong className="text-av-navy">{authUser.name}</strong>
                    </div>
                    <Button
                      variant="outline"
                      size="md"
                      fullWidth
                      label="Sign out"
                      onClick={handleLogoutClick}
                    />
                  </li>
                )}

                {primaryAction && (
                  <li className="mt-2 border-t border-slate-200 pt-2 min-[400px]:hidden">
                    {renderPrimaryButton(true)}
                  </li>
                )}
              </ul>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
