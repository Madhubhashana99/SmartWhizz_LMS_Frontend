import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/client';
import { StudentItem } from '@/api/types';
import { Users, Plus, Upload, Search, CheckCircle, XCircle, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

export const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // New Student modal
  const [createModal, setCreateModal] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [school, setSchool] = useState('');
  const [grade, setGrade] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [saving, setSaving] = useState(false);

  // CSV Import modal
  const [importModal, setImportModal] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [previewing, setPreviewing] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const fetchStudents = () => {
    setLoading(true);
    apiClient<{ items: StudentItem[]; total: number }>(
      `/api/v1/students?search=${encodeURIComponent(search)}&page=${page}&pageSize=20`
    )
      .then((data) => {
        setStudents(data.items);
        setTotal(data.total);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStudents();
  }, [page, search]);

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiClient('/api/v1/students', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          phone,
          email: email || undefined,
          school,
          grade,
          guardianName,
          guardianPhone,
        }),
      });
      setCreateModal(false);
      setFullName('');
      setPhone('');
      fetchStudents();
    } catch (err: any) {
      alert(err.message || 'Failed to create student');
    } finally {
      setSaving(false);
    }
  };

  const handlePreviewCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) return;
    setPreviewing(true);
    try {
      const formData = new FormData();
      formData.append('file', csvFile);

      const res = await apiClient<any>('/api/v1/students/import/preview', {
        method: 'POST',
        body: formData,
      });

      setPreviewRows(res.validRows || []);
      setImportErrors(res.errors || []);
    } catch (err: any) {
      alert(err.message || 'Failed to parse CSV');
    } finally {
      setPreviewing(false);
    }
  };

  const handleCommitCsv = async () => {
    setCommitting(true);
    try {
      const res = await apiClient<any>('/api/v1/students/import/commit', {
        method: 'POST',
        body: JSON.stringify(previewRows),
      });
      alert(`Successfully imported ${res.createdCount} students.`);
      setImportModal(false);
      setCsvFile(null);
      setPreviewRows([]);
      fetchStudents();
    } catch (err: any) {
      alert(err.message || 'Failed to commit import');
    } finally {
      setCommitting(false);
    }
  };

  const handleApproveStudent = async (userId: string, name: string) => {
    setApprovingId(userId);
    try {
      await apiClient(`/api/v1/users/${userId}/approve`, {
        method: 'PATCH',
      });
      setStudents((prev) =>
        prev.map((s) => (s.userId === userId ? { ...s, status: 'Active' } : s))
      );
      fetchStudents();
    } catch (err: any) {
      alert(err.message || 'Failed to approve student');
    } finally {
      setApprovingId(null);
    }
  };

  const handleRejectStudent = async (userId: string, name: string) => {
    setRejectingId(userId);
    try {
      await apiClient(`/api/v1/users/${userId}/reject`, {
        method: 'PATCH',
      });
      setStudents((prev) =>
        prev.map((s) => (s.userId === userId ? { ...s, status: 'Inactive' } : s))
      );
      fetchStudents();
    } catch (err: any) {
      alert(err.message || 'Failed to reject student');
    } finally {
      setRejectingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Student Directory</h1>
          <p className="text-sm text-slate-500">Total registered students: {total}</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setImportModal(true)}
            className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
          >
            <Upload className="h-4 w-4 mr-1.5" />
            CSV Import
          </button>
          <button
            onClick={() => setCreateModal(true)}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-700 shadow-sm shadow-indigo-600/30 transition-colors"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Student
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center bg-white px-4 py-2.5 rounded-xl border border-slate-200/80 shadow-sm max-w-md">
        <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by code, name, phone..."
          className="w-full text-sm bg-transparent border-none focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Student Name</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Grade & School</th>
                <th className="px-5 py-3">Guardian</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s.userId} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-indigo-600">{s.studentCode}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{s.fullName}</td>
                  <td className="px-5 py-3 text-xs">
                    <div>{s.phoneNumber || '-'}</div>
                    <div className="text-slate-400">{s.email || ''}</div>
                  </td>
                  <td className="px-5 py-3 text-xs">
                    <span className="font-semibold text-slate-800">{s.grade || '-'}</span>
                    <span className="block text-slate-400">{s.school || ''}</span>
                  </td>
                  <td className="px-5 py-3 text-xs">
                    <span className="font-medium text-slate-800">{s.guardianName || '-'}</span>
                    <span className="block text-slate-400">{s.guardianPhone || ''}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${s.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : s.status === 'Inactive'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {s.status?.toLowerCase() === 'pending' ? (
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleApproveStudent(s.userId, s.fullName)}
                          disabled={approvingId === s.userId || rejectingId === s.userId}
                          title="Approve Student"
                          className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-sm shadow-emerald-600/20 transition-all disabled:opacity-50"
                        >
                          <CheckCircle className="h-3.5 w-3.5 mr-1" />
                          {approvingId === s.userId ? 'Approving...' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleRejectStudent(s.userId, s.fullName)}
                          disabled={approvingId === s.userId || rejectingId === s.userId}
                          title="Reject Student"
                          className="inline-flex items-center px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shadow-sm shadow-rose-600/20 transition-all disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1" />
                          {rejectingId === s.userId ? 'Rejecting...' : 'Reject'}
                        </button>
                      </div>
                    ) : (
                      <span className={`text-xs font-medium ${s.status === 'Active' ? 'text-emerald-600' : 'text-slate-400'
                        }`}>
                        {s.status === 'Active' ? 'Approved' : 'Rejected'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Showing page {page} of {Math.ceil(total / 20) || 1}</span>
          <div className="flex space-x-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-2.5 py-1.5 border rounded-lg hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              disabled={page >= Math.ceil(total / 20)}
              onClick={() => setPage(page + 1)}
              className="px-2.5 py-1.5 border rounded-lg hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Student Modal */}
      {createModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Add New Student</h3>
            <form onSubmit={handleCreateStudent} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Nimal Silva"
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="07XXXXXXXX"
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Grade</label>
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder="e.g. Grade 13"
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">School</label>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="e.g. Ananda College"
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Guardian Name</label>
                  <input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Guardian Phone</label>
                  <input
                    type="text"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    placeholder="07XXXXXXXX"
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateModal(false)}
                  className="px-4 py-2 text-sm rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {importModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Bulk Import Students (CSV)</h3>
            <p className="text-xs text-slate-500">
              Columns expected: <code className="bg-slate-100 px-1 py-0.5 rounded">full_name, phone, email, grade, school, guardian_name, guardian_phone</code>
            </p>

            <form onSubmit={handlePreviewCsv} className="flex items-center space-x-3">
              <input
                type="file"
                accept=".csv"
                required
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                className="text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:font-semibold"
              />
              <button
                type="submit"
                disabled={previewing || !csvFile}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 shrink-0"
              >
                {previewing ? 'Parsing...' : 'Preview Rows'}
              </button>
            </form>

            {previewRows.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-emerald-600">Parsed {previewRows.length} valid rows</span>
                  {importErrors.length > 0 && (
                    <span className="text-red-500">{importErrors.length} errors found</span>
                  )}
                </div>

                <div className="max-h-48 overflow-y-auto border rounded-xl divide-y text-xs">
                  {previewRows.slice(0, 5).map((r, i) => (
                    <div key={i} className="p-2 flex justify-between">
                      <span className="font-medium text-slate-900">{r.fullName}</span>
                      <span className="text-slate-500">{r.phone} • {r.grade}</span>
                    </div>
                  ))}
                  {previewRows.length > 5 && (
                    <div className="p-2 text-center text-slate-400">... and {previewRows.length - 5} more rows</div>
                  )}
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setImportModal(false)}
                    className="px-4 py-2 text-sm rounded-xl text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCommitCsv}
                    disabled={committing}
                    className="px-5 py-2 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {committing ? 'Importing...' : `Commit Import (${previewRows.length} students)`}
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

