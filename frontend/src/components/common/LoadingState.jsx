/* eslint-disable react/prop-types */

export default function LoadingState({ text = 'Loading...' }) {
  return (
    <div className="panel flex items-center gap-3 px-5 py-4 text-ink-700">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slateBlue-200 border-t-slateBlue-600" />
      <span>{text}</span>
    </div>
  );
}
