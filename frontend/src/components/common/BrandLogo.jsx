import { siteConfig } from '../../config/siteConfig';

/**
 * AirVault / Advanced Air Parts geometric brand mark and lockup.
 * Decorative icon SVG is hidden from assistive technology because visible brand text follows.
 */
export function BrandLogo({
  brandName = siteConfig.brandName,
  subtitle = siteConfig.brandSubtitle,
  variant = 'light',
  compact = false,
}) {
  const isDarkSurface = variant === 'dark';

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
          isDarkSurface
            ? 'border-sky-400/30 bg-sky-500/15 text-sky-300'
            : 'border-av-navy/15 bg-av-navy text-sky-400'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
          <path
            d="M7 24L16 6L25 24H20.6L16 14.5L11.4 24H7Z"
            fill="currentColor"
          />
          <path
            d="M10.5 20.2H21.5"
            stroke="#F59E0B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-tight text-left">
        <span
          className={`text-lg font-bold tracking-tight ${
            isDarkSurface ? 'text-white' : 'text-av-navy'
          }`}
        >
          {brandName}
        </span>
        {subtitle && !compact ? (
          <span
            className={`hidden text-[11px] font-medium tracking-wide uppercase sm:block ${
              isDarkSurface ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
