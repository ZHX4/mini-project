export default function EmptyState({ title, description }) {
  return (
    <div className="panel px-6 py-8 text-center">
      <h3 className="font-display text-2xl text-ink-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-ink-700">{description}</p>
    </div>
  );
}
