import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { apiClient } from '@/api/client';
import { ChildItem } from '@/api/types';
import { Home, CheckSquare, Award, CreditCard, Calendar, UserPlus, LogOut, ChevronDown } from 'lucide-react';

export const ParentLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [children, setChildren] = useState<ChildItem[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient<ChildItem[]>('/api/v1/me/children')
      .then((data) => {
        setChildren(data);
        if (data.length > 0) {
          const stored = localStorage.getItem('classnest_selected_child');
          const matched = data.find((c) => c.studentId === stored);
          setSelectedChildId(matched ? matched.studentId : data[0].studentId);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSelectChild = (id: string) => {
    setSelectedChildId(id);
    localStorage.setItem('classnest_selected_child', id);
  };

  const navItems = [
    { label: 'Home', path: '/parent', icon: Home },
    { label: 'Attendance', path: '/parent/attendance', icon: CheckSquare },
    { label: 'Results', path: '/parent/results', icon: Award },
    { label: 'Fees', path: '/parent/fees', icon: CreditCard },
    { label: 'Timetable', path: '/parent/timetable', icon: Calendar },
  ];

  const currentChild = children.find((c) => c.studentId === selectedChildId);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-16 md:pb-0">
      {/* Top Header with Child Switcher */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-white text-xs shadow-md shadow-emerald-500/20">
              CN
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Parent Portal</p>
              {children.length > 0 ? (
                <div className="relative inline-block">
                  <select
                    value={selectedChildId}
                    onChange={(e) => handleSelectChild(e.target.value)}
                    className="appearance-none font-bold text-slate-900 bg-transparent pr-5 text-sm cursor-pointer focus:outline-none"
                  >
                    {children.map((c) => (
                      <option key={c.studentId} value={c.studentId}>
                        {c.fullName} ({c.studentCode})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-slate-400" />
                </div>
              ) : (
                <span className="font-semibold text-slate-900 text-sm">No Linked Children</span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              to="/parent/link"
              className="flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
            >
              <UserPlus className="h-3.5 w-3.5 mr-1" />
              Link Child
            </Link>
            <button
              onClick={logout}
              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-6">
        {loading ? (
          <div className="flex justify-center p-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent"></div>
          </div>
        ) : children.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 shadow-sm max-w-md mx-auto my-12">
            <div className="h-12 w-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <UserPlus className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-2">No Children Linked Yet</h3>
            <p className="text-sm text-slate-500 mb-6">
              Link your child using the student code provided by the institute to view attendance, results, and pay fees.
            </p>
            <Link
              to="/parent/link"
              className="inline-flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/30 transition-colors"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Link Child Now
            </Link>
          </div>
        ) : (
          <Outlet context={{ childId: selectedChildId, child: currentChild }} />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      {children.length > 0 && (
        <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-slate-200 z-40 md:hidden">
          <div className="grid grid-cols-5 h-16">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
                    active ? 'text-emerald-600 font-semibold' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                  <span className="text-[10px] tracking-tight">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};

