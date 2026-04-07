import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import UserShell from '../components/common/UserShell';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import { fetchResult } from '../services/quizService';
import { animateResultCards } from '../animations/transitions';
import { formatPercent, formatDateTime } from '../utils/format';

export default function ResultsPage() {
  const { attemptId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const cardsRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetchResult(attemptId);
        setResult(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load result');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [attemptId]);

  useEffect(() => {
    if (result && cardsRef.current) {
      animateResultCards('.result-card');
    }
  }, [result]);

  if (loading) {
    return (
      <UserShell title="Result" subtitle="Calculating your score...">
        <LoadingState text="Loading results..." />
      </UserShell>
    );
  }

  if (error || !result) {
    return (
      <UserShell title="Result" subtitle="Unable to load this attempt result.">
        <ErrorState message={error || 'Result unavailable.'} />
      </UserShell>
    );
  }

  const attempt = result.attempt;
  const answerRows = result.answers || [];

  return (
    <UserShell title="Attempt Result" subtitle="Your answers were graded instantly. Review each question below.">
      <section ref={cardsRef} className="space-y-4">
        <div className="result-card panel grid gap-4 p-6 md:grid-cols-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slateBlue-700">Score</p>
            <p className="mt-1 text-3xl font-extrabold text-ink-900">{formatPercent(attempt.score_percent)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slateBlue-700">Points</p>
            <p className="mt-1 text-2xl font-bold text-ink-900">
              {attempt.score_points} / {attempt.max_points}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slateBlue-700">Status</p>
            <p className="mt-1 text-2xl font-bold capitalize text-ink-900">{attempt.status}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slateBlue-700">Submitted</p>
            <p className="mt-1 text-sm font-semibold text-ink-700">{formatDateTime(attempt.submitted_at)}</p>
          </div>
        </div>

        <div className="result-card panel p-6">
          <h2 className="font-display text-2xl text-ink-900">Question Review</h2>
          <div className="mt-4 space-y-4">
            {answerRows.map((row, index) => (
              <article key={`${row.question_id}-${index}`} className="rounded-xl border border-slateBlue-100 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-semibold text-ink-900">
                    {index + 1}. {row.question_text}
                  </h3>
                  <span
                    className={`rounded-md px-2 py-1 text-xs font-semibold ${
                      Number(row.is_correct) === 1 ? 'bg-mint-100 text-mint-600' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {Number(row.is_correct) === 1 ? 'Correct' : 'Needs Improvement'}
                  </span>
                </div>

                <p className="mt-2 text-sm text-ink-700">
                  Your Answer: {(row.selected_answer_texts || []).join(', ') || 'No answer provided'}
                </p>
                <p className="mt-1 text-sm font-semibold text-slateBlue-700">
                  Correct Answer: {(row.correct_answer_texts || []).join(', ')}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="result-card flex gap-3">
          <Link to="/" className="rounded-xl bg-slateBlue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slateBlue-700">
            New Attempt
          </Link>
          <Link to="/admin" className="rounded-xl border border-slateBlue-100 bg-white px-4 py-2 text-sm font-semibold text-ink-700 transition hover:bg-slateBlue-50">
            Admin Dashboard
          </Link>
        </div>
      </section>
    </UserShell>
  );
}
