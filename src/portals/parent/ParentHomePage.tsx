import React, { useEffect, useState } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { ChildItem } from '@/api/types';
import {
  CreditCard,
  CheckSquare,
  Award,
  BookOpen,
  Calendar,
  AlertCircle,
  ArrowRight,
  UserCheck,
} from 'lucide-react';

export const ParentHomePage: React.FC = () => {
  const { childId, child } = useOutletContext<{ childId: string; child?: ChildItem }>();
  const [data, setData] = useState<any>(null);
  const [attendanceSummary, setAttendanceSummary] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!childId) return;

    setLoading(true);
    Promise.all([
      apiClient(`/api/v1/children/${childId}/dashboard`),
      apiClient<any[]>(`/api/v1/children/${childId}/attendance`),
    ])
      .then(([dash, att]) => {
        setData(dash);
        setAttendanceSummary(att);
      })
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

  // Calculate overall attendance
  const totalSessions = attendanceSummary.reduce((acc, c) => acc + (c.totalSessions || 0), 0);
  const totalAttended = attendanceSummary.reduce((acc, c) => acc + (c.present || 0) + (c.late || 0), 0);
  const overallPct = totalSessions > 0 ? Math.round((totalAttended / totalSessions) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Student Overview Header Card */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-6 text-white shadow-lg shadow-emerald-700/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-emerald-100 uppercase tracking-wider block">
              Viewing Student Record
            </span>
            <h1 className="text-2xl font-black mt-1 tracking-tight">
              {data?.fullName || child?.fullName}
            </h1>
            <div className="flex items-center space-x-3 text-xs text-emerald-100 mt-1">
              <span className="font-mono bg-white/20 px-2 py-0.5 rounded font-bold">
                {data?.studentCode || child?.studentCode}
              </span>
              {(data?.grade || child?.grade) && <span>Grade {data?.grade || child?.grade}</span>}
              {(data?.school || child?.school) && <span>• {data?.school || child?.school}</span>}
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center space-x-4">
            <div>
              <span className="text-[10px] text-emerald-200 font-bold uppercase block">Attendance Rate</span>
              <span className="text-2xl font-black">{overallPct}%</span>
            </div>
            <div className="h-8 w-px bg-white/20"></div>
            <div>
              <span className="text-[10px] text-emerald-200 font-bold uppercase block">Pending Fees</span>
              <span className="text-2xl font-black">{data?.pendingFeesCount ?? 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Pending Fee Banner */}
      {data?.pendingFeesCount > 0 && (
        <div className="bg-amber-500 text-white rounded-2xl p-4 shadow-md shadow-amber-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-6 w-6 text-amber-100 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Outstanding Fees Detected</h4>
              <p className="text-xs text-amber-100">
                You have {data.pendingFeesCount} fee invoice(s) pending payment.
              </p>
            </div>
          </div>
          <Link
            to="/parent/fees"
            className="px-4 py-2 bg-white text-amber-900 rounded-xl text-xs font-bold hover:bg-amber-50 transition-colors shrink-0"
          >
            Review & Pay
          </Link>
        </div>
      )}

      {/* Quick Action Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link
          to="/parent/attendance"
          className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm hover:border-emerald-500 hover:shadow-md transition-all flex flex-col items-center text-center space-y-2"
        >
          <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckSquare className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Attendance</p>
            <p className="text-[10px] text-slate-400">Presence history</p>
          </div>
        </Link>

        <Link
          to="/parent/results"
          className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm hover:border-emerald-500 hover:shadow-md transition-all flex flex-col items-center text-center space-y-2"
        >
          <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Results</p>
            <p className="text-[10px] text-slate-400">Exam & quiz marks</p>
          </div>
        </Link>

        <Link
          to="/parent/fees"
          className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm hover:border-emerald-500 hover:shadow-md transition-all flex flex-col items-center text-center space-y-2"
        >
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Pay Fees</p>
            <p className="text-[10px] text-slate-400">Slips & receipts</p>
          </div>
        </Link>

        <Link
          to="/parent/timetable"
          className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm hover:border-emerald-500 hover:shadow-md transition-all flex flex-col items-center text-center space-y-2"
        >
          <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Timetable</p>
            <p className="text-[10px] text-slate-400">Weekly class times</p>
          </div>
        </Link>
      </div>

      {/* Enrolled Classes List */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 flex items-center">
            <BookOpen className="h-4 w-4 mr-2 text-emerald-600" />
            Enrolled Classes ({data?.enrolledClasses?.length || 0})
          </h3>
          <Link
            to="/parent/timetable"
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center"
          >
            <span>View Full Schedule</span>
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Link>
        </div>

        {data?.enrolledClasses?.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {data.enrolledClasses.map((c: any) => (
              <div key={c.classId} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{c.className}</h4>
                  <p className="text-[11px] text-slate-500">
                    {c.subject} • Teacher: <span className="text-slate-700 font-medium">{c.teacherName}</span>
                  </p>
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  Active
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-4">No active class enrolments found.</p>
        )}
      </div>
    </div>
  );
};
