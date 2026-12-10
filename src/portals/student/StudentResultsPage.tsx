import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/client';
import { Award, FileQuestion, Calendar, CheckCircle } from 'lucide-react';

interface ResultItem {
  id?: string;
  type: 'Exam' | 'Quiz';
  title: string;
  className: string;
  date: string;
  marks?: number;
  maxMarks?: number;
  percentage?: number;
  remarks?: string;
}

export const StudentResultsPage: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'exam' | 'quiz'>('all');
  const [results, setResults] = useState<ResultItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiClient<any>('/api/v1/me/results').catch(() => ({ examResults: [], quizResults: [] })),
      apiClient<any[]>('/api/v1/me/quiz-results').catch(() => []),
    ])
      .then(([examData, quizData]) => {
        const combined: ResultItem[] = [];

        // Add exam results
        if (examData.examResults) {
          examData.examResults.forEach((e: any) => {
            combined.push({
              type: 'Exam',
              title: e.title || e.Title,
              className: e.className || e.ClassName,
              date: e.date || e.Date,
              marks: e.marks ?? e.Marks,
              maxMarks: e.maxMarks ?? e.MaxMarks,
              percentage: e.percentage ?? e.Percentage,
              remarks: e.remarks || e.Remarks,
            });
          });
        }

        // Add quiz results
        const quizzes = quizData.length > 0 ? quizData : (examData.quizResults || []);
        quizzes.forEach((q: any) => {
          const score = q.score ?? q.Score ?? q.marks ?? q.Marks;
          const total = q.totalMarks ?? q.TotalMarks ?? q.maxMarks ?? q.MaxMarks;
          const pct = total > 0 && score != null ? Math.round((score / total) * 100) : undefined;

          combined.push({
            type: 'Quiz',
            title: q.quizTitle || q.title || q.Title,
            className: q.className || q.ClassName,
            date: q.submittedAt ? new Date(q.submittedAt).toLocaleDateString() : (q.date || q.Date || ''),
            marks: score,
            maxMarks: total,
            percentage: pct,
            remarks: q.autoSubmitted ? 'Auto-submitted' : 'Submitted',
          });
        });

        // Sort descending by date
        combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setResults(combined);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredResults = results.filter((r) => {
    if (filter === 'exam') return r.type === 'Exam';
    if (filter === 'quiz') return r.type === 'Quiz';
    return true;
  });

  const getPercentageColor = (pct?: number) => {
    if (pct == null) return 'bg-slate-100 text-slate-700';
    if (pct >= 75) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (pct >= 60) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (pct >= 50) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-red-50 text-red-700 border-red-200';
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Academic Results</h1>
          <p className="text-xs text-slate-500 mt-0.5">Your scores in term exams and module quizzes</p>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm self-start">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('exam')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === 'exam' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Exams
          </button>
          <button
            onClick={() => setFilter('quiz')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === 'quiz' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Quizzes
          </button>
        </div>
      </div>

      {filteredResults.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
          <Award className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No results found</p>
          <p className="text-xs text-slate-400 mt-1">Exam marks and quiz scores will appear here once released.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResults.map((r, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        r.type === 'Exam'
                          ? 'bg-purple-50 text-purple-700'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {r.type}
                    </span>
                    <h3 className="font-bold text-base text-slate-900 mt-2">{r.title}</h3>
                    <p className="text-xs text-slate-500 font-medium">{r.className}</p>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-block px-3 py-1 rounded-xl text-sm font-extrabold border ${getPercentageColor(
                        r.percentage
                      )}`}
                    >
                      {r.percentage != null ? `${r.percentage}%` : 'Pending'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>{r.date}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">
                      {r.marks != null ? r.marks : '—'}
                    </span>
                    <span className="text-slate-400"> / {r.maxMarks ?? '100'}</span>
                  </div>
                </div>
              </div>

              {r.remarks && (
                <div className="mt-3 pt-2 border-t border-slate-50 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-600">Remark:</span> {r.remarks}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
