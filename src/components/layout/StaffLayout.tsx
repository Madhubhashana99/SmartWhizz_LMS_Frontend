import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  CheckSquare,
  CreditCard,
  FileQuestion,
  GraduationCap,
  FileText,
  ShieldAlert,
  Settings,
  LogOut,
  Menu,
  X,
  Layers
} from 'lucide-react';

export const StaffLayout: React.FC = () => {
  const { user, logout, portals } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.roles.includes('Admin');

  const navItems = [
    { label: 'Dashboard', path: '/staff', icon: LayoutDashboard },
    { label: 'Classes', path: '/staff/classes', icon: BookOpen },
    { label: 'Students', path: '/staff/students', icon: Users },
    { label: 'Attendance', path: '/staff/attendance', icon: CheckSquare },
    { label: 'Payment Review', path: '/staff/payments', icon: CreditCard },
    { label: 'Quizzes', path: '/staff/quizzes', icon: FileQuestion },
    { label: 'Exams & Marks', path: '/staff/exams', icon: GraduationCap },
    { label: 'Dues & Reports', path: '/staff/dues', icon: FileText },
    ...(isAdmin
      ? [
          { label: 'Audit Logs', path: '/staff/audit-logs', icon: ShieldAlert },
          { label: 'Settings', path: '/staff/settings', icon: Settings },
        ]
      : []),
  ];

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-200 shadow-xl">
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/30">
              CN
            </div>
            <span className="font-bold text-lg text-white tracking-tight">ClassNest</span>
          </div>
          <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            {isAdmin ? 'Admin' : 'Teacher'}
          </span>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path || (item.path !== '/staff' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="h-5 w-5 mr-3 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950/60">
          <div className="flex items-center justify-between mb-3 px-2">
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email || user?.phone}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {portals.length > 1 && (
              <Link
                to="/portals"
                className="flex-1 flex items-center justify-center px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Switch Portal"
              >
                <Layers className="h-4 w-4 mr-1.5" />
                Portals
              </Link>
            )}
            <button
              onClick={logout}
              className="flex items-center justify-center px-3 py-2 text-xs font-medium rounded-lg bg-red-950/50 hover:bg-red-900/60 text-red-300 border border-red-800/40 transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4 mr-1" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between h-16 px-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center space-x-2">
            <div className="h-7 w-7 rounded bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
              CN
            </div>
            <span className="font-bold text-base">ClassNest Staff</span>
          </div>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)}></div>
            <div className="relative flex flex-col w-72 bg-slate-900 text-slate-200 h-full shadow-2xl z-10">
              <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800">
                <span className="font-bold text-lg text-white">ClassNest</span>
                <button onClick={() => setMobileOpen(false)} className="text-slate-400">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800"
                  >
                    <item.icon className="h-5 w-5 mr-3" />
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="p-4 border-t border-slate-800">
                <button
                  onClick={logout}
                  className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg bg-red-900/60 text-red-200"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

