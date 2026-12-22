import { siteConfig } from '../../config/siteConfig';

/**
 * Sticky floating Trade Desk call button.
 * Renders a semantic <a href="tel:..."> control so mobile devices dial directly
 * and desktop browsers hand off cleanly to the configured calling app.
 */
export function StickyCallButton({
  label = siteConfig.contact.stickyButtonLabel,
  phoneDisplay = siteConfig.contact.phoneDisplay,
  phoneHref = siteConfig.contact.phoneHref,
  sublabel = 'Guildford Counter',
  position = 'bottom-right',
  className = '',
}) {
  const positionClasses =
    position === 'bottom-left'
      ? 'left-4 sm:left-6'
      : 'right-4 sm:right-6';

  return (
    <div
      className={[
        'pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 sm:bottom-6',
        positionClasses,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <a
        href={phoneHref}
        className="pointer-events-auto group inline-flex min-h-12 items-center gap-3 rounded-full border border-sky-400/35 bg-av-navy px-4 py-2.5 text-white shadow-xl shadow-slate-900/25 transition-all duration-150 hover:-translate-y-0.5 hover:bg-av-steel hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-av-blue active:translate-y-0"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500 text-av-navy transition-transform duration-150 group-hover:scale-105 motion-reduce:transition-none"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </span>

        <span className="flex flex-col text-left leading-tight">
          <span className="text-sm font-bold tracking-tight">{label}</span>
          <span className="hidden text-xs font-medium text-sky-200 sm:inline">
            {phoneDisplay} · {sublabel}
          </span>
        </span>
      </a>
    </div>
  );
}
