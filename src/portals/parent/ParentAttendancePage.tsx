import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { ChildItem } from '@/api/types';
import { CheckSquare, Calendar } from 'lucide-react';

interface ClassAttendance {
  classId: string;
  className: string;
  totalSessions: number;
  present: number;
  late: number;
  absent: number;
  percentage: number;
  recent: {
    sessionDate: string;
    status: string;
    topic?: string;
  }[];
}

export const ParentAttendancePage: React.FC = () => {
  const { childId, child } = useOutletContext<{ childId: string; child?: ChildItem }>();
  const [data, setData] = useState<ClassAttendance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!childId) return;

    setLoading(true);
    apiClient<ClassAttendance[]>(`/api/v1/children/${childId}/attendance`)
      .then((res) => setData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [childId]);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  const totalSessionsAll = data.reduce((acc, c) => acc + c.totalSessions, 0);
  const totalPresentAll = data.reduce((acc, c) => acc + c.present + c.late, 0);
  const overallPct =
    totalSessionsAll > 0 ? Math.round((totalPresentAll / totalSessionsAll) * 100) : 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">Attendance Record</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Class attendance history for {child?.fullName || 'Child'}
        </p>
      </div>

      {/* Summary Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Overall Attendance Rate
          </span>
          <div className="flex items-baseline space-x-2 mt-1">
            <span
              className={`text-3xl font-extrabold ${
                overallPct >= 80
                  ? 'text-emerald-600'
                  : overallPct >= 65
                  ? 'text-amber-600'
                  : 'text-red-600'
              }`}
            >
              {overallPct}%
            </span>
            <span className="text-xs text-slate-400 font-medium">
              ({totalPresentAll} / {totalSessionsAll} sessions attended)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            The institute recommends maintaining a minimum attendance of 80% across all enrolled subjects.
          </p>
        </div>

        <div className="w-full sm:w-48 bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              overallPct >= 80 ? 'bg-emerald-500' : overallPct >= 65 ? 'bg-amber-500' : 'bg-red-500'
            }`}
            style={{ width: `${overallPct}%` }}
          ></div>
        </div>
      </div>

      {/* Class Attendance Details */}
      {data.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
          <Calendar className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No attendance data found</p>
          <p className="text-xs text-slate-400 mt-1">Attendance logs will appear here once sessions are conducted.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((c) => (
            <div
              key={c.classId}
              className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-base text-slate-900">{c.className}</h3>
                  <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                    <span>Total: {c.totalSessions} sessions</span>
                    <span>•</span>
                    <span className="text-emerald-600 font-medium">{c.present} Present</span>
                    <span>•</span>
                    <span className="text-amber-600 font-medium">{c.late} Late</span>
                    <span>•</span>
                    <span className="text-red-600 font-medium">{c.absent} Absent</span>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-block px-3 py-1 rounded-xl text-sm font-extrabold ${
                      c.percentage >= 80
                        ? 'bg-emerald-50 text-emerald-700'
                        : c.percentage >= 65
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {c.percentage}%
                  </span>
                </div>
              </div>

              {/* Recent Sessions */}
              {c.recent && c.recent.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Recent Sessions
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {c.recent.map((s, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-slate-50 rounded-xl flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">{s.sessionDate}</p>
                          {s.topic && <p className="text-[10px] text-slate-400 truncate max-w-[160px]">{s.topic}</p>}
                        </div>

                        <span
                          className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                            s.status === 'Present'
                              ? 'bg-emerald-100 text-emerald-800'
                              : s.status === 'Late'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
