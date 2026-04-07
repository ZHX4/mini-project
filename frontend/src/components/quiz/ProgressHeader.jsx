export default function ProgressHeader({ current, total }) {
  const safeTotal = Math.max(1, total || 1);
  const safeCurrent = Math.min(safeTotal, Math.max(1, current || 1));
  const percent = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <div className="panel px-5 py-4">
      <div className="mb-2 flex items-center justify-between text-sm font-semibold text-ink-700">
        <span>
          Question {safeCurrent} of {safeTotal}
        </span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slateBlue-100">
        <div className="h-full rounded-full bg-gradient-to-r from-slateBlue-500 to-mint-500" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
