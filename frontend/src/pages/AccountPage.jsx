import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common';
import { useAuth } from '../auth/useAuth';

export function AccountPage({ onOpenQuoteModal }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold tracking-wide text-av-blue uppercase">
            User panel
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-av-navy">
            Welcome, {user.name}
          </h1>
          <p className="mt-2 text-slate-600">Your AirVault trade account workspace.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {user.role === 'admin' ? (
            <Link
              to="/admin"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-av-navy px-4 py-2 text-sm font-semibold text-white hover:bg-av-steel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
            >
              Open Web Admin
            </Link>
          ) : null}
          <Button
            variant="outline"
            label="Sign out"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
          />
        </div>
      </div>

      <section
        className="mt-8 grid gap-4 md:grid-cols-3"
        aria-label="Account details"
      >
        {[
          ['Email', user.email],
          ['Company', user.companyName || 'Not added'],
          ['ABN', user.abn || 'Not added'],
          ['Role', user.role === 'admin' ? 'Administrator' : 'Trade account'],
          ['Account status', user.isActive ? 'Active' : 'Inactive'],
        ].map(([label, value]) => (
          <article
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <h2 className="text-sm font-semibold text-slate-500">{label}</h2>
            <p className="mt-2 font-bold text-av-navy">{value}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-av-navy">Getting started</h2>
        <p className="mt-2 text-sm text-slate-600">
          Your account is ready. Spare parts catalogue, trade pricing, and order
          history will appear here as those phases are added.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Link
            className="font-semibold text-av-blue underline-offset-4 hover:underline"
            to="/catalogue"
          >
            Browse spare parts
          </Link>
          {onOpenQuoteModal ? (
            <Button
              variant="primary"
              size="sm"
              label="Request Trade Quote"
              onClick={onOpenQuoteModal}
            />
          ) : null}
        </div>
      </section>
    </div>
  );
}
