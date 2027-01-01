import { useEffect, useMemo, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Button, Input, Modal } from './components/common';
import { MainLayout } from './components/layout';
import { getNavItems, siteConfig } from './config/siteConfig';
import { HomePage } from './pages/HomePage';
import { SectionPage } from './pages/SectionPage';
import { AuthPage } from './pages/AuthPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { RequireAuth } from './auth/RequireAuth';
import { useAuth } from './auth/useAuth';

const ROUTE_TITLES = {
  '/': 'AirVault | Advanced Air Parts Pty Ltd — Guildford NSW 2161',
  '/catalogue': 'Spare Parts Catalogue | AirVault — Advanced Air Parts Pty Ltd',
  '/trade-pricing': 'Trade Pricing | AirVault — Advanced Air Parts Pty Ltd',
  '/dispatch': 'Dispatch & Guildford Counter | AirVault — Advanced Air Parts Pty Ltd',
  '/contact': 'Trade Support | AirVault — Advanced Air Parts Pty Ltd',
  '/login': 'Trade Login | AirVault — Advanced Air Parts Pty Ltd',
  '/register': 'Create Trade Account | AirVault — Advanced Air Parts Pty Ltd',
  '/account': 'Trade Account | AirVault — Advanced Air Parts Pty Ltd',
  '/admin': 'Admin Workspace | AirVault — Advanced Air Parts Pty Ltd',
};

const CATALOGUE_CATEGORIES = [
  {
    key: 'filtration',
    label: 'Air Filtration Media',
    description:
      'G4 pleated panels, F5–F9 pocket bags, and commercial HEPA filtration media stocked at Guildford NSW 2161.',
    items: [
      'G4 Pleated Cardboard & Galvanised Frame Filters',
      'F5–F9 Synthetic Multi-Pocket Bag Filters',
      'Commercial Deep-Pleat HEPA Modules',
      'Washable Foam & Kitchen Grease Baffle Media',
    ],
  },
  {
    key: 'compressors',
    label: 'Compressors & Fan Motors',
    description:
      'Residential and commercial scroll, rotary, and hermetic compressors alongside EC and PSC condenser fan motors.',
    items: [
      'Fixed-Speed & Inverter Scroll Compressors',
      'Hermetic & Rotary Replacement Compressors',
      'EC High-Efficiency Condenser Fan Motors',
      'Universal Multi-Mount PSC Blower Motors',
    ],
  },
  {
    key: 'capacitors',
    label: 'Run Capacitors',
    description:
      '440VAC/450VAC motor run and dual-rated capacitors tested for Australian summer ambient temperatures.',
    items: [
      'Single-Value 440VAC Motor Run Capacitors (2uF–80uF)',
      'Dual-Rated Compressor & Fan Capacitors',
      'Quick-Connect Spade Terminal Packs',
      'Hard-Start Relay & Potential Relay Kits',
    ],
  },
  {
    key: 'brassware',
    label: 'Refrigeration Brassware',
    description:
      'Heavy-duty forged brass fittings, service valves, and isolation ball valves for field installations.',
    items: [
      'SAE Flare Nuts, Unions & Reducer Couplings',
      'Access Tees, Schrader Cores & Brass Caps',
      'Quarter-Turn Refrigeration Isolation Ball Valves',
      'Sight Glasses & Liquid Line Filter Driers',
    ],
  },
];

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [quotePart, setQuotePart] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');

  const navItems = useMemo(() => getNavItems(user), [user]);

  const handleLogout = () => {
    logout();
    if (location.pathname === '/account' || location.pathname === '/admin') {
      navigate('/login', { replace: true });
    }
  };

  useEffect(() => {
    document.title =
      ROUTE_TITLES[location.pathname] ??
      'AirVault | Advanced Air Parts Pty Ltd — Guildford NSW 2161';
  }, [location.pathname]);

  const openQuoteModal = () => {
    if (quoteSubmitted) {
      setQuotePart('');
    }
    setQuoteSubmitted(false);
    if (!quoteEmail && user?.email) {
      setQuoteEmail(user.email);
    }
    setQuoteModalOpen(true);
  };

  const handleQuoteSubmit = (event) => {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.querySelector(':invalid')?.focus();
      return;
    }
    setQuoteSubmitted(true);
  };

  return (
    <>
      <MainLayout
        headerProps={{
          navItems,
          authUser: user,
          onLogout: handleLogout,
          primaryAction: {
            label: 'Quick Quote',
            onClick: openQuoteModal,
          },
        }}
      >
        <Routes>
          <Route
            path="/"
            element={<HomePage onOpenQuoteModal={openQuoteModal} />}
          />
          <Route
            path="/catalogue"
            element={
              <SectionPage
                badge="Spare Parts"
                title="HVAC & Refrigeration Spare Parts"
                summary="Residential, commercial, and industrial spare parts stocked at Guildford NSW 2161 for licensed Australian tradespeople."
                highlights={[
                  'Air Filtration Media (Pleated, Bag & HEPA)',
                  'Scroll, Rotary & Hermetic Compressors',
                  'EC & PSC Condenser Fan Motors',
                  '440VAC Run Capacitors & Refrigeration Brassware',
                ]}
                categories={CATALOGUE_CATEGORIES}
                onOpenQuoteModal={openQuoteModal}
              />
            }
          />
          <Route
            path="/trade-pricing"
            element={
              <SectionPage
                badge="Trade Portal"
                title="Licensed Australian Trade Pricing"
                summary="Self-service trade account pricing and streamlined ordering for licensed refrigeration and air-conditioning contractors."
                highlights={[
                  'Tiered wholesale trade pricing (AUD ex/inc GST)',
                  'ARCtick licence verification onboarding',
                  'Instant PDF tax invoices with ABN details',
                  'Saved job-site BOM & repeat part lists',
                ]}
                onOpenQuoteModal={openQuoteModal}
              />
            }
          />
          <Route
            path="/dispatch"
            element={
              <SectionPage
                badge="Fulfilment"
                title="Guildford Counter & Automated Dispatch"
                summary={`Fulfilled directly from ${siteConfig.address.formatted} with automated ${siteConfig.dispatch.carriers} tracking.`}
                highlights={[
                  `Guildford Counter: ${siteConfig.address.formatted}`,
                  `Counter Hours: ${siteConfig.contact.counterHours}`,
                  siteConfig.dispatch.cutoffNote,
                  'Real-time StarTrack & AusPost consignment alerts',
                ]}
                onOpenQuoteModal={openQuoteModal}
              />
            }
          />
          <Route
            path="/contact"
            element={
              <SectionPage
                badge="Trade Support"
                title="Contact Guildford Trade Counter"
                summary="Speak directly with our HVAC parts specialists or reach our Guildford trade desk by phone or email."
                highlights={[
                  `Company: ${siteConfig.companyLegalName}`,
                  `ABN: ${siteConfig.abn}`,
                  `Phone: ${siteConfig.contact.phoneDisplay}`,
                  `Email: ${siteConfig.contact.email}`,
                ]}
                onOpenQuoteModal={openQuoteModal}
              />
            }
          />
          <Route path="/login" element={<AuthPage key="login" mode="login" />} />
          <Route path="/register" element={<AuthPage key="register" mode="register" />} />
          <Route element={<RequireAuth />}>
            <Route
              path="/account"
              element={<AccountPage onOpenQuoteModal={openQuoteModal} />}
            />
          </Route>
          <Route element={<RequireAuth admin />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
          <Route
            path="*"
            element={
              <SectionPage
                badge="404"
                title="Page Not Found"
                summary="The page you requested could not be found. Return home or choose a section from the navigation bar."
                onOpenQuoteModal={openQuoteModal}
              />
            }
          />
        </Routes>
      </MainLayout>

      <Modal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        title="Quick Trade Quote Request"
        subtitle={`${siteConfig.companyLegalName} · Guildford NSW 2161`}
        size="md"
        footer={
          quoteSubmitted ? (
            <Button
              variant="primary"
              label="Done"
              onClick={() => setQuoteModalOpen(false)}
            />
          ) : (
            <>
              <Button
                variant="outline"
                label="Cancel"
                onClick={() => setQuoteModalOpen(false)}
              />
              <Button
                type="submit"
                form="quick-quote-form"
                variant="primary"
                label="Submit Quote Request"
              />
            </>
          )
        }
      >
        {quoteSubmitted ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
            <p className="font-bold">Quote Request Recorded</p>
            <p className="mt-1">
              Part requested: <strong>{quotePart}</strong>. Our Guildford trade
              desk will reply to <strong>{quoteEmail}</strong>, or call{' '}
              <a
                href={siteConfig.contact.phoneHref}
                className="font-semibold underline"
              >
                {siteConfig.contact.phoneDisplay}
              </a>{' '}
              for immediate counter availability.
            </p>
          </div>
        ) : (
          <form
            id="quick-quote-form"
            noValidate
            onSubmit={handleQuoteSubmit}
            className="space-y-4"
          >
            <Input
              name="quotePart"
              label="Part Name, Model or SKU"
              placeholder="e.g. 40uF 440VAC Run Capacitor or Fan Motor"
              helperText="Include voltage, capacitance, or OEM reference if available."
              required
              data-autofocus
              value={quotePart}
              onChange={(e) => setQuotePart(e.target.value)}
            />
            <Input
              name="quoteEmail"
              type="email"
              label="Trade Email Address"
              placeholder="quotes@contractor.com.au"
              helperText="Where our Guildford counter sends trade pricing."
              required
              autoComplete="email"
              value={quoteEmail}
              onChange={(e) => setQuoteEmail(e.target.value)}
            />
          </form>
        )}
      </Modal>
    </>
  );
}
