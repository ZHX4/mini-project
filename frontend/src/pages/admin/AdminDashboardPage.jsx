import { useEffect, useState } from 'react';
import AdminShell from '../../components/common/AdminShell';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import StatCard from '../../components/admin/StatCard';
import { fetchDashboardStats } from '../../services/adminService';
import { animateDashboardCards } from '../../animations/transitions';
import { formatDateTime } from '../../utils/format';

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetchDashboardStats();
        setStats(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  useEffect(() => {
    if (stats) {
      animateDashboardCards('.stat-card');
    }
  }, [stats]);

  return (
    <AdminShell title="Dashboard Overview">
      {loading && <LoadingState text="Loading dashboard analytics..." />}
      {!loading && error && <ErrorState message={error} />}

      {!loading && stats && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard title="Active Questions" value={stats.total_questions} subtitle="Published in question bank" />
            <StatCard title="Total Attempts" value={stats.total_attempts} subtitle="All user sessions" />
            <StatCard title="Average Score" value={`${stats.average_score_percent}%`} subtitle="Overall performance" />
          </section>

          <section className="panel p-5">
            <h2 className="font-display text-2xl text-ink-900">Recent Attempts</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slateBlue-100 text-ink-700">
                    <th className="px-2 py-2">Username</th>
                    <th className="px-2 py-2">Score %</th>
                    <th className="px-2 py-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats.recent_attempts || []).map((attempt, index) => (
                    <tr key={`${attempt.username}-${index}`} className="border-b border-slateBlue-50">
                      <td className="px-2 py-2 font-semibold text-ink-800">{attempt.username}</td>
                      <td className="px-2 py-2 text-ink-700">{attempt.score_percent}%</td>
                      <td className="px-2 py-2 text-ink-700">{formatDateTime(attempt.started_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </AdminShell>
  );
}
