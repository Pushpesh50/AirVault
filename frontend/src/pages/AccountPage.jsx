import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Modal } from '../components/common';
import { useAuth } from '../auth/useAuth';

export function AccountPage({ onOpenQuoteModal }) {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user.name);
  const [companyName, setCompanyName] = useState(user.companyName || '');
  const [abn, setAbn] = useState(user.abn || '');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  const openEditModal = () => {
    setName(user.name);
    setCompanyName(user.companyName || '');
    setAbn(user.abn || '');
    setSaveError('');
    setEditOpen(true);
  };

  async function handleSaveProfile(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.querySelector(':invalid')?.focus();
      return;
    }

    setSaving(true);
    setSaveError('');
    try {
      await updateProfile({ name, companyName, abn });
      setEditOpen(false);
      setSaveNotice('Trade account details updated.');
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  }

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
          <p className="mt-2 text-slate-600">
            Your AirVault trade account workspace.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-av-navy px-4 py-2 text-sm font-semibold text-white hover:bg-av-steel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-av-blue"
            >
              Open Web Admin
            </Link>
          )}
          <Button
            variant="outline"
            label="Edit profile"
            onClick={openEditModal}
          />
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

      {saveNotice && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
        >
          <span>{saveNotice}</span>
          <button
            type="button"
            onClick={() => setSaveNotice('')}
            className="cursor-pointer text-xs font-semibold text-emerald-800 underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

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
          Keep your business and ABN details up to date for trade pricing
          verification, or browse available HVAC spare parts categories.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Link
            className="font-semibold text-av-blue underline-offset-4 hover:underline"
            to="/catalogue"
          >
            Browse spare parts
          </Link>
          {onOpenQuoteModal && (
            <Button
              variant="primary"
              size="sm"
              label="Request Trade Quote"
              onClick={onOpenQuoteModal}
            />
          )}
        </div>
      </section>

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Trade Profile"
        subtitle={user.email}
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              label="Cancel"
              onClick={() => setEditOpen(false)}
            />
            <Button
              type="submit"
              form="edit-profile-form"
              variant="primary"
              loading={saving}
              label={saving ? 'Saving…' : 'Save changes'}
            />
          </>
        }
      >
        <form
          id="edit-profile-form"
          noValidate
          onSubmit={handleSaveProfile}
          className="space-y-4"
        >
          <Input
            name="name"
            label="Full name"
            required
            minLength={2}
            maxLength={100}
            data-autofocus
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            name="companyName"
            label="Business / company name"
            placeholder="e.g. Western Sydney Cooling Pty Ltd"
            maxLength={160}
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
          <Input
            name="abn"
            label="Australian Business Number (ABN)"
            placeholder="11 digits (e.g. 48612345789)"
            helperText="Optional 11-digit ABN for trade verification."
            inputMode="numeric"
            pattern="(?:\s*\d\s*){11}"
            maxLength={14}
            value={abn}
            onChange={(e) => setAbn(e.target.value)}
          />
          {saveError && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800"
            >
              {saveError}
            </p>
          )}
        </form>
      </Modal>
    </div>
  );
}
