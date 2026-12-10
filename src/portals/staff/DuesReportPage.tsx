import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/client';
import { Download, DollarSign, Filter, Search } from 'lucide-react';

export const DuesReportPage: React.FC = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [dues, setDues] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiClient<any[]>('/api/v1/classes').then((data) => {
      setClasses(data);
      if (data.length > 0) setSelectedClassId(data[0].id);
    });
  }, []);

  const fetchDues = () => {
    if (!selectedClassId) return;
    setLoading(true);
    apiClient<any[]>(`/api/v1/classes/${selectedClassId}/dues?month=${month}`)
      .then((data) => setDues(data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDues();
  }, [selectedClassId, month]);

  const totalOutstanding = dues.reduce((acc, d) => acc + d.amountDue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Outstanding Dues & Reports</h1>
          <p className="text-sm text-slate-500">Track pending fees, send reminders, and export CSV reports.</p>
        </div>
        <div className="flex items-center space-x-2">
          <a
            href={`/api/v1/reports/fees?classId=${selectedClassId}&month=${month}`}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 shadow-sm"
          >
            <Download className="h-4 w-4 mr-1.5" />
            Export Fees CSV
          </a>
          <a
            href={`/api/v1/reports/attendance?classId=${selectedClassId}`}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs hover:bg-slate-200"
          >
            <Download className="h-4 w-4 mr-1.5" />
            Attendance CSV
          </a>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Class</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3.5 py-2 border rounded-xl text-sm font-semibold text-slate-800 bg-slate-50 focus:outline-none"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Fee Month</label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="px-3.5 py-2 border rounded-xl text-sm font-semibold text-slate-800 bg-slate-50 focus:outline-none"
            />
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 text-right">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Total Outstanding</span>
          <span className="text-xl font-bold text-amber-800">LKR {totalOutstanding.toLocaleString()}</span>
        </div>
      </div>

      {/* Dues List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Student Name</th>
                <th className="px-5 py-3">Guardian Phone</th>
                <th className="px-5 py-3">Due Date</th>
                <th className="px-5 py-3">Amount Due</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dues.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-indigo-600">{d.studentCode}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{d.studentName}</td>
                  <td className="px-5 py-3 text-xs font-mono">{d.guardianPhone || '-'}</td>
                  <td className="px-5 py-3 text-xs">{d.dueDate}</td>
                  <td className="px-5 py-3 font-bold text-slate-900">LKR {d.amountDue.toLocaleString()}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                      d.status === 'Overdue' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {d.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {dues.length === 0 && !loading && (
          <div className="p-12 text-center text-slate-400">No outstanding dues for this month!</div>
        )}
      </div>
    </div>
  );
};
