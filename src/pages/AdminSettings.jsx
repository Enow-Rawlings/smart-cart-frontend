import { useState, useEffect } from 'react';
import { Upload, Check, Palette, Globe, Image as ImageIcon, Sparkles } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { updateSettings, uploadLogo } from '../api/settings';
import { useSettings } from '../context/SettingsContext';

const PRESETS = [
  { color: '#6C47FF', name: 'Electric Violet' },
  { color: '#3B82F6', name: 'Sky Blue' },
  { color: '#10B981', name: 'Emerald' },
  { color: '#F59E0B', name: 'Amber' },
  { color: '#EF4444', name: 'Rose' },
  { color: '#8B5CF6', name: 'Purple' },
  { color: '#EC4899', name: 'Pink' },
  { color: '#F97316', name: 'Orange' },
];

const INP = { width: '100%', padding: '11px 14px', borderRadius: 11, border: '1.5px solid var(--border)', background: 'var(--surface)', fontSize: '0.9375rem', color: 'var(--text-1)', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.15s, box-shadow 0.15s' };

function Section({ icon: Icon, title, subtitle, children }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, padding: '24px', boxShadow: '0 1px 8px rgba(0,0,0,0.05)', marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{ width: 40, height: 40, borderRadius: 11, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={18} style={{ color: 'var(--accent)' }} />
        </div>
        <div>
          <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{title}</p>
          {subtitle && <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 1 }}>{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export default function AdminSettings() {
  const { settings, refreshSettings } = useSettings();
  const [siteName, setSiteName]         = useState('');
  const [primaryColor, setPrimaryColor] = useState('#6C47FF');
  const [saving, setSaving]             = useState(false);
  const [uploading, setUploading]       = useState(false);
  const [saved, setSaved]               = useState(false);

  useEffect(() => {
    setSiteName(settings.siteName || '');
    setPrimaryColor(settings.primaryColor || '#6C47FF');
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await updateSettings({ siteName, primaryColor });
      await refreshSettings();
      setSaved(true); setTimeout(() => setSaved(false), 2500);
    } finally { setSaving(false); }
  };

  const handleLogo = async file => {
    if (!file) return; setUploading(true);
    try { await uploadLogo(file); await refreshSettings(); } finally { setUploading(false); }
  };

  return (
    <AdminLayout>
      <div style={{ maxWidth: 680, margin: '0 auto', padding: '28px 20px 60px' }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.4rem,3vw,1.875rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>Site Settings</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>Customise your storefront branding and appearance</p>
        </div>

        <form onSubmit={handleSave}>

          {/* Site name */}
          <Section icon={Globe} title="Site Identity" subtitle="Your store's name shown across the platform">
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>Site Name</label>
            <input type="text" value={siteName} onChange={e => setSiteName(e.target.value)}
              placeholder="e.g. SmartCart"
              style={INP}
              onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(108,71,255,0.12)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
            />
          </Section>

          {/* Brand colour */}
          <Section icon={Palette} title="Brand Colour" subtitle="Sets the primary accent colour across the entire storefront">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              {PRESETS.map(p => (
                <button key={p.color} type="button" title={p.name} onClick={() => setPrimaryColor(p.color)}
                  style={{ width: 40, height: 40, borderRadius: '50%', background: p.color, border: 'none', cursor: 'pointer', transition: 'all 0.15s', position: 'relative', boxShadow: primaryColor === p.color ? `0 0 0 3px var(--surface), 0 0 0 5px ${p.color}` : 'none', transform: primaryColor === p.color ? 'scale(1.15)' : 'scale(1)' }}>
                  {primaryColor === p.color && <Check size={16} color="#fff" style={{ position: 'absolute', inset: 0, margin: 'auto' }} />}
                </button>
              ))}
              {/* Custom picker */}
              <label title="Custom colour"
                style={{ width: 40, height: 40, borderRadius: '50%', background: primaryColor, border: '2.5px solid var(--border)', cursor: 'pointer', overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                <input type="color" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)}
                  style={{ position: 'absolute', inset: 0, width: '200%', height: '200%', opacity: 0, cursor: 'pointer' }} />
              </label>
            </div>
            {/* Hex input */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: primaryColor, flexShrink: 0, border: '1px solid var(--border)' }} />
              <input value={primaryColor} onChange={e => setPrimaryColor(e.target.value)}
                style={{ ...INP, fontFamily: 'monospace', fontSize: '0.9rem', maxWidth: 140 }}
                onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(108,71,255,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>HEX</span>
            </div>
            {/* Live preview */}
            <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div style={{ height: 52, background: primaryColor, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <Sparkles size={16} color="#fff" />
                <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.9375rem' }}>Button & accent preview</span>
              </div>
              <div style={{ padding: '12px 14px', background: 'var(--surface-2)', fontSize: '0.8125rem', color: 'var(--text-4)' }}>
                This colour will be applied as the primary accent across the storefront.
              </div>
            </div>
          </Section>

          {/* Logo */}
          <Section icon={ImageIcon} title="Store Logo" subtitle="Shown in the navigation bar and emails">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              {settings.logoUrl
                ? <img src={settings.logoUrl} alt="" style={{ width: 72, height: 72, borderRadius: 16, objectFit: 'contain', padding: 6, background: 'var(--surface-3)', border: '1.5px solid var(--border)', flexShrink: 0 }} />
                : <div style={{ width: 72, height: 72, borderRadius: 16, background: 'var(--surface-3)', border: '1.5px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <ImageIcon size={22} style={{ color: 'var(--text-4)', opacity: 0.5 }} />
                  </div>
              }
              <div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 16px', borderRadius: 10, border: '1.5px solid var(--border)', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', transition: 'all 0.12s', fontFamily: 'inherit' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                  <Upload size={14} />
                  {uploading ? 'Uploading…' : settings.logoUrl ? 'Replace Logo' : 'Upload Logo'}
                  <input type="file" accept="image/*" style={{ display: 'none' }}
                    onChange={e => handleLogo(e.target.files[0])} />
                </label>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginTop: 6 }}>PNG, SVG, or WEBP. Recommended: 200×200px</p>
              </div>
            </div>
          </Section>

          {/* Save */}
          <button type="submit" disabled={saving}
            style={{ width: '100%', padding: '14px', borderRadius: 14, background: saved ? '#10B981' : 'var(--accent)', color: '#fff', border: 'none', fontWeight: 700, fontSize: '1rem', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'background 0.3s', boxShadow: '0 4px 14px rgba(108,71,255,0.3)' }}>
            {saved ? <><Check size={18} /> Changes Saved!</> : saving ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
