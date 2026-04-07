import { useEffect, useState } from 'react';
import AdminShell from '../../components/common/AdminShell';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import { fetchAttempts } from '../../services/adminService';
import { formatDateTime } from '../../utils/format';

export default function AdminAttemptsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetchAttempts(200);
        setAttempts(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load attempts');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <AdminShell title="Attempts & Results">
      {loading && <LoadingState text="Loading attempts..." />}
      {!loading && error && <ErrorState message={error} />}

      {!loading && !error && attempts.length === 0 && (
        <EmptyState title="No attempts yet" description="User attempts will appear here once quizzes are submitted." />
      )}

      {!loading && !error && attempts.length > 0 && (
        <section className="panel p-5">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slateBlue-100 text-ink-700">
                  <th className="px-2 py-2">Attempt ID</th>
                  <th className="px-2 py-2">Username</th>
                  <th className="px-2 py-2">Score %</th>
                  <th className="px-2 py-2">Points</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Started</th>
                  <th className="px-2 py-2">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt) => (
                  <tr key={attempt.id} className="border-b border-slateBlue-50">
                    <td className="px-2 py-2 font-semibold text-ink-900">#{attempt.id}</td>
                    <td className="px-2 py-2 text-ink-700">{attempt.username}</td>
                    <td className="px-2 py-2 text-ink-700">{attempt.score_percent ?? '-'}%</td>
                    <td className="px-2 py-2 text-ink-700">
                      {attempt.score_points ?? '-'} / {attempt.max_points ?? '-'}
                    </td>
                    <td className="px-2 py-2">
                      <span
                        className={`rounded-md px-2 py-1 text-xs font-semibold ${
                          attempt.status === 'submitted'
                            ? 'bg-mint-100 text-mint-600'
                            : attempt.status === 'timed_out'
                              ? 'bg-amberSoft-100 text-amberSoft-700'
                              : 'bg-slateBlue-100 text-slateBlue-700'
                        }`}
                      >
                        {attempt.status}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-ink-700">{formatDateTime(attempt.started_at)}</td>
                    <td className="px-2 py-2 text-ink-700">{formatDateTime(attempt.submitted_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </AdminShell>
  );
}
