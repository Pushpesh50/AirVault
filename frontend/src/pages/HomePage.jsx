import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, Modal } from '../components/common';
import { siteConfig } from '../config/siteConfig';

const HVAC_CATEGORIES = [
  {
    name: 'Air Filtration Media',
    spec: 'G4 Pleated, F5–F9 Bag & HEPA Panels',
    to: '/catalogue?category=filtration',
  },
  {
    name: 'Compressors & Fan Motors',
    spec: 'Scroll, Rotary & EC Condenser Motors',
    to: '/catalogue?category=compressors',
  },
  {
    name: 'Run Capacitors',
    spec: '440VAC Motor Run & Dual-Rated Caps',
    to: '/catalogue?category=capacitors',
  },
  {
    name: 'Refrigeration Brassware',
    spec: 'Flare Nuts, Tees, Ball & Service Valves',
    to: '/catalogue?category=brassware',
  },
];

const TRADE_PILLARS = [
  {
    title: 'Self-Service Trade Pricing',
    description:
      'Transparent wholesale trade tiers and instant tax invoices for licensed HVAC and refrigeration contractors.',
  },
  {
    title: 'Guildford Trade Counter',
    description: `Fast counter pickup at ${siteConfig.address.formatted} (${siteConfig.contact.counterHours}).`,
  },
  {
    title: 'Australia Post & StarTrack',
    description: siteConfig.dispatch.cutoffNote,
  },
];

export function HomePage({ onOpenQuoteModal }) {
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);

  const [inquiryForm, setInquiryForm] = useState({
    company: '',
    email: '',
    abn: '',
    phone: '',
    partsNotes: '',
  });
  const [submittedInquiry, setSubmittedInquiry] = useState(null);

  const handleFieldChange = (field) => (event) => {
    setInquiryForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      firstInvalid?.focus();
      return;
    }
    setSubmittedInquiry({ ...inquiryForm });
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="border-b border-slate-200 bg-linear-to-br from-av-navy via-av-steel to-av-navy-deep text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-200">
                <span>{siteConfig.companyLegalName}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {siteConfig.address.suburb} {siteConfig.address.state}{' '}
                  {siteConfig.address.postcode}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                HVAC & Refrigeration Spare Parts for Licensed Australian Trades
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                Order residential, commercial, and industrial spare parts online
                with trade pricing, Guildford counter pickup, and automated{' '}
                {siteConfig.dispatch.carriers} dispatch across Australia.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  variant="accent"
                  size="lg"
                  label="Request Trade Quote"
                  onClick={onOpenQuoteModal}
                />
                <Link
                  to="/catalogue"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-400/50 bg-white/10 px-6 py-3 text-base font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  Browse Spare Parts
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-700/80 bg-slate-900/60 p-5 shadow-2xl backdrop-blur-xs sm:p-6">
                <h2 className="text-sm font-bold tracking-wider text-sky-300 uppercase">
                  Core Stock Categories
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {HVAC_CATEGORIES.map((category) => (
                    <li key={category.name}>
                      <Link
                        to={category.to}
                        className="flex h-full flex-col justify-between rounded-xl border border-slate-700 bg-av-navy/70 p-3.5 transition-colors hover:border-sky-400/60 hover:bg-av-steel/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                      >
                        <span className="text-sm font-bold text-white">
                          {category.name}
                        </span>
                        <span className="mt-1 text-xs leading-snug text-slate-300">
                          {category.spec}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center justify-between border-t border-slate-700/70 pt-3 text-xs text-slate-300">
                  <span>ABN {siteConfig.abn}</span>
                  <button
                    type="button"
                    onClick={() => setDispatchModalOpen(true)}
                    className="cursor-pointer font-semibold text-sky-300 underline-offset-4 hover:text-sky-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                  >
                    Dispatch Cutoffs
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Value Pillars */}
        <section aria-labelledby="heading-trade-pillars">
          <h2 id="heading-trade-pillars" className="visually-hidden">
            Trade Supply Advantages
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {TRADE_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <h3 className="text-base font-bold text-av-navy">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Trade Parts & Account Inquiry */}
        <section
          aria-labelledby="heading-trade-inquiry"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
            <div>
              <h2
                id="heading-trade-inquiry"
                className="text-xl font-bold text-av-navy sm:text-2xl"
              >
                Trade Parts & Account Inquiry
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Submit part numbers, compressor models, or trade account
                enquiries to our Guildford NSW 2161 team.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              label="Australia Post & StarTrack Cutoffs"
              onClick={() => setDispatchModalOpen(true)}
            />
          </div>

          <form
            noValidate
            onSubmit={handleFormSubmit}
            className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2"
          >
            <Input
              name="company"
              label="Trade Business / Contractor Name"
              placeholder="e.g. Western Sydney Cooling Pty Ltd"
              helperText="Registered entity or licensed contractor name."
              required
              autoComplete="organization"
              value={inquiryForm.company}
              onChange={handleFieldChange('company')}
            />

            <Input
              name="email"
              type="email"
              label="Trade Email Address"
              placeholder="orders@contractor.com.au"
              helperText="We send trade pricing and tax invoices to this address."
              required
              autoComplete="email"
              value={inquiryForm.email}
              onChange={handleFieldChange('email')}
            />

            <Input
              name="abn"
              label="Australian Business Number (ABN)"
              placeholder="11 digits (e.g. 48612345789)"
              helperText="Enter 11 digits with no spaces."
              required
              inputMode="numeric"
              pattern="\d{11}"
              maxLength={11}
              value={inquiryForm.abn}
              onChange={handleFieldChange('abn')}
            />

            <Input
              name="phone"
              type="tel"
              label="Contact Phone Number"
              placeholder="0412 345 678"
              helperText="For urgent stock confirmations from our Guildford counter."
              autoComplete="tel"
              inputMode="tel"
              value={inquiryForm.phone}
              onChange={handleFieldChange('phone')}
            />

            <div className="md:col-span-2">
              <Input
                name="partsNotes"
                multiline
                rows={3}
                label="Parts List or Equipment Details"
                placeholder="e.g. 2x 35uF 440VAC run capacitors, 1x scroll compressor..."
                helperText="Include SKUs, electrical ratings, or delivery instructions."
                required
                value={inquiryForm.partsNotes}
                onChange={handleFieldChange('partsNotes')}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 md:col-span-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                label="Send Trade Inquiry"
              />
              <Button
                type="reset"
                variant="outline"
                size="md"
                label="Clear"
                onClick={() => {
                  setInquiryForm({
                    company: '',
                    email: '',
                    abn: '',
                    phone: '',
                    partsNotes: '',
                  });
                  setSubmittedInquiry(null);
                }}
              />
            </div>
          </form>

          {submittedInquiry ? (
            <div
              role="status"
              className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
            >
              <p className="font-bold">Trade inquiry prepared</p>
              <p className="mt-1 text-emerald-900">
                Thank you, <strong>{submittedInquiry.company}</strong> (ABN{' '}
                {submittedInquiry.abn}). Our Guildford trade desk will respond
                to <strong>{submittedInquiry.email}</strong>. For urgent counter
                stock checks, call{' '}
                <a
                  href={siteConfig.contact.phoneHref}
                  className="font-semibold underline"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
                .
              </p>
            </div>
          ) : null}
        </section>
      </div>

      {/* Dispatch Modal */}
      <Modal
        isOpen={dispatchModalOpen}
        onClose={() => setDispatchModalOpen(false)}
        title="Automated Dispatch & Counter Cutoffs"
        subtitle={`${siteConfig.address.formatted} Fulfilment Centre`}
        size="md"
        footer={
          <Button
            variant="primary"
            label="Close"
            onClick={() => setDispatchModalOpen(false)}
          />
        }
      >
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <p>
            AirVault dispatches directly from our Guildford warehouse via{' '}
            <strong className="text-av-navy">
              Australia Post eParcel & StarTrack Express
            </strong>
            .
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>StarTrack Express Air Freight & Road:</strong> Cutoff 3:30 pm
              AEST Mon–Fri for compressors, fan motors, and commercial units.
            </li>
            <li>
              <strong>Australia Post Express Satchels:</strong> Cutoff 4:00 pm AEST
              for run capacitors, brassware, and filtration media packs.
            </li>
            <li>
              <strong>Guildford Counter Pickup:</strong> Ready within 30 minutes
              at {siteConfig.address.formatted}.
            </li>
          </ul>
        </div>
      </Modal>
    </div>
  );
}
