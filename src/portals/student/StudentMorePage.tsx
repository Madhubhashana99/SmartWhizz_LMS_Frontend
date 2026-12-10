import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { apiClient } from '@/api/client';
import {
  User,
  Award,
  CheckSquare,
  Bell,
  Globe,
  LogOut,
  ShieldCheck,
  ChevronRight,
  School,
  Hash,
} from 'lucide-react';

export const StudentMorePage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [language, setLanguage] = useState<string>('en');

  useEffect(() => {
    apiClient('/api/v1/me')
      .then((data) => setProfile(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    // Check push permission
    if ('Notification' in window && Notification.permission === 'granted') {
      setPushEnabled(true);
    }
  }, []);

  const handleTogglePush = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support push notifications.');
      return;
    }

    if (pushEnabled) {
      alert('Push notifications can be disabled in your browser site settings.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setPushEnabled(true);
        // Register service worker push subscription if supported
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          const sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: 'BCmXoU4b8w0v3wR8z1c5v4y9l2k8j7h6g5f4d3s2a1', // placeholder VAPID key
          });
          const subJson = sub.toJSON();
          await apiClient('/api/v1/notifications/push-subscribe', {
            method: 'POST',
            body: JSON.stringify({
              endpoint: sub.endpoint,
              p256dh: subJson.keys?.p256dh,
              auth: subJson.keys?.auth,
            }),
          });
        }
      }
    } catch (e) {
      console.warn('Push registration error', e);
    }
  };

  const handleLogout = async () => {
    if (confirm('Are you sure you want to log out of your student account?')) {
      await logout();
      navigate('/login');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">Account & Settings</h1>
        <p className="text-xs text-slate-500 mt-0.5">Profile information and portal preferences</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm flex items-center space-x-4">
        <div className="h-16 w-16 rounded-2xl bg-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-indigo-600/30">
          {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : 'S'}
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 leading-tight">
            {profile?.fullName || user?.fullName}
          </h2>
          <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
            {profile?.studentCode && (
              <span className="font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">
                {profile.studentCode}
              </span>
            )}
            {profile?.grade && <span>Grade {profile.grade}</span>}
          </div>
          {profile?.school && (
            <p className="text-xs text-slate-400 mt-0.5 flex items-center">
              <School className="h-3.5 w-3.5 mr-1 text-slate-400" />
              {profile.school}
            </p>
          )}
        </div>
      </div>

      {/* Academic Quick Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden divide-y divide-slate-100">
        <Link
          to="/student/results"
          className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Award className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Academic Results</p>
              <p className="text-[11px] text-slate-400">View exam marks & quiz scores</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </Link>

        <Link
          to="/student/attendance"
          className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckSquare className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Attendance Log</p>
              <p className="text-[11px] text-slate-400">Class presence breakdown & rate</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </Link>
      </div>

      {/* Preferences Section */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden divide-y divide-slate-100">
        {/* Push Notification Toggle */}
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Push Notifications</p>
              <p className="text-[11px] text-slate-400">Receive class alerts and fee notices</p>
            </div>
          </div>
          <button
            onClick={handleTogglePush}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
              pushEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-200 justify-start'
            }`}
          >
            <div className="bg-white w-4 h-4 rounded-full shadow-md"></div>
          </button>
        </div>

        {/* Language Selection */}
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Preferred Language</p>
              <p className="text-[11px] text-slate-400">Display language for notices</p>
            </div>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            <option value="en">English</option>
            <option value="si">සිංහල (Sinhala)</option>
            <option value="ta">தமிழ் (Tamil)</option>
          </select>
        </div>
      </div>

      {/* Logout Action */}
      <button
        onClick={handleLogout}
        className="w-full p-4 bg-white hover:bg-red-50 text-red-600 font-bold text-xs rounded-2xl border border-red-100 shadow-sm flex items-center justify-center space-x-2 transition-colors"
      >
        <LogOut className="h-4 w-4" />
        <span>Log Out of ClassNest</span>
      </button>
    </div>
  );
};
