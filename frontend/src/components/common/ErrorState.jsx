export default function ErrorState({ message = 'Something went wrong.', actionLabel, onAction }) {
  return (
    <div className="panel space-y-3 px-5 py-5">
      <p className="text-sm font-semibold uppercase tracking-wide text-red-700">Error</p>
      <p className="text-ink-800">{message}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
