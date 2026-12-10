import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Home, BookOpen, CreditCard, MoreHorizontal, Bell } from 'lucide-react';

export const StudentLayout: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { label: 'Home', path: '/student', icon: Home },
    { label: 'Classes', path: '/student/classes', icon: BookOpen },
    { label: 'Fees', path: '/student/fees', icon: CreditCard },
    { label: 'More', path: '/student/more', icon: MoreHorizontal },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-16 md:pb-0">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-7 w-7 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-md shadow-indigo-500/20">
              CN
            </div>
            <span className="font-bold text-slate-900 tracking-tight text-base">ClassNest Student</span>
          </div>
          <Link
            to="/student/more"
            className="p-2 text-slate-500 hover:text-indigo-600 rounded-full hover:bg-slate-100 transition-colors"
          >
            <Bell className="h-5 w-5" />
          </Link>
        </div>
      </header>

      {/* Main Page Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-6">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-slate-200 z-40 md:hidden">
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path || (item.path !== '/student' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
                  active ? 'text-indigo-600 font-semibold' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                <span className="text-[10px] tracking-tight">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Navigation Bar */}
      <nav className="hidden md:flex fixed top-0 right-20 h-14 items-center space-x-1 z-50">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path || (item.path !== '/student' && location.pathname.startsWith(item.path));
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                active ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4 mr-1.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

