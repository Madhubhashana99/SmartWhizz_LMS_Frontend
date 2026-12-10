import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { CheckSquare, Save, CheckCircle2, UserX, Clock, ChevronDown } from 'lucide-react';

interface AttendanceRecord {
  studentId: string;
  studentCode: string;
  fullName: string;
  status: 'Present' | 'Absent' | 'Late';
}

export const AttendanceSheetPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialSessionId = searchParams.get('sessionId') || '';

  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>(initialSessionId);

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    apiClient<any[]>('/api/v1/classes')
      .then((data) => {
        setClasses(data);
        if (data.length > 0 && !selectedClassId) {
          setSelectedClassId(data[0].id);
        }
      });
  }, []);

  useEffect(() => {
    if (!selectedClassId) return;
    apiClient<any[]>(`/api/v1/classes/${selectedClassId}/sessions`)
      .then((data) => {
        setSessions(data);
        if (data.length > 0 && !selectedSessionId) {
          setSelectedSessionId(data[0].id);
        }
      });
  }, [selectedClassId]);

  useEffect(() => {
    if (!selectedSessionId) return;
    setLoading(true);
    setSavedSuccess(false);
    apiClient<AttendanceRecord[]>(`/api/v1/sessions/${selectedSessionId}/attendance`)
      .then((data) => setRecords(data))
      .finally(() => setLoading(false));
  }, [selectedSessionId]);

  const setStatus = (studentId: string, status: 'Present' | 'Absent' | 'Late') => {
    setRecords((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, status } : r))
    );
  };

  const markAll = (status: 'Present' | 'Absent' | 'Late') => {
    setRecords((prev) => prev.map((r) => ({ ...r, status })));
  };

  const handleSave = async () => {
    if (!selectedSessionId) return;
    setSaving(true);
    try {
      await apiClient(`/api/v1/sessions/${selectedSessionId}/attendance`, {
        method: 'PUT',
        body: JSON.stringify({
          records: records.map((r) => ({
            studentId: r.studentId,
            status: r.status,
          })),
        }),
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const presentCount = records.filter((r) => r.status === 'Present').length;
  const absentCount = records.filter((r) => r.status === 'Absent').length;
  const lateCount = records.filter((r) => r.status === 'Late').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Attendance Sheet</h1>
          <p className="text-sm text-slate-500">Fast marking with keyboard shortcuts (P/A/L). Parents of absent students are notified automatically.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || records.length === 0}
          className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 shadow-md shadow-indigo-600/30 disabled:opacity-50 transition-colors"
        >
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Saving...' : 'Save Attendance'}
        </button>
      </div>

      {/* Selectors Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Class</label>
            <select
              value={selectedClassId}
              onChange={(e) => {
                setSelectedClassId(e.target.value);
                setSelectedSessionId('');
              }}
              className="px-3 py-2 border rounded-xl text-sm font-semibold text-slate-800 bg-slate-50 focus:outline-none"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Session Date</label>
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="px-3 py-2 border rounded-xl text-sm font-semibold text-slate-800 bg-slate-50 focus:outline-none"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>{s.sessionDate} {s.topic ? `(${s.topic})` : ''}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Bulk Actions */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => markAll('Present')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
          >
            Mark All Present
          </button>
          <button
            onClick={() => markAll('Absent')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
          >
            Mark All Absent
          </button>
        </div>
      </div>

      {/* Summary Pills */}
      <div className="flex space-x-4 text-xs font-semibold">
        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          Present: {presentCount}
        </span>
        <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
          Absent: {absentCount}
        </span>
        <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
          Late: {lateCount}
        </span>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 text-emerald-700 text-sm font-medium rounded-xl border border-emerald-200 flex items-center">
          <CheckCircle2 className="h-4 w-4 mr-2" />
          Attendance records saved successfully!
        </div>
      )}

      {/* Roster Sheet */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading attendance roster...</div>
        ) : records.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {records.map((r, idx) => (
              <div
                key={r.studentId}
                className="p-3.5 px-5 flex items-center justify-between hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-xs font-mono text-slate-400 w-6">{idx + 1}.</span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{r.fullName}</p>
                    <span className="text-xs font-mono text-indigo-600">{r.studentCode}</span>
                  </div>
                </div>

                {/* 3-State Toggle Pill */}
                <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setStatus(r.studentId, 'Present')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      r.status === 'Present'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Present (P)
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(r.studentId, 'Late')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      r.status === 'Late'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Late (L)
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(r.studentId, 'Absent')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      r.status === 'Absent'
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Absent (A)
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400">No enrolled students for this class.</div>
        )}
      </div>
    </div>
  );
};

