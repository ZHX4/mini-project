import { classNames } from '../../utils/format';

export default function TimerBadge({ minutes, seconds, danger = false }) {
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return (
    <div
      aria-live="polite"
      className={classNames(
        'inline-flex items-center rounded-xl px-3 py-2 text-sm font-semibold',
        danger ? 'animate-pulseSoft bg-red-100 text-red-700' : 'bg-amberSoft-100 text-amberSoft-700'
      )}
    >
      Time Left: {mm}:{ss}
    </div>
  );
}
