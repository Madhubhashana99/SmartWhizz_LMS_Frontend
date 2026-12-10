import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/client';
import { Settings, Save, CheckCircle2, ShieldCheck, Building, Phone, Mail, FileText } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiClient('/api/v1/settings')
      .then((data) => setSettings(data))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const updated = await apiClient('/api/v1/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setSettings(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-7 w-7 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Institute Settings</h1>
        <p className="text-sm text-slate-500">Configure branding, contact information, billing rules, and registration policies.</p>
      </div>

      {saved && (
        <div className="p-3 bg-emerald-50 text-emerald-700 text-sm font-medium rounded-xl border border-emerald-200 flex items-center">
          <CheckCircle2 className="h-4 w-4 mr-2" />
          Settings updated successfully!
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
        {/* Basic Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center">
            <Building className="h-4 w-4 mr-2 text-indigo-600" />
            General Branding
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Institute Full Name *</label>
              <input
                type="text"
                required
                value={settings?.name || ''}
                onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                className="w-full px-3.5 py-2 border rounded-xl text-sm focus:outline-none focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Short Name / Code *</label>
              <input
                type="text"
                required
                value={settings?.shortName || ''}
                onChange={(e) => setSettings({ ...settings, shortName: e.target.value })}
                className="w-full px-3.5 py-2 border rounded-xl text-sm focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Official Contact Phone</label>
              <input
                type="text"
                value={settings?.contactPhone || ''}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                className="w-full px-3.5 py-2 border rounded-xl text-sm focus:outline-none focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Official Contact Email</label>
              <input
                type="email"
                value={settings?.contactEmail || ''}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="w-full px-3.5 py-2 border rounded-xl text-sm focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Physical Address</label>
            <input
              type="text"
              value={settings?.address || ''}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full px-3.5 py-2 border rounded-xl text-sm focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        {/* Fees & Billing Rules */}
        <div className="space-y-4 pt-4 border-t">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center">
            <FileText className="h-4 w-4 mr-2 text-indigo-600" />
            Billing & Receipts
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Fee Due Day</label>
              <input
                type="number"
                min={1}
                max={28}
                value={settings?.feeDueDay ?? 10}
                onChange={(e) => setSettings({ ...settings, feeDueDay: Number(e.target.value) })}
                className="w-full px-3.5 py-2 border rounded-xl text-sm focus:outline-none focus:border-indigo-600"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Day of month fees become due (default: 10th)</span>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Receipt Number Prefix</label>
              <input
                type="text"
                value={settings?.receiptPrefix || 'RC'}
                onChange={(e) => setSettings({ ...settings, receiptPrefix: e.target.value })}
                className="w-full px-3.5 py-2 border rounded-xl text-sm focus:outline-none focus:border-indigo-600"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">e.g. RC-2026-000123</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Account Transfer Instructions</label>
            <textarea
              rows={3}
              value={settings?.bankDetailsText || ''}
              onChange={(e) => setSettings({ ...settings, bankDetailsText: e.target.value })}
              placeholder="e.g. Bank: Commercial Bank, Account: 1234567890, Branch: Colombo"
              className="w-full p-3 border rounded-xl text-sm focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        {/* Policy & Toggles */}
        <div className="space-y-4 pt-4 border-t">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center">
            <ShieldCheck className="h-4 w-4 mr-2 text-indigo-600" />
            Registration & Access Policies
          </h3>

          <div className="space-y-3">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings?.allowStudentSelfRegistration || false}
                onChange={(e) => setSettings({ ...settings, allowStudentSelfRegistration: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div>
                <span className="text-sm font-semibold text-slate-800">Allow Student Self-Registration</span>
                <p className="text-xs text-slate-400">Students can create accounts online; accounts require staff approval before access.</p>
              </div>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings?.parentsCanDownloadMaterials || false}
                onChange={(e) => setSettings({ ...settings, parentsCanDownloadMaterials: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div>
                <span className="text-sm font-semibold text-slate-800">Allow Parents to Download Study Materials</span>
                <p className="text-xs text-slate-400">If unchecked, parents can only view material titles, not download files directly.</p>
              </div>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 shadow-md shadow-indigo-600/30 disabled:opacity-50 transition-colors"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Institute Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
