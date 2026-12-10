import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { ShieldCheck, GraduationCap, Heart, ArrowRight } from 'lucide-react';

export const PortalChooserPage: React.FC = () => {
  const { user, portals } = useAuth();
  const navigate = useNavigate();

  const portalCards = [
    {
      id: 'staff',
      name: 'Staff Portal',
      description: 'Manage institute classes, students, attendance, review payment slips, quizzes and reports.',
      icon: ShieldCheck,
      color: 'bg-indigo-600',
      textColor: 'text-indigo-400',
      borderColor: 'hover:border-indigo-500',
    },
    {
      id: 'student',
      name: 'Student Portal',
      description: 'View class materials, take timed quizzes, upload payment slips, and check attendance and results.',
      icon: GraduationCap,
      color: 'bg-blue-600',
      textColor: 'text-blue-400',
      borderColor: 'hover:border-blue-500',
    },
    {
      id: 'parent',
      name: 'Parent Portal',
      description: 'Track your child’s attendance, exam scores, view timetable, and upload fee receipts directly.',
      icon: Heart,
      color: 'bg-emerald-600',
      textColor: 'text-emerald-400',
      borderColor: 'hover:border-emerald-500',
    },
  ];

  const available = portalCards.filter((p) => portals.includes(p.id));

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-12">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <div className="inline-flex h-12 w-12 rounded-xl bg-indigo-600 items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-600/30 mb-4">
            CN
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Choose Your Portal</h2>
          <p className="mt-2 text-sm text-slate-400">
            Welcome back, <span className="text-white font-semibold">{user?.fullName}</span>. Which portal would you like to open?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {available.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => navigate(`/${item.id}`)}
                className={`flex flex-col text-left p-6 bg-slate-800/80 rounded-2xl border border-slate-700/60 shadow-xl transition-all duration-200 hover:-translate-y-1 ${item.borderColor}`}
              >
                <div className={`h-12 w-12 rounded-xl ${item.color} flex items-center justify-center text-white mb-4 shadow-lg`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1.5 flex items-center justify-between">
                  {item.name}
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed flex-1">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

