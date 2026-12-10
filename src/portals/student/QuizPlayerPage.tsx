import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { Clock, AlertTriangle, CheckCircle, ArrowRight, ArrowLeft, Send } from 'lucide-react';

interface QuestionOption {
  id: string;
  text: string;
}

interface QuizQuestion {
  id: string;
  text: string;
  marks: number;
  options: QuestionOption[];
}

export const QuizPlayerPage: React.FC = () => {
  const { id: quizId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<string>('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  const timerRef = useRef<any>(null);
  const dirtyAnswersRef = useRef<Record<string, string>>({});

  // 1. Start or resume attempt
  useEffect(() => {
    if (!quizId) return;

    apiClient<any>(`/api/v1/quizzes/${quizId}/start`, { method: 'POST' })
      .then((data) => {
        setAttemptId(data.attemptId);
        setQuestions(data.questions || []);

        // Populate saved answers
        const prefilled: Record<string, string> = {};
        if (data.savedAnswers) {
          data.savedAnswers.forEach((ans: any) => {
            if (ans.questionId && ans.optionId) {
              prefilled[ans.questionId] = ans.optionId;
            }
          });
        }
        setSelectedAnswers(prefilled);

        // Compute remaining seconds from server endsAt & serverNow
        const endsAt = new Date(data.endsAt).getTime();
        const serverNow = new Date(data.serverNow).getTime();
        const diffSecs = Math.max(0, Math.floor((endsAt - serverNow) / 1000));
        setRemainingSeconds(diffSecs);
      })
      .catch((err) => {
        setError(err.message || 'Could not start quiz attempt.');
      })
      .finally(() => setLoading(false));

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizId]);

  // 2. Countdown timer
  useEffect(() => {
    if (remainingSeconds <= 0 || result) return;

    timerRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [remainingSeconds, result]);

  // 3. Periodic auto-sync answers every 10 seconds if dirty
  useEffect(() => {
    if (!attemptId || result) return;

    const syncInterval = setInterval(() => {
      syncAnswers();
    }, 10000);

    return () => clearInterval(syncInterval);
  }, [attemptId, result]);

  const syncAnswers = async () => {
    const dirty = { ...dirtyAnswersRef.current };
    if (Object.keys(dirty).length === 0 || !attemptId) return;

    const payload = {
      answers: Object.entries(dirty).map(([questionId, optionId]) => ({
        questionId,
        optionId,
        answeredAt: new Date().toISOString(),
      })),
    };

    try {
      await apiClient(`/api/v1/attempts/${attemptId}/answers`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      // Clear synced entries
      Object.keys(dirty).forEach((k) => {
        delete dirtyAnswersRef.current[k];
      });
    } catch (e) {
      console.warn('Auto-save answers sync failed', e);
    }
  };

  const handleSelectOption = (questionId: string, optionId: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    dirtyAnswersRef.current[questionId] = optionId;
  };

  const handleAutoSubmit = async () => {
    await syncAnswers();
    await handleSubmitAttempt(true);
  };

  const handleSubmitAttempt = async (auto = false) => {
    if (submitting || !attemptId) return;
    if (!auto && !confirm('Are you sure you want to submit your quiz? You cannot modify your answers afterwards.')) {
      return;
    }

    setSubmitting(true);
    try {
      await syncAnswers();
      const res = await apiClient<any>(`/api/v1/attempts/${attemptId}/submit`, {
        method: 'POST',
      });
      setResult(res);
    } catch (err: any) {
      alert(err.message || 'Failed to submit quiz attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white rounded-2xl p-6 border border-slate-200 text-center">
        <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto mb-3" />
        <h3 className="font-bold text-slate-900 mb-1">Cannot Take Quiz</h3>
        <p className="text-xs text-slate-500 mb-5">{error}</p>
        <button
          onClick={() => navigate('/student/classes')}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700"
        >
          Return to Classes
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white rounded-2xl p-8 border border-slate-200 text-center shadow-lg">
        <div className="h-14 w-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-1">Quiz Submitted!</h2>
        <p className="text-xs text-slate-500 mb-6">Your answers have been securely recorded and evaluated.</p>

        <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-100 flex justify-around">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Your Score</span>
            <span className="text-2xl font-black text-indigo-600">
              {result.score ?? result.marks ?? '—'}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Total Marks</span>
            <span className="text-2xl font-black text-slate-800">
              {result.totalMarks ?? '—'}
            </span>
          </div>
        </div>

        <Link
          to="/student/results"
          className="w-full py-2.5 px-4 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors inline-block"
        >
          View All Results
        </Link>
      </div>
    );
  }

  const currentQ = questions[currentQIndex];
  const isLastQ = currentQIndex === questions.length - 1;
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar with Timer */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-700">
              Question {currentQIndex + 1} of {questions.length}
            </span>
            <p className="text-[10px] text-slate-400">
              {answeredCount} / {questions.length} answered
            </p>
          </div>

          <div
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl font-mono font-bold text-sm ${
              remainingSeconds < 120
                ? 'bg-red-50 text-red-600 animate-pulse'
                : 'bg-indigo-50 text-indigo-700'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{formatTimer(remainingSeconds)}</span>
          </div>
        </div>
      </header>

      {/* Main Question Area */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 md:p-6 space-y-6">
        {currentQ ? (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-start justify-between">
              <h2 className="text-base md:text-lg font-bold text-slate-900 leading-snug">
                {currentQ.text}
              </h2>
              <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full shrink-0 ml-3">
                {currentQ.marks} {currentQ.marks === 1 ? 'Mark' : 'Marks'}
              </span>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {currentQ.options.map((opt, oIdx) => {
                const isSelected = selectedAnswers[currentQ.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectOption(currentQ.id, opt.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center space-x-3 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-300 text-slate-600 bg-white'
                      }`}
                    >
                      {String.fromCharCode(65 + oIdx)}
                    </div>
                    <span className="text-xs md:text-sm font-medium text-slate-800">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Question Palette / Navigator */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">
            Jump to Question
          </p>
          <div className="flex flex-wrap gap-2">
            {questions.map((q, idx) => {
              const answered = !!selectedAnswers[q.id];
              const isCurrent = idx === currentQIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentQIndex(idx)}
                  className={`h-8 w-8 rounded-lg text-xs font-bold transition-all ${
                    isCurrent
                      ? 'bg-indigo-600 text-white ring-2 ring-indigo-600/30'
                      : answered
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* Bottom Action Footer */}
      <footer className="sticky bottom-0 bg-white border-t border-slate-200 p-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setCurrentQIndex((p) => Math.max(0, p - 1))}
            disabled={currentQIndex === 0}
            className="flex items-center space-x-1.5 px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          {isLastQ ? (
            <button
              onClick={() => handleSubmitAttempt(false)}
              disabled={submitting}
              className="flex items-center space-x-1.5 px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-md shadow-emerald-600/20"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Submitting...' : 'Submit Quiz'}</span>
            </button>
          ) : (
            <button
              onClick={() => setCurrentQIndex((p) => Math.min(questions.length - 1, p + 1))}
              className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
