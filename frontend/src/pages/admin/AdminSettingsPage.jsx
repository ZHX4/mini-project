import { useEffect, useState } from 'react';
import AdminShell from '../../components/common/AdminShell';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { fetchSettings, updateSettings } from '../../services/adminService';

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    questions_per_quiz: '15',
    timer_enabled: '1',
    timer_minutes: '20',
    platform_title: 'Online Quiz Platform',
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetchSettings();
        setForm((prev) => ({ ...prev, ...(response.data || {}) }));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load settings');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const onSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await updateSettings(form);
      setForm(response.data || form);
      setSuccess('Settings updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title="Platform Settings">
      {loading && <LoadingState text="Loading settings..." />}
      {!loading && (
        <section className="panel p-5">
          <h2 className="font-display text-2xl text-ink-900">Quiz Configuration</h2>

          {error && <div className="mt-3"><ErrorState message={error} /></div>}
          {success && <p className="mt-3 rounded-lg bg-mint-100 px-3 py-2 text-sm font-semibold text-mint-600">{success}</p>}

          <form className="mt-5 grid gap-4 md:grid-cols-2" onSubmit={onSave}>
            <label className="text-sm font-semibold text-ink-700">
              Questions Per Quiz
              <input
                type="number"
                min="1"
                max="100"
                value={form.questions_per_quiz || ''}
                onChange={(event) => setForm((prev) => ({ ...prev, questions_per_quiz: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slateBlue-100 px-3 py-2"
              />
            </label>

            <label className="text-sm font-semibold text-ink-700">
              Timer Enabled (1 or 0)
              <input
                type="number"
                min="0"
                max="1"
                value={form.timer_enabled || ''}
                onChange={(event) => setForm((prev) => ({ ...prev, timer_enabled: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slateBlue-100 px-3 py-2"
              />
            </label>

            <label className="text-sm font-semibold text-ink-700">
              Timer Minutes
              <input
                type="number"
                min="1"
                max="180"
                value={form.timer_minutes || ''}
                onChange={(event) => setForm((prev) => ({ ...prev, timer_minutes: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slateBlue-100 px-3 py-2"
              />
            </label>

            <label className="text-sm font-semibold text-ink-700">
              Platform Title
              <input
                type="text"
                value={form.platform_title || ''}
                onChange={(event) => setForm((prev) => ({ ...prev, platform_title: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slateBlue-100 px-3 py-2"
              />
            </label>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-slateBlue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slateBlue-700 disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </section>
      )}
    </AdminShell>
  );
}
