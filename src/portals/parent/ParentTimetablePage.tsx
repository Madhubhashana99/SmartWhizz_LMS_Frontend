import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { ChildItem } from '@/api/types';
import { Calendar, Clock, MapPin, User } from 'lucide-react';

interface ScheduleEntry {
  classId: string;
  className: string;
  teacherName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  location?: string;
}

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const ParentTimetablePage: React.FC = () => {
  const { childId, child } = useOutletContext<{ childId: string; child?: ChildItem }>();
  const [schedules, setSchedules] = useState<ScheduleEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!childId) return;

    setLoading(true);
    apiClient<ScheduleEntry[]>(`/api/v1/children/${childId}/timetable`)
      .then((data) => setSchedules(data))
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

  // Group schedules by day of week (1 = Monday ... 6 = Saturday, 0 = Sunday)
  const grouped: Record<number, ScheduleEntry[]> = {};
  for (let d = 1; d <= 6; d++) grouped[d] = [];
  grouped[0] = [];

  schedules.forEach((s) => {
    const day = s.dayOfWeek % 7;
    if (!grouped[day]) grouped[day] = [];
    grouped[day].push(s);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">Class Timetable</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Weekly class schedules for {child?.fullName || 'Child'}
        </p>
      </div>

      {schedules.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
          <Calendar className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No scheduled sessions found</p>
          <p className="text-xs text-slate-400 mt-1">Class schedule times will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5, 6, 0].map((dayIndex) => {
            const daySchedules = grouped[dayIndex];
            if (!daySchedules || daySchedules.length === 0) return null;

            return (
              <div
                key={dayIndex}
                className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-3"
              >
                <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
                  <Calendar className="h-4 w-4 text-emerald-600" />
                  <h3 className="font-bold text-sm text-slate-900">{dayNames[dayIndex]}</h3>
                  <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                    {daySchedules.length} {daySchedules.length === 1 ? 'class' : 'classes'}
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {daySchedules.map((s, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-xs text-slate-900">{s.className}</h4>
                        <div className="flex items-center space-x-2 text-[11px] text-slate-500 mt-0.5">
                          <span className="flex items-center">
                            <User className="h-3 w-3 mr-1 text-slate-400" />
                            {s.teacherName}
                          </span>
                          {s.location && (
                            <span className="flex items-center">
                              <MapPin className="h-3 w-3 mr-1 text-slate-400" />
                              {s.location}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                        <Clock className="h-3.5 w-3.5 mr-1 text-emerald-600" />
                        <span>{s.startTime} - {s.endTime}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
