import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import usePageAnimation from '../../hooks/usePageAnimation';
import { loginAdmin } from '../../services/authService';
import { setAdminToken } from '../../utils/storage';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  usePageAnimation(rootRef);

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await loginAdmin(username, password);
      const token = response.data?.token;
      if (!token) {
        throw new Error('Token not found');
      }
      setAdminToken(token);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-ink-900 via-slateBlue-700 to-ink-800 px-4 py-8">
      <div ref={rootRef} className="w-full max-w-md rounded-3xl border border-white/15 bg-white/95 p-7 shadow-panel backdrop-blur">
        <h1 className="font-display text-3xl text-ink-900">Admin Login</h1>
        <p className="mt-1 text-sm text-ink-700">Authenticate to manage question bank and attempts.</p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <div>
            <label htmlFor="admin-username" className="mb-1 block text-sm font-semibold text-ink-700">
              Username
            </label>
            <input
              id="admin-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="w-full rounded-xl border border-slateBlue-100 px-4 py-3 outline-none transition focus:border-slateBlue-400 focus:ring-2 focus:ring-slateBlue-200"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block text-sm font-semibold text-ink-700">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-slateBlue-100 px-4 py-3 outline-none transition focus:border-slateBlue-400 focus:ring-2 focus:ring-slateBlue-200"
            />
          </div>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-slateBlue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slateBlue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
