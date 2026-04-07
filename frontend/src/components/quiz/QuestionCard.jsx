import { classNames } from '../../utils/format';

export default function QuestionCard({ question, selectedAnswerIds, onChange }) {
  const isMcq = question.question_type === 'MCQ';
  const selectedSet = new Set(selectedAnswerIds || []);

  const toggle = (answerId) => {
    if (!isMcq) {
      onChange([answerId]);
      return;
    }

    const next = new Set(selectedSet);
    if (next.has(answerId)) {
      next.delete(answerId);
    } else {
      next.add(answerId);
    }
    onChange(Array.from(next));
  };

  return (
    <article className="panel surface-outline px-6 py-6">
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slateBlue-700">{question.question_type}</p>
          <h2 className="mt-1 text-2xl leading-snug text-ink-900">{question.question_text}</h2>
        </div>
        <span className="rounded-lg bg-slateBlue-100 px-2 py-1 text-xs font-semibold text-slateBlue-700">{question.difficulty_level}</span>
      </header>

      <div className="space-y-3" role={isMcq ? 'group' : 'radiogroup'} aria-label="Answer options">
        {question.options.map((option) => {
          const selected = selectedSet.has(option.id);
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => toggle(option.id)}
              className={classNames(
                'w-full rounded-xl border px-4 py-3 text-left transition focus:outline-none focus:ring-2 focus:ring-slateBlue-300',
                selected
                  ? 'border-slateBlue-500 bg-slateBlue-50 text-slateBlue-700'
                  : 'border-slateBlue-100 bg-white text-ink-800 hover:border-slateBlue-300 hover:bg-slateBlue-50/50'
              )}
              aria-pressed={selected}
            >
              {option.answer_text}
            </button>
          );
        })}
      </div>
    </article>
  );
}
