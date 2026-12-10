import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { ChildItem, FeeItem } from '@/api/types';
import {
  CreditCard,
  Upload,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  X,
} from 'lucide-react';

export const ParentFeesPage: React.FC = () => {
  const { childId, child } = useOutletContext<{ childId: string; child?: ChildItem }>();
  const [fees, setFees] = useState<FeeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFee, setSelectedFee] = useState<FeeItem | null>(null);

  // Form fields
  const [amount, setAmount] = useState<string>('');
  const [method, setMethod] = useState<string>('BankTransfer');
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [paidDate, setPaidDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchFees = () => {
    if (!childId) return;
    setLoading(true);
    apiClient<FeeItem[]>(`/api/v1/children/${childId}/fees`)
      .then((data) => setFees(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFees();
  }, [childId]);

  const openUploadModal = (fee: FeeItem) => {
    setSelectedFee(fee);
    setAmount(fee.amountDue.toString());
    setMethod('BankTransfer');
    setReferenceNo('');
    setPaidDate(new Date().toISOString().split('T')[0]);
    setFile(null);
    setErrorMessage(null);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFee || !childId) return;

    if (!file) {
      setErrorMessage('Please attach a payment slip image or PDF.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    const formData = new FormData();
    formData.append('amount', amount);
    formData.append('method', method);
    if (referenceNo) formData.append('referenceNo', referenceNo);
    formData.append('paidDate', paidDate);
    formData.append('receiptFile', file);

    try {
      const response = await fetch(`/api/v1/children/${childId}/fees/${selectedFee.id}/payments`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token') || ''}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.message || 'Payment upload failed.');
      }

      setSelectedFee(null);
      fetchFees();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to upload payment slip.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
            Paid
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700">
            <Clock className="h-3.5 w-3.5 mr-1" />
            Awaiting Review
          </span>
        );
      case 'Overdue':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700">
            <AlertCircle className="h-3.5 w-3.5 mr-1" />
            Overdue
          </span>
        );
      case 'Waived':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700">
            Waived
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            Unpaid
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  const canUpload = child?.canUploadPayments !== false;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Tuition Fees</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Fee status and bank deposit slips for {child?.fullName || 'Child'}
          </p>
        </div>
      </div>

      {fees.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200">
          <CreditCard className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No fee invoices found</p>
          <p className="text-xs text-slate-400 mt-1">Fee statements will appear here upon issuance.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {fees.map((fee) => {
            const latestPayment = fee.payments && fee.payments[0];
            const hasRejected = latestPayment && latestPayment.status === 'Rejected';

            return (
              <div
                key={fee.id}
                className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-base text-slate-900">{fee.className}</h3>
                    <p className="text-xs text-slate-500 font-medium">Month: {fee.month}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Due Date: {fee.dueDate}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-extrabold text-slate-900 block">
                      LKR {fee.amountDue?.toLocaleString()}
                    </span>
                    <div className="mt-1">{getStatusBadge(fee.status)}</div>
                  </div>
                </div>

                {hasRejected && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-800">
                    <p className="font-bold flex items-center">
                      <AlertCircle className="h-3.5 w-3.5 mr-1" />
                      Previous Slip Rejected
                    </p>
                    <p className="mt-0.5 text-red-700">{latestPayment.rejectReason || 'Invalid slip'}</p>
                  </div>
                )}

                {latestPayment && latestPayment.receiptNo && fee.status === 'Paid' && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-800">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-emerald-600" />
                      <span>Receipt: <strong className="font-mono">{latestPayment.receiptNo}</strong></span>
                    </div>
                    <span className="text-[11px] text-emerald-600 font-medium">
                      Paid on {latestPayment.paidDate}
                    </span>
                  </div>
                )}

                {(fee.status === 'Unpaid' || fee.status === 'Overdue' || hasRejected) && canUpload && (
                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={() => openUploadModal(fee)}
                      className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm"
                    >
                      <Upload className="h-4 w-4" />
                      <span>Upload Bank Slip</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Slip Modal */}
      {selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedFee(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">Upload Payment Slip</h3>
            <p className="text-xs text-slate-500 mb-4">
              {selectedFee.className} - {selectedFee.month}
            </p>

            {errorMessage && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Amount (LKR)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  <option value="BankTransfer">Bank Transfer / Deposit</option>
                  <option value="Online">Online Banking / CDM</option>
                  <option value="Cash">Cash at Counter</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment Date</label>
                <input
                  type="date"
                  required
                  value={paidDate}
                  onChange={(e) => setPaidDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Bank Reference / Slip No <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. SLIP-12345"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Receipt File / Photo (Max 5MB)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  required
                  onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSelectedFee(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Upload Slip'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
