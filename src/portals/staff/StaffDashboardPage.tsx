import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { DollarSign, Clock, Users, BookOpen, AlertCircle, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const StaffDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.roles.includes('Admin');

  const [adminData, setAdminData] = useState<any>(null);
  const [teacherData, setTeacherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAdmin) {
      apiClient('/api/v1/dashboard/admin')
        .then((d) => setAdminData(d))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      apiClient('/api/v1/dashboard/teacher')
        .then((d) => setTeacherData(d))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-7 w-7 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (isAdmin && adminData) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">Institute performance and operational overview for {adminData.currentMonth}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Income This Month</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">LKR {adminData.incomeThisMonth.toLocaleString()}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Outstanding Dues</p>
              <h3 className="text-2xl font-bold text-amber-600 mt-1">LKR {adminData.duesThisMonth.toLocaleString()}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Slips</p>
              <h3 className="text-2xl font-bold text-indigo-600 mt-1">{adminData.pendingSlipsCount}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <AlertCircle className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Enrolled</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{adminData.totalStudentsCount} Students</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Action Shortcuts & Recent Payments */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Recent Payment Slips</h3>
              <Link to="/staff/payments" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center">
                Review Queue <ArrowUpRight className="h-4 w-4 ml-0.5" />
              </Link>
            </div>
            {adminData.recentPayments?.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {adminData.recentPayments.map((p: any) => (
                  <div key={p.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{p.studentName}</p>
                      <p className="text-xs text-slate-500">{p.className}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">LKR {p.amount.toLocaleString()}</p>
                      <span className={`inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                        p.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 py-6 text-center">No recent payment slips.</p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900">Quick Actions</h3>
            <div className="space-y-2">
              <Link
                to="/staff/payments"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 text-sm font-medium transition-colors"
              >
                <span>Verify Payment Slips</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold">
                  {adminData.pendingSlipsCount}
                </span>
              </Link>
              <Link
                to="/staff/classes"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 text-sm font-medium transition-colors"
              >
                <span>Manage Classes ({adminData.totalClassesCount})</span>
                <BookOpen className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/staff/students"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 text-sm font-medium transition-colors"
              >
                <span>Enroll New Students</span>
                <Users className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/staff/dues"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 text-sm font-medium transition-colors"
              >
                <span>Export Financial Reports</span>
                <DollarSign className="h-4 w-4 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Teacher dashboard
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Teacher Dashboard</h1>
        <p className="text-sm text-slate-500">Welcome, {user?.fullName}. Here are your classes and today's schedule.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Classes</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{teacherData?.activeClassesCount || 0}</h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Slips to Review</p>
            <h3 className="text-2xl font-bold text-indigo-600 mt-1">{teacherData?.pendingSlipsCount || 0}</h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <AlertCircle className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Class Dues</p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">LKR {(teacherData?.classDues || 0).toLocaleString()}</h3>
          </div>
          <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="h-6 w-6" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-4">Today's Sessions</h3>
        {teacherData?.todaySessions?.length > 0 ? (
          <div className="space-y-3">
            {teacherData.todaySessions.map((s: any) => (
              <div key={s.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900">{s.className}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{s.startTime} - {s.endTime} | {s.topic || 'Regular session'}</p>
                </div>
                <div className="flex items-center space-x-3">
                  {s.marked ? (
                    <span className="flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Marked
                    </span>
                  ) : (
                    <Link
                      to={`/staff/attendance?sessionId=${s.id}`}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      Mark Attendance
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400 py-6 text-center">No scheduled sessions for today.</p>
        )}
      </div>
    </div>
  );
};

