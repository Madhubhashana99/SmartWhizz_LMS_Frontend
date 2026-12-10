import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '@/api/client';
import {
  FileText,
  ExternalLink,
  Download,
  HelpCircle,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  FileQuestion,
  Layers,
  ChevronRight,
} from 'lucide-react';

interface Material {
  id: string;
  title: string;
  description?: string;
  type: string;
  topic?: string;
  weekLabel?: string;
  createdAt: string;
}

interface Quiz {
  id: string;
  title: string;
  instructions?: string;
  durationMin: number;
  opensAt: string;
  closesAt: string;
  totalMarks: number;
  status: string;
  attempted?: boolean;
}

interface AttendanceSession {
  sessionDate: string;
  status: string;
  topic?: string;
}

export const ClassContentPage: React.FC = () => {
  const { id: classId } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'materials' | 'quizzes' | 'attendance'>('materials');
  const [loading, setLoading] = useState(true);
  const [classInfo, setClassInfo] = useState<any>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attendance, setAttendance] = useState<{ percentage: number; sessions: AttendanceSession[] }>({
    percentage: 100,
    sessions: [],
  });

  useEffect(() => {
    if (!classId) return;

    setLoading(true);
    Promise.all([
      apiClient<any>(`/api/v1/classes/${classId}`),
      apiClient<Material[]>(`/api/v1/classes/${classId}/materials`),
      apiClient<Quiz[]>(`/api/v1/classes/${classId}/quizzes`),
      apiClient<any[]>('/api/v1/me/attendance'),
    ])
      .then(([cls, mat, qz, attList]) => {
        setClassInfo(cls);
        setMaterials(mat);
        setQuizzes(qz);

        const thisClassAtt = attList.find((a: any) => a.classId === classId);
        if (thisClassAtt) {
          setAttendance({
            percentage: thisClassAtt.percentage,
            sessions: thisClassAtt.recent || [],
          });
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [classId]);

  const handleDownload = async (matId: string, title: string) => {
    try {
      const response = await fetch(`/api/v1/materials/${matId}/download`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token') || ''}`,
        },
      });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = title;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      alert('Could not download material. Please try again.');
    }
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
      {/* Back and Title Header */}
      <div>
        <Link
          to="/student/classes"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-indigo-600 mb-2 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to My Classes
        </Link>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                {classInfo?.subject}
              </span>
              {classInfo?.grade && (
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                  Grade {classInfo.grade}
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1">{classInfo?.name}</h1>
            <p className="text-xs text-slate-500 mt-0.5">Teacher: {classInfo?.teacherName}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-center">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider">Attendance</span>
              <span
                className={`text-base font-bold ${
                  attendance.percentage >= 80 ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {attendance.percentage}%
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-center">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider">Materials</span>
              <span className="text-base font-bold text-slate-800">{materials.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-xl px-2 shadow-sm">
        <button
          onClick={() => setActiveTab('materials')}
          className={`flex items-center space-x-2 py-3 px-4 text-xs font-bold border-b-2 transition-colors ${
            activeTab === 'materials'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Materials ({materials.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('quizzes')}
          className={`flex items-center space-x-2 py-3 px-4 text-xs font-bold border-b-2 transition-colors ${
            activeTab === 'quizzes'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileQuestion className="h-4 w-4" />
          <span>Quizzes ({quizzes.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center space-x-2 py-3 px-4 text-xs font-bold border-b-2 transition-colors ${
            activeTab === 'attendance'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>Attendance Log</span>
        </button>
      </div>

      {/* Tab: Materials */}
      {activeTab === 'materials' && (
        <div className="space-y-3">
          {materials.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
              <Layers className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-600">No materials published yet</p>
            </div>
          ) : (
            materials.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-start space-x-3">
                  <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">{m.title}</h4>
                    {m.description && <p className="text-[11px] text-slate-500 mt-0.5">{m.description}</p>}
                    <div className="flex items-center space-x-2 mt-1">
                      {m.topic && (
                        <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          {m.topic}
                        </span>
                      )}
                      {m.weekLabel && (
                        <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          {m.weekLabel}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">
                        {new Date(m.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    onClick={() => handleDownload(m.id, m.title)}
                    className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors flex items-center space-x-1 text-xs font-semibold"
                  >
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">Download</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab: Quizzes */}
      {activeTab === 'quizzes' && (
        <div className="space-y-3">
          {quizzes.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
              <FileQuestion className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-600">No quizzes available for this class</p>
            </div>
          ) : (
            quizzes.map((q) => {
              const now = new Date();
              const open = new Date(q.opensAt) <= now && now <= new Date(q.closesAt);
              const closed = now > new Date(q.closesAt);

              return (
                <div
                  key={q.id}
                  className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between hover:bg-slate-50/50 transition-colors"
                >
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">{q.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Duration: {q.durationMin} mins • Total Marks: {q.totalMarks}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Closes: {new Date(q.closesAt).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    {q.attempted ? (
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                        Completed
                      </span>
                    ) : closed ? (
                      <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                        Closed
                      </span>
                    ) : open ? (
                      <Link
                        to={`/student/quiz/${q.id}`}
                        className="px-3.5 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors inline-block"
                      >
                        Start Quiz
                      </Link>
                    ) : (
                      <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg">
                        Opens Soon
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab: Attendance */}
      {activeTab === 'attendance' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900">Attendance Log</h3>
            <span className="text-xs font-semibold text-slate-500">Overall: {attendance.percentage}%</span>
          </div>

          {attendance.sessions.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No attendance sessions recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {attendance.sessions.map((s, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-xs text-slate-800">{s.sessionDate}</p>
                    {s.topic && <p className="text-[11px] text-slate-400">{s.topic}</p>}
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      s.status === 'Present'
                        ? 'bg-emerald-50 text-emerald-700'
                        : s.status === 'Late'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
