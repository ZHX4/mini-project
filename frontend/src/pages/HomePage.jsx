import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UserShell from '../components/common/UserShell';
import usePageAnimation from '../hooks/usePageAnimation';

export default function HomePage() {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const rootRef = useRef(null);
  usePageAnimation(rootRef);

  const onSubmit = (event) => {
    event.preventDefault();
    const value = username.trim();
    if (value.length < 2) {
      setError('Please enter at least 2 characters for username.');
      return;
    }

    setError('');
    navigate('/start', { state: { username: value } });
  };

  return (
    <UserShell
      title="Academic Quiz Arena"
      subtitle="Practice SCQ/MCQ questions in an exam-like environment. Start instantly with just a username and receive immediate scoring with detailed feedback."
    >
      <section ref={rootRef} className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <article className="panel p-6 md:p-8">
          <h2 className="font-display text-3xl text-ink-900">Start Your Quiz Session</h2>
          <p className="mt-2 text-ink-700">
            Enter a temporary username. The platform will generate a randomized set of questions and track your attempt.
          </p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div>
              <label htmlFor="username" className="mb-2 block text-sm font-semibold text-ink-700">
                Username
              </label>
              <input
                id="username"
                name="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="e.g. student_ahmad"
                className="w-full rounded-xl border border-slateBlue-100 bg-white px-4 py-3 text-ink-900 outline-none transition focus:border-slateBlue-400 focus:ring-2 focus:ring-slateBlue-200"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'username-error' : undefined}
              />
              {error && (
                <p id="username-error" className="mt-2 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="rounded-xl bg-slateBlue-600 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-[1px] hover:bg-slateBlue-700"
            >
              Continue to Quiz Setup
            </button>
          </form>
        </article>

        <article className="panel p-6 md:p-8">
          <h3 className="font-display text-2xl text-ink-900">What You Get</h3>
          <ul className="mt-4 space-y-3 text-ink-700">
            <li>- Randomized question set from SCQ/MCQ bank</li>
            <li>- One-question-per-screen exam flow</li>
            <li>- Real-time progress tracking and timer</li>
            <li>- Instant scoring with correct-vs-selected review</li>
            <li>- Attempt history for admin analytics</li>
          </ul>
        </article>
      </section>
    </UserShell>
  );
}
