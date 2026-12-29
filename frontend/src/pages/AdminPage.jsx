import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common';
import { useAuth } from '../auth/useAuth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [health, setHealth] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/health`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (!controller.signal.aborted) setHealth(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHealth({ status: 'unreachable', database: 'unknown' });
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold tracking-wide text-av-blue uppercase">
            Web Admin
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-av-navy">
            Admin workspace
          </h1>
          <p className="mt-2 text-slate-600">
            Signed in as {user.name} ({user.email}).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/account"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-av-navy hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
          >
            User Panel
          </Link>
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

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-500">
          API Health Status
        </h2>
        <p className="mt-2 font-bold text-av-navy">
          {health
            ? `${health.status} · Database: ${health.database}`
            : 'Checking API health…'}
        </p>
      </section>

      <section
        className="mt-6 grid gap-4 md:grid-cols-3"
        aria-label="Admin workspace sections"
      >
        {[
          'Trade account reviews',
          'Catalogue management',
          'Orders & dispatch',
        ].map((title) => (
          <article
            key={title}
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="font-bold text-av-navy">{title}</h2>
            <p className="mt-2 text-sm text-slate-600">
              Admin tools for this area will be added in a later project phase.
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
