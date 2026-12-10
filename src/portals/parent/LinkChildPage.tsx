import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { UserPlus, ArrowLeft, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

export const LinkChildPage: React.FC = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [studentCode, setStudentCode] = useState('');
  const [relationship, setRelationship] = useState('Mother');
  const [linkRequestId, setLinkRequestId] = useState<string>('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient<any>('/api/v1/guardians/link-requests', {
        method: 'POST',
        body: JSON.stringify({
          studentCode: studentCode.trim(),
          relationship,
        }),
      });

      setLinkRequestId(res.id);

      if (res.status === 'Active') {
        setSuccessMessage('Student successfully linked!');
        setTimeout(() => {
          window.location.href = '/parent';
        }, 1500);
      } else {
        // If OTP or approval pending
        setStep('verify');
        setSuccessMessage('Link request submitted. Please enter the verification OTP sent to your registered phone.');
      }
    } catch (err: any) {
      setError(err.message || 'Could not find student or submit link request.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkRequestId) return;

    setLoading(true);
    setError(null);

    try {
      await apiClient<any>(`/api/v1/student-guardians/${linkRequestId}/verify-otp`, {
        method: 'POST',
        body: JSON.stringify({ otp: otp.trim() }),
      });

      setSuccessMessage('Verification successful! Linked child is now active.');
      setTimeout(() => {
        window.location.href = '/parent';
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Invalid or expired OTP code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Link
        to="/parent"
        className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-emerald-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Dashboard
      </Link>

      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-6">
        <div className="text-center">
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-md shadow-emerald-500/10">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Link Your Child</h1>
          <p className="text-xs text-slate-500 mt-1">
            Connect your parent account with your student's profile using their unique Student Code.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-start space-x-2 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start space-x-2 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {step === 'request' ? (
          <form onSubmit={handleCreateRequest} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Student Code
              </label>
              <input
                type="text"
                required
                placeholder="e.g. STU-2026-0001"
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Found on your child's student admission slip or institute ID card.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Relationship to Student
              </label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
              >
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Guardian">Legal Guardian</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-md shadow-emerald-600/20"
            >
              {loading ? 'Submitting...' : 'Send Link Request'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
              <ShieldCheck className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-800">Enter Verification Code</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                A 6-digit OTP was sent to your registered phone number.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                6-Digit OTP Code
              </label>
              <input
                type="text"
                maxLength={6}
                required
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full text-center tracking-widest text-lg font-bold px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-md shadow-emerald-600/20"
            >
              {loading ? 'Verifying...' : 'Verify & Complete Link'}
            </button>

            <button
              type="button"
              onClick={() => setStep('request')}
              className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Back to Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
