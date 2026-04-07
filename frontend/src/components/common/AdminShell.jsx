/* eslint-disable react/prop-types */

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearAdminToken } from '../../utils/storage';

const links = [
  { label: 'Dashboard', to: '/admin' },
  { label: 'Questions', to: '/admin/questions' },
  { label: 'Attempts', to: '/admin/attempts' },
  { label: 'Settings', to: '/admin/settings' },
];

export default function AdminShell({ title, children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const onLogout = () => {
    clearAdminToken();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slateBlue-50 px-4 py-8 md:px-8">
      <div className="mx-auto grid w-full max-w-7xl gap-5 md:grid-cols-[240px_1fr]">
        <aside className="panel sticky top-4 h-fit p-4">
          <h2 className="font-display text-2xl text-ink-900">Admin Panel</h2>
          <nav className="mt-6 space-y-2" aria-label="Admin navigation">
            {links.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`block rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    active
                      ? 'bg-slateBlue-500 text-white shadow'
                      : 'text-ink-700 hover:bg-slateBlue-100 hover:text-slateBlue-700'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={onLogout}
            className="mt-6 w-full rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
          >
            Logout
          </button>
        </aside>

        <section className="space-y-4">
          <header className="panel px-6 py-5">
            <h1 className="font-display text-3xl text-ink-900">{title}</h1>
          </header>
          {children}
        </section>
      </div>
    </div>
  );
}
