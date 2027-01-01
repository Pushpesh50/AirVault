import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../components/common';
import { siteConfig } from '../config/siteConfig';

export function SectionPage({
  title,
  badge,
  summary,
  highlights = [],
  categories = null,
  onOpenQuoteModal,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategoryKey = searchParams.get('category') || 'all';

  const activeCategory =
    categories?.find((category) => category.key === activeCategoryKey) || null;

  const visibleItems = activeCategory
    ? activeCategory.items
    : highlights;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-bold tracking-wide text-av-blue uppercase">
          {badge}
        </span>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-av-navy sm:text-4xl">
          {activeCategory ? activeCategory.label : title}
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          {activeCategory ? activeCategory.description : summary}
        </p>

        {categories && categories.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={`min-h-10 cursor-pointer rounded-lg border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                !activeCategory
                  ? 'border-av-navy bg-av-navy text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              All Categories
            </button>
            {categories.map((category) => (
              <button
                key={category.key}
                type="button"
                onClick={() => setSearchParams({ category: category.key })}
                className={`min-h-10 cursor-pointer rounded-lg border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  activeCategoryKey === category.key
                    ? 'border-av-navy bg-av-navy text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        )}

        {visibleItems.length > 0 && (
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleItems.map((item) => (
              <li
                key={item}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800"
              >
                {item}
              </li>
            ))}
          </ul>
        )}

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
