import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../common/Button';

function MenuToggleIcon({ open }) {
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
  const headerRef = useRef(null);
  const innerRef = useRef(null);
  const menuRef = useRef(null);
  const lastCollapsedWidthRef = useRef(0);

  const [isWide, setIsWide] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const isSignedIn = Boolean(authUser);
  const primaryLabel = primaryAction?.label;

  useEffect(() => {
    if (
      typeof HTMLElement !== 'undefined' &&
      !Object.hasOwn(HTMLElement.prototype, 'popover')
    ) {
      import('@oddbird/popover-polyfill');
    }
  }, []);

  useLayoutEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return undefined;

    let rafId = null;

    const syncLayout = (forceMeasure = false) => {
      const currentWidth = header.getBoundingClientRect().width;
      const currentlyWide = header.classList.contains('is-wide');

      // Skip re-measuring while collapsed unless the header gets wider
      if (
        !forceMeasure &&
        !currentlyWide &&
        currentWidth <= lastCollapsedWidthRef.current
      ) {
        return;
      }

      header.classList.add('is-measuring', 'is-wide');
      const fits = inner.scrollWidth <= inner.clientWidth + 1;

      if (fits) {
        lastCollapsedWidthRef.current = 0;
        if (menu.hasAttribute('popover')) {
          menu.removeAttribute('popover');
        }
        setMenuOpen(false);
      } else {
        header.classList.remove('is-wide');
        lastCollapsedWidthRef.current = currentWidth;
        if (menu.getAttribute('popover') !== 'auto') {
          menu.setAttribute('popover', 'auto');
        }
      }

      setIsWide(fits);

      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      rafId = requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    syncLayout(true);

    const observer = new ResizeObserver(() => syncLayout(false));
    observer.observe(header);
    observer.observe(menu);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [navItems, primaryLabel, isSignedIn]);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return undefined;

    const handleToggle = (event) => {
      setMenuOpen(event.newState === 'open');
    };

    menu.addEventListener('toggle', handleToggle);
    return () => menu.removeEventListener('toggle', handleToggle);
  }, []);

  const closeMobileMenu = () => {
    const menu = menuRef.current;
    if (!isWide && menu?.hidePopover) {
      try {
        menu.hidePopover();
      } catch {
        // popover may already be closed
      }
    }
  };

  const handleActionClick = () => {
    closeMobileMenu();
    if (primaryAction?.onClick) {
      primaryAction.onClick();
    } else {
      onPrimaryAction?.();
    }
  };

  const handleLogoutClick = () => {
    closeMobileMenu();
    onLogout?.();
  };

  const renderPrimaryControl = (isMobile = false) => {
    if (!primaryAction) return null;

    if (primaryAction.to) {
      return (
        <Link
          to={primaryAction.to}
          onClick={isMobile ? closeMobileMenu : undefined}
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
      ref={headerRef}
      className={`av-site-header sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md ${
        isWide ? 'is-wide' : ''
      } ${className}`.trim()}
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

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={innerRef}
          className="av-header-inner flex h-16 items-center justify-between gap-3 sm:h-18 sm:gap-6"
        >
          <Link
            to={logoTo}
            onClick={closeMobileMenu}
            className="inline-flex min-h-11 items-center rounded-lg px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
          >
            {logo ?? (
              <BrandLogo brandName={brandName} subtitle={brandSubtitle} />
            )}
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              popoverTarget={menuId}
              popoverTargetAction="toggle"
              aria-controls={menuId}
              aria-expanded={menuOpen}
              className="av-menu-button inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-av-navy shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
            >
              <MenuToggleIcon open={menuOpen} />
              <span>Menu</span>
            </button>

            <ul
              id={menuId}
              ref={menuRef}
              className="av-site-menu rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/15"
            >
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end ?? item.to === '/'}
                    onClick={closeMobileMenu}
                    className={({ isActive }) => {
                      const base =
                        'flex min-h-11 items-center justify-between rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue';
                      if (!isActive) {
                        return `${base} text-slate-700 hover:bg-slate-100 hover:text-av-navy`;
                      }
                      return isWide
                        ? `${base} bg-sky-50 font-semibold text-av-navy underline decoration-av-blue decoration-2 underline-offset-8`
                        : `${base} border-l-4 border-av-blue bg-sky-50 font-semibold text-av-navy`;
                    }}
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

              {!isWide && authUser && onLogout && (
                <li className="av-mobile-only-item mt-2 border-t border-slate-200 pt-2">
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

              {!isWide && primaryAction && (
                <li className="av-mobile-only-item mt-2 border-t border-slate-200 pt-2 min-[400px]:hidden">
                  {renderPrimaryControl(true)}
                </li>
              )}
            </ul>

            {primaryAction && (
              <div className="hidden items-center min-[400px]:flex">
                {renderPrimaryControl(false)}
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
