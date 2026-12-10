import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { Calendar, Clock, CreditCard, FileQuestion, Award, ArrowRight, Download } from 'lucide-react';

export const StudentHomePage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient('/api/v1/dashboard/student')
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-7 w-7 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const unpaidFee = data?.pendingFees?.find((f: any) => f.status === 'Unpaid' || f.status === 'Overdue');

  return (
    <div className="space-y-5">
      {/* Pending Fee Alert Banner */}
      {unpaidFee && (
        <div className="bg-amber-500 text-white rounded-2xl p-4 shadow-md shadow-amber-500/20 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-amber-100">
              <CreditCard className="h-4 w-4" />
              <span>Pending Fee for {unpaidFee.month}</span>
            </div>
            <p className="font-bold text-base mt-0.5">{unpaidFee.className}</p>
            <p className="text-xs text-amber-100">Amount: LKR {unpaidFee.amountDue?.toLocaleString()}</p>
          </div>
          <Link
            to="/student/fees"
            className="px-3.5 py-2 bg-white text-amber-800 rounded-xl font-bold text-xs hover:bg-amber-50 transition-colors shrink-0"
          >
            Pay Now
          </Link>
        </div>
      )}

      {/* Upcoming Quizzes */}
      {data?.upcomingQuizzes?.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center">
              <FileQuestion className="h-4 w-4 mr-1.5 text-indigo-600" />
              Active Quizzes
            </h3>
            <span className="text-[10px] uppercase font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              Open Now
            </span>
          </div>

          <div className="space-y-2">
            {data.upcomingQuizzes.map((q: any) => (
              <div key={q.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">{q.title}</h4>
                  <p className="text-[11px] text-slate-500">{q.className} • {q.durationMin} mins</p>
                </div>
                {q.attempted ? (
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                    Completed
                  </span>
                ) : (
                  <Link
                    to={`/student/quiz/${q.id}`}
                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700"
                  >
                    Start
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Classes & Timetable */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
        <h3 className="font-bold text-slate-900 text-sm flex items-center">
          <Calendar className="h-4 w-4 mr-1.5 text-indigo-600" />
          Upcoming Sessions This Week
        </h3>

        {data?.upcomingSessions?.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {data.upcomingSessions.map((s: any) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">{s.className}</h4>
                  <p className="text-[11px] text-slate-500">{s.sessionDate} • {s.startTime} - {s.endTime}</p>
                </div>
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-md">
                  {s.topic || 'Class'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-3 text-center">No sessions scheduled for this week.</p>
        )}
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          to="/student/results"
          className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-colors flex items-center space-x-3"
        >
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-xs">My Results</h4>
            <p className="text-[10px] text-slate-400">Exams & Quizzes</p>
          </div>
        </Link>

        <Link
          to="/student/attendance"
          className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-colors flex items-center space-x-3"
        >
          <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-xs">Attendance</h4>
            <p className="text-[10px] text-slate-400">Class presence %</p>
          </div>
        </Link>
      </div>
    </div>
  );
};
