import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import { BrandLogo } from '../common/BrandLogo';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Brand footer for AirVault / Advanced Air Parts Pty Ltd.
 * Displays Guildford NSW 2161 warehouse location, ABN registration details,
 * trade desk contact information, dispatch partners, and configurable link columns.
 */
export function Footer({
  brandName = siteConfig.brandName,
  companyLegalName = siteConfig.companyLegalName,
  abn = siteConfig.abn,
  address = siteConfig.address,
  contact = siteConfig.contact,
  dispatch = siteConfig.dispatch,
  linkGroups = siteConfig.footerLinkGroups,
  className = '',
}) {

  return (
    <footer
      className={[
        'mt-auto border-t border-slate-800 bg-av-navy-deep text-slate-300',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 sm:pb-12 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand & Guildford ABN Details */}
          <div className="space-y-5 lg:col-span-5">
            <Link
              to="/"
              className="inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            >
              <BrandLogo
                brandName={brandName}
                subtitle={companyLegalName}
                variant="dark"
              />
            </Link>

            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Omnichannel HVAC & refrigeration spare parts distribution for
              licensed Australian tradespeople — residential, commercial, and
              industrial parts with self-service trade pricing and automated{' '}
              <span className="font-semibold text-white">
                {dispatch.carriers}
              </span>{' '}
              dispatch.
            </p>

            <div className="rounded-xl border border-slate-700/80 bg-av-navy/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/70 pb-3">
                <span className="text-sm font-bold text-white">
                  {companyLegalName}
                </span>
                <span className="inline-flex items-center rounded-md border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold tracking-wide text-amber-200">
                  ABN {abn}
                </span>
              </div>

              <dl className="mt-3 space-y-2 text-xs leading-relaxed sm:text-sm">
                <div className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="min-w-28 font-semibold text-sky-300">
                    Guildford Hub:
                  </dt>
                  <dd className="text-slate-200">{address.formatted}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="min-w-28 font-semibold text-sky-300">
                    Trade Counter:
                  </dt>
                  <dd className="text-slate-200">{contact.counterHours}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="min-w-28 font-semibold text-sky-300">
                    Phone / Email:
                  </dt>
                  <dd className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-200">
                    <a
                      href={contact.phoneHref}
                      className="font-semibold text-white underline-offset-4 hover:text-sky-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                    >
                      {contact.phoneDisplay}
                    </a>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <a
                      href={`mailto:${contact.email}`}
                      className="underline-offset-4 hover:text-sky-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                    >
                      {contact.email}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Configurable Footer Navigation Groups */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3">
            {linkGroups.map((group) => (
              <div key={group.title}>
                <h2 className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                  {group.title}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="inline-flex min-h-8 items-center text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h2 className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                Dispatch & Coverage
              </h2>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="rounded-lg border border-slate-700/80 bg-slate-900/50 p-3">
                  <p className="font-semibold text-white">
                    {dispatch.carriers}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {dispatch.cutoffNote}
                  </p>
                </div>
                <p className="text-xs leading-relaxed text-slate-400">
                  {siteConfig.tradeEligibility}.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {CURRENT_YEAR} {companyLegalName} · ABN {abn} · {address.suburb},{' '}
            {address.state} {address.postcode}, {address.country}
          </p>
          <p>AirVault Digital Trade Platform · All prices in AUD (ex/inc GST)</p>
        </div>
      </div>
    </footer>
  );
}
