import { useEffect, useMemo, useState } from 'react';
import AdminShell from '../../components/common/AdminShell';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { createQuestion, deleteQuestion, fetchQuestions, updateQuestion } from '../../services/adminService';

const emptyForm = {
  question_text: '',
  question_type: 'SCQ',
  difficulty_level: 'medium',
  category_id: '',
  answers: [
    { answer_text: '', is_correct: true },
    { answer_text: '', is_correct: false },
  ],
};

export default function AdminQuestionsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const activeQuestions = useMemo(() => questions.filter((q) => Number(q.is_active) === 1), [questions]);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchQuestions();
      setQuestions(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const setAnswerField = (index, key, value) => {
    setForm((prev) => {
      const nextAnswers = [...prev.answers];
      nextAnswers[index] = { ...nextAnswers[index], [key]: value };

      if (key === 'is_correct' && prev.question_type === 'SCQ' && value) {
        return {
          ...prev,
          answers: nextAnswers.map((answer, answerIndex) => ({
            ...answer,
            is_correct: answerIndex === index,
          })),
        };
      }

      return { ...prev, answers: nextAnswers };
    });
  };

  const addAnswer = () => {
    setForm((prev) => ({
      ...prev,
      answers: [...prev.answers, { answer_text: '', is_correct: false }],
    }));
  };

  const removeAnswer = (index) => {
    setForm((prev) => {
      const answers = prev.answers.filter((_, i) => i !== index);
      return { ...prev, answers };
    });
  };

  const onQuestionTypeChange = (value) => {
    setForm((prev) => {
      const answers = [...prev.answers];
      if (value === 'SCQ') {
        let found = false;
        for (let i = 0; i < answers.length; i += 1) {
          if (answers[i].is_correct && !found) {
            found = true;
          } else {
            answers[i].is_correct = false;
          }
        }
        if (!found && answers.length > 0) {
          answers[0].is_correct = true;
        }
      }

      return { ...prev, question_type: value, answers };
    });
  };

  const onEdit = (question) => {
    setEditingId(question.id);
    setForm({
      question_text: question.question_text,
      question_type: question.question_type,
      difficulty_level: question.difficulty_level,
      category_id: question.category_id || '',
      answers: question.answers.map((answer) => ({
        answer_text: answer.answer_text,
        is_correct: Number(answer.is_correct) === 1,
      })),
    });
  };

  const onSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        ...form,
        category_id: form.category_id ? Number(form.category_id) : null,
      };

      if (editingId) {
        await updateQuestion(editingId, payload);
      } else {
        await createQuestion(payload);
      }

      await load();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save question');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    try {
      await deleteQuestion(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete question');
    }
  };

  return (
    <AdminShell title="Question Bank Management">
      {error && <ErrorState message={error} />}

      <section className="panel p-5">
        <h2 className="font-display text-2xl text-ink-900">{editingId ? 'Edit Question' : 'Create New Question'}</h2>
        <form className="mt-4 space-y-4" onSubmit={onSave}>
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink-700">Question Text</label>
            <textarea
              value={form.question_text}
              onChange={(event) => setForm((prev) => ({ ...prev, question_text: event.target.value }))}
              rows={3}
              className="w-full rounded-xl border border-slateBlue-100 px-4 py-3 outline-none transition focus:border-slateBlue-400 focus:ring-2 focus:ring-slateBlue-200"
              required
            />
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <label className="text-sm font-semibold text-ink-700">
              Type
              <select
                value={form.question_type}
                onChange={(event) => onQuestionTypeChange(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slateBlue-100 px-3 py-2"
              >
                <option value="SCQ">SCQ</option>
                <option value="MCQ">MCQ</option>
              </select>
            </label>

            <label className="text-sm font-semibold text-ink-700">
              Difficulty
              <select
                value={form.difficulty_level}
                onChange={(event) => setForm((prev) => ({ ...prev, difficulty_level: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slateBlue-100 px-3 py-2"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>

            <label className="text-sm font-semibold text-ink-700">
              Category ID (optional)
              <input
                type="number"
                value={form.category_id}
                onChange={(event) => setForm((prev) => ({ ...prev, category_id: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slateBlue-100 px-3 py-2"
              />
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slateBlue-700">Answer Options</h3>
              <button type="button" onClick={addAnswer} className="rounded-lg border border-slateBlue-100 px-3 py-1 text-xs font-semibold text-ink-700">
                Add Option
              </button>
            </div>

            {form.answers.map((answer, index) => (
              <div key={index} className="grid gap-2 rounded-xl border border-slateBlue-100 bg-slateBlue-50/40 p-3 md:grid-cols-[1fr_auto_auto]">
                <input
                  value={answer.answer_text}
                  onChange={(event) => setAnswerField(index, 'answer_text', event.target.value)}
                  placeholder={`Option ${index + 1}`}
                  className="rounded-lg border border-slateBlue-100 px-3 py-2"
                  required
                />

                <label className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-ink-700">
                  <input
                    type="checkbox"
                    checked={Boolean(answer.is_correct)}
                    onChange={(event) => setAnswerField(index, 'is_correct', event.target.checked)}
                  />
                  Correct
                </label>

                <button
                  type="button"
                  onClick={() => removeAnswer(index)}
                  disabled={form.answers.length <= 2}
                  className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-slateBlue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slateBlue-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Update Question' : 'Create Question'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slateBlue-100 bg-white px-4 py-2 text-sm font-semibold text-ink-700"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel p-5">
        <h2 className="font-display text-2xl text-ink-900">Questions</h2>
        {loading && <div className="mt-4"><LoadingState text="Loading questions..." /></div>}
        {!loading && activeQuestions.length === 0 && (
          <div className="mt-4">
            <EmptyState title="No active questions" description="Create your first SCQ/MCQ question from the form above." />
          </div>
        )}

        {!loading && activeQuestions.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slateBlue-100 text-ink-700">
                  <th className="px-2 py-2">ID</th>
                  <th className="px-2 py-2">Question</th>
                  <th className="px-2 py-2">Type</th>
                  <th className="px-2 py-2">Difficulty</th>
                  <th className="px-2 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeQuestions.map((question) => (
                  <tr key={question.id} className="border-b border-slateBlue-50 align-top">
                    <td className="px-2 py-2 font-semibold text-ink-800">{question.id}</td>
                    <td className="px-2 py-2 text-ink-700">{question.question_text}</td>
                    <td className="px-2 py-2 text-ink-700">{question.question_type}</td>
                    <td className="px-2 py-2 text-ink-700">{question.difficulty_level}</td>
                    <td className="px-2 py-2">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(question)}
                          className="rounded-lg border border-slateBlue-100 bg-white px-3 py-1 text-xs font-semibold text-ink-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(question)}
                          className="rounded-lg border border-red-100 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Question"
        description="This question will be marked inactive and removed from future random sessions."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </AdminShell>
  );
}
