import { Link } from 'react-router-dom';
import { Button } from '../components/common';
import { siteConfig } from '../config/siteConfig';

/**
 * Standard content page layout for AirVault sections.
 */
export function SectionPage({
  title,
  badge,
  summary,
  highlights = [],
  onOpenQuoteModal,
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-bold tracking-wide text-av-blue uppercase">
          {badge}
        </span>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-av-navy sm:text-4xl">
          {title}
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          {summary}
        </p>

        {highlights.length > 0 ? (
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800"
              >
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-av-navy hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
          >
            Back to Home
          </Link>
          <Button
            variant="primary"
            label="Request Trade Quote"
            onClick={onOpenQuoteModal}
          />
          <a
            href={siteConfig.contact.phoneHref}
            className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-av-blue underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
          >
            Call {siteConfig.contact.phoneDisplay}
          </a>
        </div>
      </div>
    </div>
  );
}
