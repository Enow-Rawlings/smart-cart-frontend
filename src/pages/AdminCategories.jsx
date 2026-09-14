import { useState, useEffect } from 'react';
import { Plus, Trash2, Upload, ImageIcon, FolderOpen } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getCategories, createCategory, deleteCategory, uploadCategoryAsset } from '../api/categories';
import { ConfirmModal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';

export default function AdminCategories() {
  const [categories, setCategories]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [newName, setNewName]         = useState('');
  const [creating, setCreating]       = useState(false);
  const [uploadingId, setUploading]   = useState(null);
  const [confirmId, setConfirmId]     = useState(null);
  const [confirmName, setConfirmName] = useState('');
  const [error, setError]             = useState('');

  const load = () => { setLoading(true); getCategories().then(d => setCategories(d.categories)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true); setError('');
    try { await createCategory(newName.trim()); setNewName(''); load(); }
    catch (err) { setError(err.response?.data?.message || 'Could not create category.'); }
    finally { setCreating(false); }
  };

  const handleDelete = async () => { await deleteCategory(confirmId); setConfirmId(null); load(); };

  const handleUpload = async (id, field, file) => {
    if (!file) return;
    setUploading(`${id}-${field}`);
    try { await uploadCategoryAsset(id, field, file); load(); }
    finally { setUploading(null); }
  };

  return (
    <AdminLayout>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '28px 20px 60px' }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.4rem,3vw,1.875rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>Categories</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>Organise your shop into browsable categories</p>
        </div>

        {/* Error */}
        {error && (
          <div style={{ padding: '12px 16px', borderRadius: 10, marginBottom: 16, background: '#FEE2E2', color: '#DC2626', border: '1px solid #FCA5A5', fontSize: '0.875rem' }}>{error}</div>
        )}

        {/* Create form */}
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: 10, marginBottom: 28 }}>
          <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="New category name e.g. Electronics…"
            style={{ flex: 1, padding: '11px 14px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--surface)', fontSize: '0.9375rem', color: 'var(--text-1)', outline: 'none', fontFamily: 'inherit' }} />
          <button type="submit" disabled={creating}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '11px 20px', borderRadius: 12, background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 700, fontSize: '0.9375rem', cursor: creating ? 'not-allowed' : 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', opacity: creating ? 0.7 : 1 }}>
            <Plus size={16} /> {creating ? 'Adding…' : 'Add Category'}
          </button>
        </form>

        {/* Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 18 }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ borderRadius: 18, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <Skeleton style={{ height: 140, borderRadius: 0 }} />
                <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Skeleton style={{ height: 14, width: '60%', borderRadius: 7 }} />
                  <Skeleton style={{ height: 34, borderRadius: 10 }} />
                </div>
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div style={{ padding: '64px 20px', textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18 }}>
            <FolderOpen size={40} style={{ color: 'var(--text-4)', margin: '0 auto 12px', opacity: 0.4 }} />
            <p style={{ color: 'var(--text-4)', fontSize: '0.9375rem' }}>No categories yet. Add one above.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 18 }}>
            {categories.map(cat => (
              <div key={cat._id}
                style={{ borderRadius: 18, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', transition: 'box-shadow 0.15s, transform 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)'; e.currentTarget.style.transform = 'none'; }}>

                {/* Cover image */}
                <div style={{ position: 'relative', height: 140, background: 'var(--surface-3)' }}>
                  {cat.image
                    ? <img src={cat.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ImageIcon size={32} style={{ color: 'var(--text-4)', opacity: 0.4 }} />
                      </div>
                  }
                  {/* Icon badge */}
                  {cat.icon && (
                    <img src={cat.icon} alt="" style={{ position: 'absolute', bottom: 10, right: 10, width: 40, height: 40, borderRadius: 10, objectFit: 'contain', background: 'rgba(255,255,255,0.92)', padding: 4, boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }} />
                  )}
                  {/* Live count badge */}
                  <div style={{ position: 'absolute', top: 10, left: 10, padding: '3px 10px', borderRadius: 99, background: 'rgba(0,0,0,0.52)', backdropFilter: 'blur(4px)', color: '#fff', fontSize: '0.75rem', fontWeight: 700 }}>
                    {cat.productCount ?? 0} products
                  </div>
                </div>

                <div style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', textTransform: 'capitalize' }}>{cat.name}</span>
                    <button onClick={() => { setConfirmId(cat._id); setConfirmName(cat.name); }}
                      style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-4)', transition: 'all 0.12s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.borderColor = '#FCA5A5'; e.currentTarget.style.color = '#DC2626'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-4)'; }}>
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Upload buttons */}
                  <div style={{ display: 'flex', gap: 8 }}>
                    {[['image', 'Cover Photo'], ['icon', 'Icon']].map(([field, label]) => (
                      <label key={field}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', borderRadius: 10, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-3)', border: '1.5px dashed var(--border)', transition: 'all 0.12s', fontFamily: 'inherit' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-light)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.background = 'transparent'; }}>
                        <Upload size={12} />
                        {uploadingId === `${cat._id}-${field}` ? 'Uploading…' : label}
                        <input type="file" accept="image/*" style={{ display: 'none' }}
                          onChange={e => handleUpload(cat._id, field, e.target.files[0])} />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(confirmId)} onClose={() => setConfirmId(null)} onConfirm={handleDelete}
        title="Delete Category" description={`Delete "${confirmName}"? This cannot be undone.`}
        confirmLabel="Delete" danger
      />
    </AdminLayout>
  );
}
