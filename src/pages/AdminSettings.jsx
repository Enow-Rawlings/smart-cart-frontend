import { useState, useEffect } from 'react';
import { Upload } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { updateSettings, uploadLogo } from '../api/settings';
import { useSettings } from '../context/SettingsContext';

const PRESET_COLORS = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#db2777'];

export default function AdminSettings() {
  const { settings, refreshSettings } = useSettings();
  const [siteName, setSiteName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#2563eb');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSiteName(settings.siteName);
    setPrimaryColor(settings.primaryColor);
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings({ siteName, primaryColor });
      await refreshSettings();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      await uploadLogo(file);
      await refreshSettings();
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Site Settings</h1>
        <p className="text-slate-500 mt-1 mb-8">Customize your storefront's branding.</p>

        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
              Site Name
            </label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">
              Primary Color
            </label>
            <div className="flex items-center gap-3 flex-wrap">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setPrimaryColor(color)}
                  className="w-9 h-9 rounded-full border-2 transition"
                  style={{
                    backgroundColor: color,
                    borderColor: primaryColor === color ? '#0f172a' : 'transparent',
                  }}
                  aria-label={color}
                />
              ))}
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-9 h-9 rounded-full border-2 border-slate-200 cursor-pointer"
                title="Custom color"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">
              Logo
            </label>
            <div className="flex items-center gap-4">
              {settings.logoUrl && (
                <img src={settings.logoUrl} alt="" className="w-12 h-12 rounded-lg object-contain bg-slate-100 p-1" />
              )}
              <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-slate-300 cursor-pointer hover:bg-slate-50 text-sm text-slate-500">
                <Upload size={15} />
                {uploading ? 'Uploading…' : 'Upload Logo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleLogoUpload(e.target.files[0])}
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-lg bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold transition"
          >
            {saved ? 'Saved!' : saving ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}