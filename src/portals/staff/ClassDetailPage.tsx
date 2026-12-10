import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { BookOpen, Users, FileText, CheckSquare, Plus, Upload, Trash2, Eye, EyeOff } from 'lucide-react';

export const ClassDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [classInfo, setClassInfo] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'roster' | 'materials' | 'sessions'>('roster');
  const [students, setStudents] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload material modal
  const [materialModal, setMaterialModal] = useState(false);
  const [matTitle, setMatTitle] = useState('');
  const [matTopic, setMatTopic] = useState('');
  const [matType, setMatType] = useState<'File' | 'Link'>('File');
  const [matFile, setMatFile] = useState<File | null>(null);
  const [matUrl, setMatUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  // New session modal
  const [sessionModal, setSessionModal] = useState(false);
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [sessionTopic, setSessionTopic] = useState('');
  const [repeatWeeks, setRepeatWeeks] = useState(1);

  const loadData = () => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      apiClient(`/api/v1/classes/${id}`),
      apiClient(`/api/v1/classes/${id}/students`),
      apiClient(`/api/v1/classes/${id}/materials`),
      apiClient(`/api/v1/classes/${id}/sessions`),
    ])
      .then(([cls, stds, mats, sess]) => {
        setClassInfo(cls);
        setStudents(stds);
        setMaterials(mats);
        setSessions(sess);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', matTitle);
      formData.append('type', matType);
      formData.append('topic', matTopic);
      if (matType === 'File' && matFile) formData.append('file', matFile);
      if (matType === 'Link') formData.append('url', matUrl);

      await apiClient(`/api/v1/classes/${id}/materials`, {
        method: 'POST',
        body: formData,
      });

      setMaterialModal(false);
      setMatTitle('');
      setMatFile(null);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      await apiClient(`/api/v1/classes/${id}/sessions`, {
        method: 'POST',
        body: JSON.stringify({
          sessionDate,
          topic: sessionTopic,
          repeatWeeks: Number(repeatWeeks),
        }),
      });
      setSessionModal(false);
      setSessionTopic('');
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to create session');
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-7 w-7 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!classInfo) return <div>Class not found.</div>;

  return (
    <div className="space-y-6">
      {/* Class Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                {classInfo.medium} Medium
              </span>
              <span className="text-xs text-slate-500">{classInfo.subject}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">{classInfo.name}</h1>
            <p className="text-sm text-slate-500 mt-0.5">Teacher: {classInfo.teacherName}</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-slate-900">
              LKR {classInfo.monthlyFee?.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 block">per month</span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex space-x-4 border-b border-slate-200 mt-6">
          <button
            onClick={() => setActiveTab('roster')}
            className={`pb-3 text-sm font-semibold flex items-center border-b-2 transition-colors ${
              activeTab === 'roster'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="h-4 w-4 mr-2" />
            Student Roster ({students.length})
          </button>
          <button
            onClick={() => setActiveTab('materials')}
            className={`pb-3 text-sm font-semibold flex items-center border-b-2 transition-colors ${
              activeTab === 'materials'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="h-4 w-4 mr-2" />
            Materials ({materials.length})
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={`pb-3 text-sm font-semibold flex items-center border-b-2 transition-colors ${
              activeTab === 'sessions'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <CheckSquare className="h-4 w-4 mr-2" />
            Sessions ({sessions.length})
          </button>
        </div>
      </div>

      {/* Tab: Roster */}
      {activeTab === 'roster' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Enrolled Students</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Enrolled On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.enrolmentId} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-700">{s.studentCode}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">{s.fullName}</td>
                    <td className="px-5 py-3">{s.phone || '-'}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                        s.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-400">
                      {s.joinedAt ? new Date(s.joinedAt).toLocaleDateString() : 'Pending'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Materials */}
      {activeTab === 'materials' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-900 text-sm">Course Materials</h3>
            <button
              onClick={() => setMaterialModal(true)}
              className="inline-flex items-center px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
            >
              <Upload className="h-3.5 w-3.5 mr-1.5" />
              Upload Material
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {materials.map((m) => (
              <div key={m.id} className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{m.title}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{m.topic || 'General'} • {m.type}</p>
                </div>
                <div className="flex items-center space-x-2">
                  {m.type === 'File' ? (
                    <a
                      href={`/api/v1/materials/${m.id}/download`}
                      className="px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Download
                    </a>
                  ) : (
                    <a
                      href={m.url}
                      className="px-2.5 py-1 text-xs font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open Link
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Sessions */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-900 text-sm">Class Sessions & Attendance</h3>
            <button
              onClick={() => setSessionModal(true)}
              className="inline-flex items-center px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Schedule Session
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
            {sessions.map((sess) => (
              <div key={sess.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{sess.sessionDate}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{sess.topic || 'Class Session'}</p>
                </div>
                <div className="flex items-center space-x-3 text-xs">
                  <span className="text-emerald-600 font-semibold">{sess.presentCount ?? 0} Present</span>
                  <span className="text-red-500 font-semibold">{sess.absentCount ?? 0} Absent</span>
                  <a
                    href={`/staff/attendance?sessionId=${sess.id}`}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100"
                  >
                    Attendance Sheet
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Material Modal */}
      {materialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Upload Course Material</h3>
            <form onSubmit={handleUploadMaterial} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="e.g. Unit 1 Notes"
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Topic / Chapter</label>
                <input
                  type="text"
                  value={matTopic}
                  onChange={(e) => setMatTopic(e.target.value)}
                  placeholder="e.g. Thermodynamics"
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              <div className="flex space-x-4">
                <label className="flex items-center space-x-2 text-sm">
                  <input
                    type="radio"
                    checked={matType === 'File'}
                    onChange={() => setMatType('File')}
                  />
                  <span>Upload File</span>
                </label>
                <label className="flex items-center space-x-2 text-sm">
                  <input
                    type="radio"
                    checked={matType === 'Link'}
                    onChange={() => setMatType('Link')}
                  />
                  <span>External URL / Video Link</span>
                </label>
              </div>

              {matType === 'File' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">File (PDF, Docx, etc.)</label>
                  <input
                    type="file"
                    required
                    onChange={(e) => setMatFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-semibold"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">URL</label>
                  <input
                    type="url"
                    required
                    value={matUrl}
                    onChange={(e) => setMatUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setMaterialModal(false)}
                  className="px-4 py-2 text-sm rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Save Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Session Modal */}
      {sessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Schedule Session</h3>
            <form onSubmit={handleCreateSession} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Topic</label>
                <input
                  type="text"
                  value={sessionTopic}
                  onChange={(e) => setSessionTopic(e.target.value)}
                  placeholder="e.g. Revision & Questions"
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Repeat for weeks</label>
                <select
                  value={repeatWeeks}
                  onChange={(e) => setRepeatWeeks(Number(e.target.value))}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                >
                  <option value={1}>1 week (Single session)</option>
                  <option value={4}>4 weeks</option>
                  <option value={8}>8 weeks</option>
                  <option value={12}>12 weeks</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setSessionModal(false)}
                  className="px-4 py-2 text-sm rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

