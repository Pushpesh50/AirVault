import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Modal } from '../components/common';
import { useAuth } from '../auth/useAuth';
import { apiRequest } from '../services/api';

function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-AU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

async function fetchDashboardData(signal) {
  const [healthResult, usersResult] = await Promise.allSettled([
    apiRequest('/health', { signal }),
    apiRequest('/admin/users', { signal }),
  ]);

  const health =
    healthResult.status === 'fulfilled'
      ? healthResult.value
      : { status: 'unreachable', database: 'unknown' };

  const accounts =
    usersResult.status === 'fulfilled' ? usersResult.value.users || [] : null;
  const loadError =
    usersResult.status === 'rejected'
      ? usersResult.reason?.message || 'Unable to load registered accounts.'
      : '';

  return { health, accounts, loadError };
}

export function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [health, setHealth] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [notice, setNotice] = useState('');

  const [selectedAccount, setSelectedAccount] = useState(null);
  const [draftRole, setDraftRole] = useState('trade');
  const [draftActive, setDraftActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const applyDashboardResult = (result) => {
    setHealth(result.health);
    if (result.accounts !== null) {
      setAccounts(result.accounts);
    }
    setLoadError(result.loadError);
    setLoading(false);
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchDashboardData(controller.signal).then((result) => {
      if (!controller.signal.aborted) {
        applyDashboardResult(result);
      }
    });
    return () => controller.abort();
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    setLoadError('');
    const result = await fetchDashboardData();
    applyDashboardResult(result);
  };

  const filteredAccounts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return accounts.filter((account) => {
      if (roleFilter !== 'all' && account.role !== roleFilter) return false;
      if (!query) return true;
      return [account.name, account.email, account.companyName, account.abn]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [accounts, search, roleFilter]);

  const summary = useMemo(() => {
    const total = accounts.length;
    const trade = accounts.filter((item) => item.role === 'trade').length;
    const active = accounts.filter((item) => item.isActive).length;
    return { total, trade, active };
  }, [accounts]);

  const openManageModal = (account) => {
    setSelectedAccount(account);
    setDraftRole(account.role);
    setDraftActive(Boolean(account.isActive));
    setSaveError('');
  };

  const handleSaveAccount = async (event) => {
    event.preventDefault();
    if (!selectedAccount) return;

    setSaving(true);
    setSaveError('');
    try {
      const { user: updated } = await apiRequest(
        `/admin/users/${selectedAccount._id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ role: draftRole, isActive: draftActive }),
        },
      );
      setAccounts((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item)),
      );
      setSelectedAccount(null);
      setNotice(`Updated ${updated.email} (${updated.role}, ${updated.isActive ? 'active' : 'inactive'}).`);
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const isHealthy = health?.status === 'ok';
  const isSelf = selectedAccount?._id === user._id;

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
          <Button
            variant="outline"
            label="Refresh"
            onClick={handleRefresh}
          />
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

      {notice && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="cursor-pointer text-xs font-semibold text-emerald-800 underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      <section
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Workspace summary"
      >
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-500">
            System Health
          </h2>
          <p className="mt-2 flex items-center gap-2 font-bold text-av-navy">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${
                !health
                  ? 'bg-slate-400'
                  : isHealthy
                    ? 'bg-emerald-500'
                    : 'bg-amber-500'
              }`}
            />
            <span>
              {health
                ? `${isHealthy ? 'Online' : health.status} · DB: ${health.database}`
                : 'Checking API…'}
            </span>
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-500">
            Total Accounts
          </h2>
          <p className="mt-2 text-2xl font-extrabold text-av-navy">
            {loading ? '…' : summary.total}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-500">
            Trade Accounts
          </h2>
          <p className="mt-2 text-2xl font-extrabold text-av-navy">
            {loading ? '…' : summary.trade}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-500">
            Active Accounts
          </h2>
          <p className="mt-2 text-2xl font-extrabold text-av-navy">
            {loading ? '…' : summary.active}
          </p>
        </article>
      </section>

      <section
        className="mt-6 rounded-xl border border-slate-200 bg-white p-6"
        aria-labelledby="heading-registered-accounts"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-end">
          <div>
            <h2
              id="heading-registered-accounts"
              className="text-lg font-bold text-av-navy"
            >
              Registered Accounts
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Review contractor registrations, roles, and account status.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              name="accountSearch"
              type="search"
              label="Search accounts"
              hideLabel
              placeholder="Search name, email, company, ABN"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="sm:w-72"
            />
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
              {['all', 'trade', 'admin'].map((roleOption) => (
                <button
                  key={roleOption}
                  type="button"
                  onClick={() => setRoleFilter(roleOption)}
                  className={`min-h-9 cursor-pointer rounded-md px-3 text-xs font-semibold capitalize transition-colors ${
                    roleFilter === roleOption
                      ? 'bg-av-navy text-white'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {roleOption}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <p className="mt-5 text-sm text-slate-600">Loading accounts…</p>
        ) : loadError ? (
          <p
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800"
          >
            {loadError}
          </p>
        ) : filteredAccounts.length === 0 ? (
          <p className="mt-5 text-sm text-slate-600">
            No matching accounts found.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-180 border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold tracking-wide text-slate-500 uppercase">
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Company</th>
                  <th className="py-2.5 pr-4">ABN</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Joined</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAccounts.map((account) => (
                  <tr key={account._id} className="text-slate-700">
                    <td className="py-3 pr-4 font-semibold text-av-navy">
                      {account.name}
                    </td>
                    <td className="py-3 pr-4">{account.email}</td>
                    <td className="py-3 pr-4">
                      {account.companyName || '—'}
                    </td>
                    <td className="py-3 pr-4">{account.abn || '—'}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          account.role === 'admin'
                            ? 'bg-sky-100 text-av-navy'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {account.role}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          account.isActive
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-red-100 text-red-900'
                        }`}
                      >
                        {account.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500">
                      {formatDate(account.createdAt)}
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        label="Manage"
                        onClick={() => openManageModal(account)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        isOpen={Boolean(selectedAccount)}
        onClose={() => setSelectedAccount(null)}
        title={selectedAccount ? `Manage ${selectedAccount.name}` : 'Manage Account'}
        subtitle={selectedAccount?.email}
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              label="Cancel"
              onClick={() => setSelectedAccount(null)}
            />
            <Button
              type="submit"
              form="manage-account-form"
              variant="primary"
              loading={saving}
              disabled={isSelf}
              label={saving ? 'Saving…' : 'Save changes'}
            />
          </>
        }
      >
        {selectedAccount && (
          <form
            id="manage-account-form"
            onSubmit={handleSaveAccount}
            className="space-y-5"
          >
            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  Company
                </dt>
                <dd className="mt-0.5 font-medium text-av-navy">
                  {selectedAccount.companyName || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  ABN
                </dt>
                <dd className="mt-0.5 font-medium text-av-navy">
                  {selectedAccount.abn || 'Not provided'}
                </dd>
              </div>
            </dl>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="admin-role-select"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Account Role
                </label>
                <select
                  id="admin-role-select"
                  disabled={isSelf}
                  value={draftRole}
                  onChange={(e) => setDraftRole(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-av-blue disabled:cursor-not-allowed disabled:bg-slate-100"
                >
                  <option value="trade">Trade</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Account Active
                  </p>
                  <p className="text-xs text-slate-600">
                    Inactive users cannot sign in or refresh sessions.
                  </p>
                </div>
                <input
                  type="checkbox"
                  aria-label="Account active"
                  disabled={isSelf}
                  checked={draftActive}
                  onChange={(e) => setDraftActive(e.target.checked)}
                  className="h-5 w-5 cursor-pointer accent-av-blue disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {isSelf && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
                You cannot change your own role or deactivate your current admin
                session.
              </p>
            )}

            {saveError && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800"
              >
                {saveError}
              </p>
            )}
          </form>
        )}
      </Modal>
    </div>
  );
}
