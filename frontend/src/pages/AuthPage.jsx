import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button, Input } from '../components/common';
import { useAuth } from '../auth/useAuth';
import { siteConfig } from '../config/siteConfig';

function getAuthRedirectTarget(signedInUser, location) {
  const requestedPath = location.state?.from?.pathname;
  const defaultTarget = signedInUser.role === 'admin' ? '/admin' : '/account';
  if (
    !requestedPath ||
    requestedPath === '/login' ||
    requestedPath === '/register'
  ) {
    return defaultTarget;
  }
  if (signedInUser.role === 'admin' && requestedPath === '/account') {
    return '/admin';
  }
  if (requestedPath === '/admin' && signedInUser.role !== 'admin') {
    return '/account';
  }
  return requestedPath;
}

export function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center text-slate-600">
        Checking your AirVault session…
      </div>
    );
  }

  if (user) {
    return <Navigate to={getAuthRedirectTarget(user, location)} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.querySelector(':invalid')?.focus();
      return;
    }

    setError('');
    setSubmitting(true);
    const data = new FormData(form);
    const details = Object.fromEntries(data.entries());

    try {
      const signedInUser = isRegister
        ? await register(details)
        : await login(details);
      navigate(getAuthRedirectTarget(signedInUser, location), {
        replace: true,
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6 lg:py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-sm font-bold tracking-wide text-av-blue uppercase">
          AirVault Trade Portal
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-av-navy">
          {isRegister ? 'Create a trade account' : 'Sign in to your account'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {isRegister
            ? 'Register your HVAC or refrigeration business for trade portal access. Trade pricing status is verified by our Guildford team.'
            : 'Access your AirVault user panel, trade account profile, and Guildford dispatch details.'}
        </p>

        <form noValidate className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {isRegister ? (
            <Input
              name="name"
              label="Full name"
              placeholder="e.g. Jordan Taylor"
              autoComplete="name"
              enterKeyHint="next"
              required
              minLength={2}
              maxLength={100}
            />
          ) : null}

          <Input
            name="email"
            type="email"
            label="Email address"
            placeholder="you@contractor.com.au"
            autoComplete="username"
            enterKeyHint="next"
            required
          />

          <Input
            name="password"
            type="password"
            label="Password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            enterKeyHint={isRegister ? 'next' : 'done'}
            helperText={
              isRegister
                ? 'Minimum 8 characters. Password managers and pasting are supported.'
                : undefined
            }
            required
            minLength={8}
            maxLength={128}
            showPasswordToggle
          />

          {isRegister ? (
            <>
              <Input
                name="companyName"
                label="Business / company name"
                placeholder="e.g. Western Sydney Cooling Pty Ltd"
                autoComplete="organization"
                enterKeyHint="next"
                maxLength={160}
              />
              <Input
                name="abn"
                label="Australian Business Number (ABN)"
                placeholder="48 612 345 789"
                helperText="Optional 11-digit ABN for trade account verification."
                inputMode="numeric"
                pattern="(?:\s*\d\s*){11}"
                maxLength={14}
                enterKeyHint="done"
              />
            </>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800"
            >
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            label={
              submitting
                ? 'Please wait…'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'
            }
            loading={submitting}
            fullWidth
          />
        </form>

        <div className="mt-6 space-y-2 border-t border-slate-100 pt-5 text-sm text-slate-600">
          <p>
            {isRegister ? 'Already registered? ' : 'New to AirVault? '}
            <Link
              className="font-semibold text-av-blue underline-offset-4 hover:underline"
              to={isRegister ? '/login' : '/register'}
            >
              {isRegister ? 'Sign in' : 'Create a trade account'}
            </Link>
          </p>
          <p className="text-xs text-slate-500">
            Need help with trade verification or password reset? Call Guildford
            Trade Desk on{' '}
            <a
              href={siteConfig.contact.phoneHref}
              className="font-semibold text-av-navy underline-offset-2 hover:underline"
            >
              {siteConfig.contact.phoneDisplay}
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
