import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/client';
import { ShieldAlert, RefreshCw } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchLogs = () => {
    setLoading(true);
    apiClient<{ items: any[]; total: number }>(`/api/v1/audit-logs?page=${page}&pageSize=30`)
      .then((data) => {
        setLogs(data.items);
        setTotal(data.total);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogs();
  }, [page]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Audit Logs</h1>
          <p className="text-sm text-slate-500">Immutable trace of financial, academic, and user status events.</p>
        </div>
        <button
          onClick={fetchLogs}
          className="p-2 border rounded-xl hover:bg-slate-50 text-slate-600"
          title="Refresh"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Timestamp (UTC)</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Entity</th>
                <th className="px-5 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3 text-slate-400">{new Date(l.createdAt).toLocaleString()}</td>
                  <td className="px-5 py-3 font-semibold text-indigo-700">{l.action}</td>
                  <td className="px-5 py-3 text-slate-700">{l.entity}</td>
                  <td className="px-5 py-3 text-slate-500 truncate max-w-xs">{l.metaJson || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
