import { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import UserShell from '../components/common/UserShell';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import usePageAnimation from '../hooks/usePageAnimation';
import { startSession } from '../services/quizService';
import { setQuizSession } from '../utils/storage';

export default function StartQuizPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const rootRef = useRef(null);
  usePageAnimation(rootRef);

  const username = useMemo(() => location.state?.username?.trim() || '', [location.state]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onStart = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await startSession(username);
      const session = response.data;
      setQuizSession(session);
      navigate(`/quiz/${session.attempt_id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to start session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!username) {
    return (
      <UserShell title="Start Quiz" subtitle="Username is required to continue.">
        <ErrorState message="No username found. Please return to the homepage and enter a username." actionLabel="Go Home" onAction={() => navigate('/')} />
      </UserShell>
    );
  }

  return (
    <UserShell title="Quiz Instructions" subtitle="Review the exam rules before starting your attempt.">
      <div ref={rootRef} className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <article className="panel p-6 md:p-8">
          <p className="rounded-lg bg-mint-100 px-3 py-2 text-sm font-semibold text-mint-600">Candidate: {username}</p>
          <ul className="mt-6 space-y-3 text-ink-800">
            <li>1. You will receive a randomized set of questions from the bank.</li>
            <li>2. SCQ allows one option; MCQ may have multiple options.</li>
            <li>3. Timer is active and the system may auto-submit on timeout.</li>
            <li>4. Progress and question count are visible during the exam.</li>
            <li>5. Score and detailed review appear instantly after submission.</li>
          </ul>
        </article>

        <aside className="panel p-6 md:p-8">
          <h2 className="font-display text-2xl text-ink-900">Ready to Begin?</h2>
          <p className="mt-2 text-ink-700">Press start when you are prepared. Good luck.</p>

          {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={onStart}
              disabled={loading}
              className="rounded-xl bg-slateBlue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slateBlue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Starting Session...' : 'Start Quiz'}
            </button>
            <Link to="/" className="rounded-xl border border-slateBlue-100 px-5 py-3 text-center text-sm font-semibold text-ink-700">
              Back
            </Link>
          </div>

          {loading && <div className="mt-4"><LoadingState text="Preparing your question set..." /></div>}
        </aside>
      </div>
    </UserShell>
  );
}
