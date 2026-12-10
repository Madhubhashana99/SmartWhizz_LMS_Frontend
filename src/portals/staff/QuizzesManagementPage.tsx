import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/client';
import { QuizItem } from '@/api/types';
import { FileQuestion, Plus, Play, CheckCircle, BarChart3, Trash2, Clock } from 'lucide-react';

export const QuizzesManagementPage: React.FC = () => {
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Builder Modal
  const [builderModal, setBuilderModal] = useState(false);
  const [classId, setClassId] = useState('');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [durationMin, setDurationMin] = useState(20);
  const [opensAt, setOpensAt] = useState('');
  const [closesAt, setClosesAt] = useState('');
  const [showAnswers, setShowAnswers] = useState(true);
  const [questions, setQuestions] = useState<any[]>([
    {
      text: '',
      marks: 1,
      options: [
        { text: '', isCorrect: true },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
      ],
    },
  ]);

  // Results Modal
  const [resultsModal, setResultsModal] = useState<any>(null);

  const fetchQuizzes = () => {
    setLoading(true);
    Promise.all([
      apiClient<QuizItem[]>('/api/v1/quizzes'),
      apiClient<any[]>('/api/v1/classes'),
    ])
      .then(([qList, cList]) => {
        setQuizzes(qList);
        setClasses(cList);
        if (cList.length > 0 && !classId) setClassId(cList[0].id);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        text: '',
        marks: 1,
        options: [
          { text: '', isCorrect: true },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
        ],
      },
    ]);
  };

  const updateQuestionText = (index: number, text: string) => {
    const updated = [...questions];
    updated[index].text = text;
    setQuestions(updated);
  };

  const updateOptionText = (qIndex: number, oIndex: number, text: string) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex].text = text;
    setQuestions(updated);
  };

  const setCorrectOption = (qIndex: number, oIndex: number) => {
    const updated = [...questions];
    updated[qIndex].options = updated[qIndex].options.map((o: any, idx: number) => ({
      ...o,
      isCorrect: idx === oIndex,
    }));
    setQuestions(updated);
  };

  const handleSaveQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient('/api/v1/quizzes', {
        method: 'POST',
        body: JSON.stringify({
          classId,
          title,
          instructions,
          durationMin: Number(durationMin),
          opensAt: new Date(opensAt).toISOString(),
          closesAt: new Date(closesAt).toISOString(),
          showAnswers,
          questions,
        }),
      });
      setBuilderModal(false);
      fetchQuizzes();
    } catch (err: any) {
      alert(err.message || 'Failed to create quiz');
    }
  };

  const handlePublish = async (id: string) => {
    try {
      await apiClient(`/api/v1/quizzes/${id}/publish`, { method: 'POST' });
      fetchQuizzes();
    } catch (err: any) {
      alert(err.message || 'Publish failed');
    }
  };

  const handleClose = async (id: string) => {
    try {
      await apiClient(`/api/v1/quizzes/${id}/close`, { method: 'POST' });
      fetchQuizzes();
    } catch (err: any) {
      alert(err.message || 'Close failed');
    }
  };

  const handleViewResults = async (id: string) => {
    try {
      const res = await apiClient(`/api/v1/quizzes/${id}/results`);
      setResultsModal(res);
    } catch (err: any) {
      alert(err.message || 'Failed to load results');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quiz Management</h1>
          <p className="text-sm text-slate-500">Create timed MCQs, manage quiz windows, and review student attempt statistics.</p>
        </div>
        <button
          onClick={() => {
            const now = new Date();
            const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            setOpensAt(now.toISOString().slice(0, 16));
            setClosesAt(tomorrow.toISOString().slice(0, 16));
            setBuilderModal(true);
          }}
          className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 shadow-sm shadow-indigo-600/30 transition-colors"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Create New Quiz
        </button>
      </div>

      {/* Quizzes List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
        {quizzes.map((q) => (
          <div key={q.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  q.status === 'Published'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : q.status === 'Closed'
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  {q.status}
                </span>
                <span className="text-xs text-slate-400">{q.className}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mt-1">{q.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center space-x-3">
                <span className="flex items-center"><Clock className="h-3.5 w-3.5 mr-1" /> {q.durationMin} mins</span>
                <span>• {q.questionCount ?? 0} questions</span>
                <span>• {q.totalMarks} marks</span>
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleViewResults(q.id)}
                className="px-3 py-1.5 rounded-lg border text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center"
              >
                <BarChart3 className="h-3.5 w-3.5 mr-1" /> Results
              </button>
              {q.status === 'Draft' && (
                <button
                  onClick={() => handlePublish(q.id)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                >
                  Publish
                </button>
              )}
              {q.status === 'Published' && (
                <button
                  onClick={() => handleClose(q.id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-900"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quiz Builder Modal */}
      {builderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-5 my-8">
            <h2 className="text-xl font-bold text-slate-900">Create Quiz</h2>

            <form onSubmit={handleSaveQuiz} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Class *</label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    required
                    value={durationMin}
                    onChange={(e) => setDurationMin(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Quiz Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Weekly Quiz: Newton's Laws"
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Opens At *</label>
                  <input
                    type="datetime-local"
                    required
                    value={opensAt}
                    onChange={(e) => setOpensAt(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Closes At *</label>
                  <input
                    type="datetime-local"
                    required
                    value={closesAt}
                    onChange={(e) => setClosesAt(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-4 pt-3 border-t">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-slate-900">Questions ({questions.length})</h4>
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-lg hover:bg-indigo-100"
                  >
                    + Add Question
                  </button>
                </div>

                {questions.map((qn, qIdx) => (
                  <div key={qIdx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-600">Question {qIdx + 1}</span>
                      <span className="text-xs text-slate-400">1 Mark</span>
                    </div>

                    <input
                      type="text"
                      required
                      value={qn.text}
                      onChange={(e) => updateQuestionText(qIdx, e.target.value)}
                      placeholder="Enter question text here..."
                      className="w-full px-3 py-2 bg-white border rounded-lg text-sm"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {qn.options.map((opt: any, oIdx: number) => (
                        <div key={oIdx} className="flex items-center space-x-2 bg-white p-2 border rounded-lg">
                          <input
                            type="radio"
                            name={`correct-${qIdx}`}
                            checked={opt.isCorrect}
                            onChange={() => setCorrectOption(qIdx, oIdx)}
                            className="text-indigo-600"
                          />
                          <input
                            type="text"
                            required
                            value={opt.text}
                            onChange={(e) => updateOptionText(qIdx, oIdx, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                            className="flex-1 text-xs border-none focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <button
                  type="button"
                  onClick={() => setBuilderModal(false)}
                  className="px-4 py-2 text-sm rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-md"
                >
                  Save Quiz Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Results Modal */}
      {resultsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Quiz Statistics</h3>
                <p className="text-xs text-slate-500">Total Attempts: {resultsModal.totalAttempts}</p>
              </div>
              <button onClick={() => setResultsModal(null)} className="text-slate-400 hover:text-slate-600 text-lg">✕</button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-slate-50 rounded-xl border">
                <p className="text-xs text-slate-500 font-medium">Average</p>
                <h4 className="text-lg font-bold text-slate-900">{resultsModal.averageScore}</h4>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-xs text-emerald-600 font-medium">Highest</p>
                <h4 className="text-lg font-bold text-emerald-700">{resultsModal.highestScore}</h4>
              </div>
              <div className="p-3 bg-red-50 rounded-xl border border-red-100">
                <p className="text-xs text-red-600 font-medium">Lowest</p>
                <h4 className="text-lg font-bold text-red-700">{resultsModal.lowestScore}</h4>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-slate-500">Student Attempts</h4>
              <div className="divide-y border rounded-xl max-h-60 overflow-y-auto">
                {resultsModal.attempts?.map((a: any) => (
                  <div key={a.id} className="p-3 flex justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-900">{a.studentName}</span>
                      <span className="text-slate-400 ml-2 font-mono">({a.studentCode})</span>
                    </div>
                    <span className="font-bold text-indigo-600">{a.score} marks</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

