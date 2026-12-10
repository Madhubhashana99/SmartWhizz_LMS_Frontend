import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/client';
import { GraduationCap, Plus, Upload, Save, CheckCircle } from 'lucide-react';

export const ExamsManagementPage: React.FC = () => {
  const [exams, setExams] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>('');

  const [results, setResults] = useState<any[]>([]);
  const [examDetail, setExamDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // New Exam modal
  const [examModal, setExamModal] = useState(false);
  const [classId, setClassId] = useState('');
  const [title, setTitle] = useState('');
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [maxMarks, setMaxMarks] = useState(100);

  // CSV Import modal
  const [csvModal, setCsvModal] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [previewing, setPreviewing] = useState(false);

  const fetchExams = () => {
    Promise.all([
      apiClient<any[]>('/api/v1/exams'),
      apiClient<any[]>('/api/v1/classes'),
    ]).then(([eList, cList]) => {
      setExams(eList);
      setClasses(cList);
      if (cList.length > 0 && !classId) setClassId(cList[0].id);
      if (eList.length > 0 && !selectedExamId) setSelectedExamId(eList[0].id);
    });
  };

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (!selectedExamId) return;
    setLoading(true);
    apiClient(`/api/v1/exams/${selectedExamId}/results`)
      .then((data) => {
        setExamDetail(data);
        setResults(data.results || []);
      })
      .finally(() => setLoading(false));
  }, [selectedExamId]);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiClient<any>('/api/v1/exams', {
        method: 'POST',
        body: JSON.stringify({
          classId,
          title,
          examDate,
          maxMarks: Number(maxMarks),
        }),
      });
      setExamModal(false);
      setTitle('');
      fetchExams();
      setSelectedExamId(res.id);
    } catch (err: any) {
      alert(err.message || 'Failed to create exam');
    }
  };

  const handleSaveMarks = async () => {
    if (!selectedExamId) return;
    setSaving(true);
    try {
      await apiClient(`/api/v1/exams/${selectedExamId}/results`, {
        method: 'PUT',
        body: JSON.stringify(
          results.map((r) => ({
            studentId: r.studentId,
            marks: r.marks !== '' && r.marks !== null ? Number(r.marks) : null,
            remarks: r.remarks,
          }))
        ),
      });
      alert('Marks saved successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to save marks');
    } finally {
      setSaving(false);
    }
  };

  const updateMark = (studentId: string, val: string) => {
    setResults((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, marks: val } : r))
    );
  };

  const updateRemark = (studentId: string, val: string) => {
    setResults((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, remarks: val } : r))
    );
  };

  const handlePreviewCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile || !selectedExamId) return;
    setPreviewing(true);
    try {
      const formData = new FormData();
      formData.append('file', csvFile);

      const res = await apiClient<any>(`/api/v1/exams/${selectedExamId}/results/import/preview`, {
        method: 'POST',
        body: formData,
      });

      setPreviewRows(res.validRows || []);
    } catch (err: any) {
      alert(err.message || 'Failed to preview CSV');
    } finally {
      setPreviewing(false);
    }
  };

  const handleCommitCsv = async () => {
    if (!selectedExamId) return;
    try {
      await apiClient(`/api/v1/exams/${selectedExamId}/results/import/commit`, {
        method: 'POST',
        body: JSON.stringify(previewRows),
      });
      alert('Marks imported successfully!');
      setCsvModal(false);
      setPreviewRows([]);
      // Reload results
      apiClient(`/api/v1/exams/${selectedExamId}/results`).then((data) => {
        setExamDetail(data);
        setResults(data.results || []);
      });
    } catch (err: any) {
      alert(err.message || 'Import failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Exams & Term Marks</h1>
          <p className="text-sm text-slate-500">Record formal exam marks, compute ranks/averages, and import marksheets.</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCsvModal(true)}
            disabled={!selectedExamId}
            className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
          >
            <Upload className="h-4 w-4 mr-1.5" />
            CSV Marksheet
          </button>
          <button
            onClick={() => setExamModal(true)}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 shadow-sm"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            New Exam
          </button>
        </div>
      </div>

      {/* Select Exam Dropdown */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <label className="text-xs font-bold text-slate-500 uppercase">Select Exam:</label>
          <select
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="px-3.5 py-2 border rounded-xl text-sm font-semibold text-slate-800 bg-slate-50 focus:outline-none"
          >
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.className} - {ex.title} ({ex.examDate})
              </option>
            ))}
          </select>
        </div>

        {examDetail && (
          <div className="flex items-center space-x-4 text-xs font-medium text-slate-500">
            <span>Average: <strong className="text-slate-900">{examDetail.averageMarks}</strong></span>
            <span>Highest: <strong className="text-emerald-600">{examDetail.highestMarks}</strong></span>
            <span>Max Marks: <strong className="text-slate-900">{examDetail.maxMarks}</strong></span>
          </div>
        )}
      </div>

      {/* Marks Entry Grid */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Marksheet Entry</h3>
          <button
            onClick={handleSaveMarks}
            disabled={saving || results.length === 0}
            className="inline-flex items-center px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5 mr-1.5" />
            {saving ? 'Saving...' : 'Save Marks'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Student Name</th>
                <th className="px-5 py-3 w-32">Marks ({examDetail?.maxMarks ?? 100})</th>
                <th className="px-5 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.map((r) => (
                <tr key={r.studentId} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-indigo-600">{r.studentCode}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{r.studentName}</td>
                  <td className="px-5 py-3">
                    <input
                      type="number"
                      step="0.5"
                      max={examDetail?.maxMarks ?? 100}
                      value={r.marks ?? ''}
                      onChange={(e) => updateMark(r.studentId, e.target.value)}
                      placeholder="e.g. 85"
                      className="w-24 px-3 py-1.5 border rounded-lg text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="text"
                      value={r.remarks ?? ''}
                      onChange={(e) => updateRemark(r.studentId, e.target.value)}
                      placeholder="Optional feedback"
                      className="w-full px-3 py-1.5 border rounded-lg text-xs focus:outline-none"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Exam Modal */}
      {examModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Create New Exam</h3>
            <form onSubmit={handleCreateExam} className="space-y-3">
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
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Exam Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 1st Term Assessment"
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Max Marks *</label>
                  <input
                    type="number"
                    required
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setExamModal(false)}
                  className="px-4 py-2 text-sm rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Create Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {csvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Import Exam Marks (CSV)</h3>
            <p className="text-xs text-slate-500">
              Columns: <code className="bg-slate-100 px-1 py-0.5 rounded">student_code, marks, remarks</code>
            </p>

            <form onSubmit={handlePreviewCsv} className="flex items-center space-x-3">
              <input
                type="file"
                accept=".csv"
                required
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                className="text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100"
              />
              <button
                type="submit"
                disabled={previewing || !csvFile}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {previewing ? 'Parsing...' : 'Preview'}
              </button>
            </form>

            {previewRows.length > 0 && (
              <div className="space-y-3">
                <span className="text-xs font-semibold text-emerald-600">Parsed {previewRows.length} rows</span>
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCsvModal(false)}
                    className="px-4 py-2 text-sm rounded-xl text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCommitCsv}
                    className="px-5 py-2 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    Commit Marks
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
