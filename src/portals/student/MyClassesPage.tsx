import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { BookOpen, User, Calendar, Clock, MapPin, ArrowRight } from 'lucide-react';

interface MyClass {
  classId: string;
  className: string;
  subject: string;
  grade?: string;
  teacherName: string;
  scheduleText?: string;
  monthlyFee: number;
  joinedAt: string;
  schedules?: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    location?: string;
  }[];
}

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MyClassesPage: React.FC = () => {
  const [classes, setClasses] = useState<MyClass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient<MyClass[]>('/api/v1/me/classes')
      .then((res) => setClasses(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">My Classes</h1>
          <p className="text-xs text-slate-500 mt-0.5">Enrolled courses and class schedules</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full">
          {classes.length} Enrolled
        </span>
      </div>

      {classes.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
          <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No active classes found</p>
          <p className="text-xs text-slate-400 mt-1">Please contact your teacher or administrator to be enrolled.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classes.map((c) => (
            <div
              key={c.classId}
              className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                      {c.subject}
                    </span>
                    <h3 className="font-bold text-base text-slate-900 mt-2">{c.className}</h3>
                    {c.grade && <p className="text-xs text-slate-500 font-medium">Grade {c.grade}</p>}
                  </div>
                  <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg">
                    LKR {c.monthlyFee?.toLocaleString()}/mo
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-slate-400" />
                    <span className="font-medium text-slate-800">{c.teacherName}</span>
                  </div>

                  {c.scheduleText && (
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span>{c.scheduleText}</span>
                    </div>
                  )}

                  {c.schedules && c.schedules.length > 0 && (
                    <div className="space-y-1 pt-1">
                      {c.schedules.map((s, idx) => (
                        <div key={idx} className="flex items-center space-x-2 text-[11px] text-slate-500">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>
                            {dayNames[s.dayOfWeek % 7]} {s.startTime} - {s.endTime}
                            {s.location ? ` (${s.location})` : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Joined {new Date(c.joinedAt).toLocaleDateString()}
                </span>
                <Link
                  to={`/student/classes/${c.classId}`}
                  className="inline-flex items-center space-x-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                >
                  <span>View Content</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
