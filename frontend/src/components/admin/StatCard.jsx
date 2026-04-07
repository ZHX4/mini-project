export default function StatCard({ title, value, subtitle }) {
  return (
    <article className="panel stat-card px-5 py-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slateBlue-700">{title}</p>
      <p className="mt-2 text-3xl font-extrabold text-ink-900">{value}</p>
      {subtitle && <p className="mt-1 text-sm text-ink-700">{subtitle}</p>}
    </article>
  );
}
