import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../common/Button';

/**
 * Responsive site navigation header for AirVault (Advanced Air Parts Pty Ltd).
 * Follows Modern Web Guidance for responsive navigation bars:
 * - Single semantic <nav aria-label="Primary"> landmark across mobile & desktop
 * - Measures natural inline fit via ResizeObserver (no brittle hard-coded breakpoint)
 * - Uses native popover="auto" on narrow viewports and inline flex row when wide
 * - Identifies the current route via aria-current="page" with non-color visual cues
 */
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

  // Conditionally load popover polyfill only if browser lacks native Popover API
  useEffect(() => {
    if (
      typeof HTMLElement !== 'undefined' &&
      !Object.hasOwn(HTMLElement.prototype, 'popover')
    ) {
      import('@oddbird/popover-polyfill');
    }
  }, []);

  // Measure whether inline nav fits cleanly; collapse to popover when narrow
  useLayoutEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return undefined;

    let rafId = null;

    const syncLayout = (forceMeasure = false) => {
      const currentWidth = header.getBoundingClientRect().width;
      const currentlyWide = header.classList.contains('is-wide');

      // While collapsed, only re-measure when the header grows wider to avoid layout thrashing
      if (
        !forceMeasure &&
        !currentlyWide &&
        currentWidth <= lastCollapsedWidthRef.current
      ) {
        return;
      }

      header.classList.add('is-measuring');
      header.classList.add('is-wide');

      const fits = inner.scrollWidth <= inner.clientWidth + 1;

      if (!fits) {
        header.classList.remove('is-wide');
        lastCollapsedWidthRef.current = currentWidth;
      } else {
        lastCollapsedWidthRef.current = 0;
      }

      const wasOpen =
        !fits &&
        (menu.matches?.(':popover-open') ||
          menu.classList?.contains(':popover-open'));

      if (fits) {
        menu.removeAttribute('popover');
        setMenuOpen(false);
      } else {
        menu.setAttribute('popover', 'auto');
        if (wasOpen && typeof menu.showPopover === 'function') {
          try {
            menu.showPopover();
          } catch {
            // Ignore if already open or polyfill pending
          }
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

  // Keep React aria-expanded synced with native popover toggle events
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
    if (!isWide && menu && typeof menu.hidePopover === 'function') {
      try {
        menu.hidePopover();
      } catch {
        // Ignore when already closed
      }
    }
  };

  const handleActionClick = () => {
    closeMobileMenu();
    if (primaryAction?.onClick) {
      primaryAction.onClick();
    } else if (onPrimaryAction) {
      onPrimaryAction();
    }
  };

  const handleLogoutClick = () => {
    closeMobileMenu();
    onLogout?.();
  };

  return (
    <header
      ref={headerRef}
      className={[
        'av-site-header sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md',
        isWide ? 'is-wide' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {showUtilityBar ? (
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
              <span className="text-slate-300">
                ABN {siteConfig.abn}
              </span>
              <a
                href={phoneHref}
                className="font-semibold text-amber-300 underline-offset-4 hover:text-amber-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
              >
                Trade Desk: {phoneDisplay}
              </a>
              {authUser ? (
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
                  {onLogout ? (
                    <button
                      type="button"
                      onClick={handleLogoutClick}
                      className="cursor-pointer font-semibold text-sky-200 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                    >
                      Sign out
                    </button>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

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

          <nav
            aria-label="Primary"
            className="flex items-center gap-2 sm:gap-3"
          >
            <button
              type="button"
              popoverTarget={menuId}
              popoverTargetAction="toggle"
              aria-controls={menuId}
              aria-expanded={menuOpen}
              className="av-menu-button inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-av-navy shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                {menuOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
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
                    className={({ isActive }) =>
                      [
                        'flex min-h-11 items-center justify-between rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue',
                        isActive
                          ? isWide
                            ? 'bg-sky-50 font-semibold text-av-navy underline decoration-av-blue decoration-2 underline-offset-8'
                            : 'border-l-4 border-av-blue bg-sky-50 font-semibold text-av-navy'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-av-navy',
                      ].join(' ')
                    }
                  >
                    <span>{item.label}</span>
                    {item.badge ? (
                      <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        {item.badge}
                      </span>
                    ) : null}
                  </NavLink>
                </li>
              ))}

              {!isWide && authUser && onLogout ? (
                <li className="av-mobile-only-item mt-2 border-t border-slate-200 pt-2">
                  <div className="px-3.5 py-1.5 text-xs text-slate-500">
                    Signed in as <strong className="text-av-navy">{authUser.name}</strong>
                  </div>
                  <Button
                    variant="outline"
                    size="md"
                    fullWidth
                    label="Sign out"
                    onClick={handleLogoutClick}
                  />
                </li>
              ) : null}

              {!isWide && primaryAction ? (
                <li className="av-mobile-only-item mt-2 border-t border-slate-200 pt-2 min-[400px]:hidden">
                  {primaryAction.to ? (
                    <Link
                      to={primaryAction.to}
                      onClick={closeMobileMenu}
                      className="flex min-h-11 w-full items-center justify-center rounded-lg bg-av-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-av-steel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
                    >
                      {primaryAction.label}
                    </Link>
                  ) : (
                    <Button
                      variant="primary"
                      size="md"
                      fullWidth
                      label={primaryAction.label}
                      onClick={handleActionClick}
                    />
                  )}
                </li>
              ) : null}
            </ul>

            {primaryAction ? (
              <div className="hidden min-[400px]:flex items-center">
                {primaryAction.to ? (
                  <Link
                    to={primaryAction.to}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-av-blue px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-av-steel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
                  >
                    {primaryAction.label}
                  </Link>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    label={primaryAction.label}
                    onClick={handleActionClick}
                  />
                )}
              </div>
            ) : null}
          </nav>
        </div>
      </div>
    </header>
  );
}
