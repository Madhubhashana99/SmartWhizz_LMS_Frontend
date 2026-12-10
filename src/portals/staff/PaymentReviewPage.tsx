import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/client';
import { PaymentQueueItem } from '@/api/types';
import { CreditCard, CheckCircle, XCircle, AlertTriangle, Eye, CheckSquare, RefreshCw } from 'lucide-react';

export const PaymentReviewPage: React.FC = () => {
  const [payments, setPayments] = useState<PaymentQueueItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [loading, setLoading] = useState(true);

  // Selected for bulk
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkApproving, setBulkApproving] = useState(false);

  // Preview slip modal
  const [previewPayment, setPreviewPayment] = useState<PaymentQueueItem | null>(null);

  // Reject dialog
  const [rejectingPayment, setRejectingPayment] = useState<PaymentQueueItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [submittingReject, setSubmittingReject] = useState(false);

  const fetchPayments = () => {
    setLoading(true);
    apiClient<{ items: PaymentQueueItem[]; total: number }>(
      `/api/v1/payments?status=${statusFilter}&page=${page}&pageSize=20`
    )
      .then((data) => {
        setPayments(data.items);
        setTotal(data.total);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPayments();
    setSelectedIds([]);
  }, [statusFilter, page]);

  const handleApprove = async (id: string) => {
    try {
      await apiClient(`/api/v1/payments/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ decision: 'approve' }),
      });
      fetchPayments();
      if (previewPayment?.id === id) setPreviewPayment(null);
    } catch (err: any) {
      alert(err.message || 'Approval failed');
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingPayment) return;
    setSubmittingReject(true);
    try {
      await apiClient(`/api/v1/payments/${rejectingPayment.id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ decision: 'reject', reason: rejectReason }),
      });
      setRejectingPayment(null);
      setRejectReason('');
      if (previewPayment?.id === rejectingPayment.id) setPreviewPayment(null);
      fetchPayments();
    } catch (err: any) {
      alert(err.message || 'Rejection failed');
    } finally {
      setSubmittingReject(false);
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return;
    setBulkApproving(true);
    try {
      const res = await apiClient<any>('/api/v1/payments/bulk-review', {
        method: 'POST',
        body: JSON.stringify(selectedIds),
      });
      alert(`Approved ${res.approvedCount} payment slips!`);
      fetchPayments();
      setSelectedIds([]);
    } catch (err: any) {
      alert(err.message || 'Bulk approval failed');
    } finally {
      setBulkApproving(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Payment Verification Queue</h1>
          <p className="text-sm text-slate-500">Review student & parent deposit slips and issue official receipts.</p>
        </div>
        {statusFilter === 'Pending' && selectedIds.length > 0 && (
          <button
            onClick={handleBulkApprove}
            disabled={bulkApproving}
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 shadow-sm shadow-emerald-600/30 transition-colors"
          >
            <CheckCircle className="h-4 w-4 mr-1.5" />
            {bulkApproving ? 'Approving...' : `Bulk Approve Selected (${selectedIds.length})`}
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 bg-slate-200/60 p-1 rounded-xl max-w-sm">
        {['Pending', 'Approved', 'Rejected'].map((status) => (
          <button
            key={status}
            onClick={() => {
              setStatusFilter(status);
              setPage(1);
            }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              statusFilter === status
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Payment Slips Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                {statusFilter === 'Pending' && <th className="px-5 py-3 w-8"></th>}
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Class & Month</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Method & Ref</th>
                <th className="px-5 py-3">Warnings</th>
                <th className="px-5 py-3">Receipt Slip</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  {statusFilter === 'Pending' && (
                    <td className="px-5 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={() => toggleSelect(p.id)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>
                  )}
                  <td className="px-5 py-3 font-medium text-slate-900">
                    <div>{p.studentName}</div>
                    <span className="text-xs font-mono text-indigo-600">{p.studentCode}</span>
                  </td>
                  <td className="px-5 py-3 text-xs">
                    <span className="font-semibold text-slate-800">{p.className}</span>
                    <span className="block text-slate-400">{p.month}</span>
                  </td>
                  <td className="px-5 py-3 font-bold text-slate-900">
                    LKR {p.amount.toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-xs">
                    <span className="font-semibold text-slate-700">{p.method}</span>
                    <span className="block text-slate-400 font-mono">{p.referenceNo || p.paidDate}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-col space-y-1">
                      {p.duplicateFlag && (
                        <span className="inline-flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full w-fit">
                          <AlertTriangle className="h-3 w-3 mr-1" /> Duplicate Flag
                        </span>
                      )}
                      {p.amountMismatch && (
                        <span className="inline-flex items-center text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full w-fit">
                          Due: LKR {p.feeAmountDue}
                        </span>
                      )}
                      {!p.duplicateFlag && !p.amountMismatch && (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {p.hasReceiptFile ? (
                      <button
                        onClick={() => setPreviewPayment(p)}
                        className="inline-flex items-center px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                      >
                        <Eye className="h-3.5 w-3.5 mr-1" /> View Slip
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 font-mono">{p.receiptNo || 'Cash Entry'}</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {p.status === 'Pending' ? (
                      <div className="inline-flex items-center space-x-1">
                        <button
                          onClick={() => handleApprove(p.id)}
                          className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 shadow-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => setRejectingPayment(p)}
                          className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 border border-red-200"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                        p.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {p.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slip Preview Modal */}
      {previewPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">{previewPayment.studentName}</h3>
                <p className="text-xs text-slate-500">{previewPayment.className} • {previewPayment.month} • LKR {previewPayment.amount}</p>
              </div>
              <button
                onClick={() => setPreviewPayment(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="border rounded-xl p-2 bg-slate-50 flex items-center justify-center min-h-[300px] max-h-[450px] overflow-auto">
              <img
                src={`/api/v1/payments/${previewPayment.id}/receipt`}
                alt="Payment Slip"
                className="max-h-[400px] max-w-full rounded-lg object-contain shadow"
                onError={(e: any) => {
                  e.target.style.display = 'none';
                  e.target.parentNode.innerHTML = `
                    <div class="text-center p-8">
                      <p class="text-xs text-slate-500 mb-2">Slip is a PDF or document.</p>
                      <a href="/api/v1/payments/${previewPayment.id}/receipt" target="_blank" class="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">
                        Open Document in New Tab
                      </a>
                    </div>
                  `;
                }}
              />
            </div>

            {previewPayment.status === 'Pending' && (
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => setRejectingPayment(previewPayment)}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-red-50 text-red-700 hover:bg-red-100"
                >
                  Reject with Reason
                </button>
                <button
                  onClick={() => handleApprove(previewPayment.id)}
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/30"
                >
                  Approve Slip
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Reason Dialog */}
      {rejectingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Reject Payment Slip</h3>
            <p className="text-xs text-slate-500">
              Provide a clear reason so the student/parent can re-upload a valid slip.
            </p>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <textarea
                required
                minLength={5}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Image too blurry / Bank reference not visible"
                rows={3}
                className="w-full p-3 border rounded-xl text-sm focus:border-red-600 focus:outline-none"
              />

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setRejectingPayment(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReject}
                  className="px-4 py-2 text-xs font-bold bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50"
                >
                  {submittingReject ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

