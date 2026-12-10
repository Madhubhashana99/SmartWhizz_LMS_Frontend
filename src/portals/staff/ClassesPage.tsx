import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { ClassItem } from '@/api/types';
import { BookOpen, Plus, Search, Calendar, Users, DollarSign, ChevronRight } from 'lucide-react';

export const ClassesPage: React.FC = () => {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // New class modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState('');
  const [medium, setMedium] = useState('English');
  const [monthlyFee, setMonthlyFee] = useState(2500);
  const [capacity, setCapacity] = useState(50);
  const [creating, setCreating] = useState(false);

  const fetchClasses = () => {
    setLoading(true);
    apiClient<ClassItem[]>(`/api/v1/classes?search=${encodeURIComponent(search)}`)
      .then((data) => setClasses(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchClasses();
  }, [search]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiClient('/api/v1/classes', {
        method: 'POST',
        body: JSON.stringify({
          name,
          subject,
          grade,
          medium,
          monthlyFee: Number(monthlyFee),
          capacity: Number(capacity),
          startsOn: new Date().toISOString().split('T')[0],
        }),
      });
      setModalOpen(false);
      setName('');
      setSubject('');
      fetchClasses();
    } catch (err: any) {
      alert(err.message || 'Failed to create class');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Classes & Batches</h1>
          <p className="text-sm text-slate-500">Manage course schedules, student rosters, materials, and fees</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition-colors"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Create New Class
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex items-center bg-white px-4 py-2.5 rounded-xl border border-slate-200/80 shadow-sm max-w-md">
        <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by class name or subject..."
          className="w-full text-sm bg-transparent border-none focus:outline-none placeholder-slate-400"
        />
      </div>

      {/* Classes Grid */}
      {loading ? (
        <div className="flex justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : classes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {classes.map((c) => (
            <Link
              key={c.id}
              to={`/staff/classes/${c.id}`}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {c.medium} Medium
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    LKR {c.monthlyFee.toLocaleString()}/mo
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 leading-snug">{c.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{c.subject} {c.grade ? `• ${c.grade}` : ''}</p>
                <p className="text-xs text-slate-600 font-medium mt-2">Teacher: {c.teacherName}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center space-x-3">
                  <span className="flex items-center">
                    <Users className="h-3.5 w-3.5 mr-1 text-slate-400" />
                    {c.enrolmentCount ?? 0} Students
                  </span>
                </div>
                <span className="text-indigo-600 font-semibold flex items-center">
                  Manage <ChevronRight className="h-4 w-4 ml-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-700">No classes found</h3>
          <p className="text-xs text-slate-400 mt-1">Get started by creating your first institute class.</p>
        </div>
      )}

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Create New Class</h2>
            <form onSubmit={handleCreateClass} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Class Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. 2026 A/L Physics Theory"
                  className="w-full px-3.5 py-2 border rounded-xl text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Subject *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Physics"
                    className="w-full px-3.5 py-2 border rounded-xl text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Grade</label>
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder="e.g. Grade 12"
                    className="w-full px-3.5 py-2 border rounded-xl text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Medium</label>
                  <select
                    value={medium}
                    onChange={(e) => setMedium(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm focus:border-indigo-600 focus:outline-none"
                  >
                    <option value="English">English</option>
                    <option value="Sinhala">Sinhala</option>
                    <option value="Tamil">Tamil</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Monthly Fee</label>
                  <input
                    type="number"
                    required
                    value={monthlyFee}
                    onChange={(e) => setMonthlyFee(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Capacity</label>
                  <input
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl text-sm focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {creating ? 'Saving...' : 'Create Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

