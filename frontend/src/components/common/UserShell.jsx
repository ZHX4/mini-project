import { Link } from 'react-router-dom';

export default function UserShell({ title, subtitle, children, action }) {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 md:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(47,109,165,0.18),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(24,181,136,0.12),transparent_38%)]" />

      <header className="relative mx-auto mb-8 flex w-full max-w-6xl items-center justify-between rounded-2xl border border-white/60 bg-white/80 px-5 py-4 shadow-panel backdrop-blur">
        <Link to="/" className="text-lg font-semibold text-ink-900">
          Online Quiz Platform
        </Link>
        <div className="flex items-center gap-3">
          {action}
          <Link
            to="/admin/login"
            className="rounded-xl border border-slateBlue-100 bg-white px-3 py-2 text-sm font-semibold text-slateBlue-700 transition hover:-translate-y-[1px] hover:shadow"
          >
            Admin
          </Link>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-6xl">
        {(title || subtitle) && (
          <section className="mb-6">
            {title && <h1 className="font-display text-4xl text-ink-900 md:text-5xl">{title}</h1>}
            {subtitle && <p className="mt-3 max-w-3xl text-base text-ink-700 md:text-lg">{subtitle}</p>}
          </section>
        )}
        {children}
      </main>
    </div>
  );
}
