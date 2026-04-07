import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import UserShell from '../components/common/UserShell';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import ProgressHeader from '../components/quiz/ProgressHeader';
import TimerBadge from '../components/quiz/TimerBadge';
import QuestionCard from '../components/quiz/QuestionCard';
import useCountdown from '../hooks/useCountdown';
import usePageAnimation from '../hooks/usePageAnimation';
import { animateQuestionSwap } from '../animations/transitions';
import { fetchAttemptQuestions, submitQuiz } from '../services/quizService';
import { clearQuizSession, getQuizSession } from '../utils/storage';

export default function QuizPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const questionRef = useRef(null);
  const submittedRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersByQuestion, setAnswersByQuestion] = useState({});
  const [sessionToken, setSessionToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [secondsStart, setSecondsStart] = useState(0);

  usePageAnimation(rootRef);

  const attemptIdNumber = Number(attemptId || 0);

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current || submitting) {
      return;
    }

    submittedRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      const answers = Object.entries(answersByQuestion).map(([questionId, selectedAnswerIds]) => ({
        question_id: Number(questionId),
        selected_answer_ids: selectedAnswerIds,
      }));

      await submitQuiz(attemptIdNumber, sessionToken, answers);
      clearQuizSession();
      navigate(`/results/${attemptIdNumber}`);
    } catch (err) {
      submittedRef.current = false;
      setError(err.response?.data?.message || 'Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }, [answersByQuestion, attemptIdNumber, navigate, sessionToken, submitting]);

  const { minutes, seconds, secondsLeft } = useCountdown(secondsStart, handleSubmit);

  useEffect(() => {
    const load = async () => {
      const session = getQuizSession();
      if (!session || Number(session.attempt_id) !== attemptIdNumber) {
        setError('Quiz session not found. Please restart from the home page.');
        setLoading(false);
        return;
      }

      setSessionToken(session.session_token);
      try {
        const response = await fetchAttemptQuestions(attemptIdNumber, session.session_token);
        const payload = response.data;
        setQuestions(payload.questions || []);
        setSecondsStart(payload.seconds_remaining || 0);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load questions.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [attemptIdNumber]);

  useEffect(() => {
    if (questionRef.current) {
      animateQuestionSwap(questionRef.current);
    }
  }, [currentIndex]);

  const currentQuestion = questions[currentIndex];
  const selectedAnswerIds = useMemo(() => {
    if (!currentQuestion) {
      return [];
    }
    return answersByQuestion[currentQuestion.question_id] || [];
  }, [answersByQuestion, currentQuestion]);

  const setCurrentQuestionAnswers = (ids) => {
    if (!currentQuestion) {
      return;
    }
    setAnswersByQuestion((prev) => ({
      ...prev,
      [currentQuestion.question_id]: ids,
    }));
  };

  if (loading) {
    return (
      <UserShell title="Quiz in Progress" subtitle="Loading your randomized questions...">
        <LoadingState text="Loading questions..." />
      </UserShell>
    );
  }

  if (error && !currentQuestion) {
    return (
      <UserShell title="Quiz" subtitle="There was an issue with this attempt.">
        <ErrorState message={error} actionLabel="Restart" onAction={() => navigate('/')} />
      </UserShell>
    );
  }

  return (
    <UserShell title="Quiz Session" subtitle="Answer carefully. Your score is calculated automatically on submit.">
      <div ref={rootRef} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ProgressHeader current={currentIndex + 1} total={questions.length} />
          <TimerBadge minutes={minutes} seconds={seconds} danger={secondsLeft <= 60} />
        </div>

        {error && <ErrorState message={error} />}

        {currentQuestion && (
          <div ref={questionRef}>
            <QuestionCard
              question={currentQuestion}
              selectedAnswerIds={selectedAnswerIds}
              onChange={setCurrentQuestionAnswers}
            />
          </div>
        )}

        <div className="panel flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentIndex === 0 || submitting}
            className="rounded-xl border border-slateBlue-100 px-4 py-2 text-sm font-semibold text-ink-700 transition hover:bg-slateBlue-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              disabled={currentIndex >= questions.length - 1 || submitting}
              className="rounded-xl border border-slateBlue-100 px-4 py-2 text-sm font-semibold text-ink-700 transition hover:bg-slateBlue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="rounded-xl bg-mint-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-mint-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Quiz'}
            </button>
          </div>
        </div>
      </div>
    </UserShell>
  );
}
