import { useState, useEffect } from 'react';
import { Plus, Trash2, Upload, Pencil, X, Tag, Percent, Calendar, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../layouts/AdminLayout';
import { getAllPromotions, createPromotion, updatePromotion, deletePromotion, uploadPromotionBanner } from '../api/promotions';
import { getCategories } from '../api/categories';
import { ConfirmModal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';

const EMPTY = { title: '', description: '', discountType: 'percentage', discountValue: '', scope: 'all', category: '', startDate: '', endDate: '', active: true };

const INP = { width: '100%', padding: '10px 13px', border: '1.5px solid var(--border)', borderRadius: 10, background: 'var(--surface)', fontSize: '0.9rem', color: 'var(--text-1)', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };
const focusIn  = e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(108,71,255,0.12)'; };
const focusOut = e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; };

function Field({ label, half, children }) {
  return (
    <div style={{ gridColumn: half ? 'span 1' : 'span 2' }}>
      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-3)', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

export default function AdminPromotions() {
  const [promos, setPromos]         = useState([]);
  const [cats, setCats]             = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modalOpen, setModalOpen]   = useState(false);
  const [editId, setEditId]         = useState(null);
  const [form, setForm]             = useState(EMPTY);
  const [saving, setSaving]         = useState(false);
  const [formError, setFormError]   = useState('');
  const [uploadingId, setUploading] = useState(null);
  const [confirmId, setConfirmId]   = useState(null);
  const [confirmTitle, setConfirmTitle] = useState('');

  const load = () => { setLoading(true); getAllPromotions().then(d => setPromos(d.promotions)).finally(() => setLoading(false)); };
  useEffect(() => { load(); getCategories().then(d => setCats(d.categories)); }, []);

  const isLive = p => p.active && new Date(p.startDate) <= new Date() && new Date(p.endDate) >= new Date();
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const openCreate = () => { setForm(EMPTY); setEditId(null); setFormError(''); setModalOpen(true); };
  const openEdit   = p => {
    setForm({ title: p.title, description: p.description || '', discountType: p.discountType, discountValue: p.discountValue, scope: p.scope, category: p.category || '', startDate: p.startDate.slice(0, 10), endDate: p.endDate.slice(0, 10), active: p.active });
    setEditId(p._id); setFormError(''); setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setFormError('');
    try {
      const payload = { ...form, discountValue: Number(form.discountValue), category: form.scope === 'category' ? form.category : null };
      editId ? await updatePromotion(editId, payload) : await createPromotion(payload);
      setModalOpen(false); load();
    } catch (err) { setFormError(err.response?.data?.message || 'Could not save.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => { await deletePromotion(confirmId); setConfirmId(null); load(); };
  const handleBanner = async (id, file) => { if (!file) return; setUploading(id); try { await uploadPromotionBanner(id, file); load(); } finally { setUploading(null); } };

  return (
    <AdminLayout>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '28px 20px 60px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.4rem,3vw,1.875rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>Promotions</h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>Manage site-wide and category discounts</p>
          </div>
          <button onClick={openCreate}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12, background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 700, fontSize: '0.9375rem', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 14px rgba(108,71,255,0.35)', whiteSpace: 'nowrap' }}>
            <Plus size={16} /> New Promotion
          </button>
        </div>

        {/* List */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1,2,3].map(i => <Skeleton key={i} style={{ height: 110, borderRadius: 18 }} />)}
          </div>
        ) : promos.length === 0 ? (
          <div style={{ padding: '64px 20px', textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18 }}>
            <Tag size={40} style={{ color: 'var(--text-4)', margin: '0 auto 12px', opacity: 0.4 }} />
            <p style={{ color: 'var(--text-4)' }}>No promotions yet. Create one above.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {promos.map(p => {
              const live = isLive(p);
              return (
                <div key={p._id}
                  style={{ display: 'flex', borderRadius: 18, overflow: 'hidden', background: 'var(--surface)', border: `1px solid ${live ? 'rgba(16,185,129,0.3)' : 'var(--border)'}`, boxShadow: live ? '0 2px 16px rgba(16,185,129,0.08)' : '0 1px 8px rgba(0,0,0,0.05)', transition: 'box-shadow 0.15s' }}>
                  {/* Banner */}
                  <div style={{ width: 140, flexShrink: 0, background: 'var(--surface-3)', position: 'relative', minHeight: 110 }}>
                    {p.bannerImage
                      ? <img src={p.bannerImage} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Percent size={22} style={{ color: 'var(--accent)' }} />
                          </div>
                        </div>
                    }
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                        <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', margin: 0 }}>{p.title}</h3>
                        <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: '0.7rem', fontWeight: 700, background: live ? '#D1FAE5' : 'var(--surface-3)', color: live ? '#059669' : 'var(--text-4)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          {live && <Zap size={10} fill="currentColor" />}
                          {live ? 'Live' : 'Inactive'}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', marginBottom: 4 }}>
                        <strong>{p.discountType === 'percentage' ? `${p.discountValue}%` : `$${p.discountValue}`} off</strong>
                        {' · '}
                        {p.scope === 'all' ? 'All products' : <span style={{ textTransform: 'capitalize' }}>{p.category} category</span>}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={11} /> {new Date(p.startDate).toLocaleDateString()} – {new Date(p.endDate).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 9, border: '1.5px solid var(--border)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-3)', background: 'transparent', fontFamily: 'inherit', transition: 'all 0.12s' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)'; }}>
                        <Upload size={12} />
                        {uploadingId === p._id ? 'Uploading…' : 'Banner'}
                        <input type="file" accept="image/*" style={{ display: 'none' }}
                          onChange={e => handleBanner(p._id, e.target.files[0])} />
                      </label>
                      <button onClick={() => openEdit(p)}
                        style={{ width: 34, height: 34, borderRadius: 9, border: '1.5px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', transition: 'all 0.12s' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)'; }}>
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => { setConfirmId(p._id); setConfirmTitle(p.title); }}
                        style={{ width: 34, height: 34, borderRadius: 9, border: '1.5px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-4)', transition: 'all 0.12s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.borderColor = '#FCA5A5'; e.currentTarget.style.color = '#DC2626'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-4)'; }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Promotion Form Modal — z-index: 9999 ── */}
      <AnimatePresence>
        {modalOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, isolation: 'isolate' }}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', zIndex: 0 }} />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }} transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 540, maxHeight: 'calc(100vh - 32px)', overflowY: 'auto', background: 'var(--surface)', borderRadius: 20, boxShadow: '0 24px 64px rgba(0,0,0,0.22)', border: '1px solid var(--border)' }}>

              {/* Modal header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px 24px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 2 }}>
                <div style={{ width: 38, height: 38, borderRadius: 11, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Tag size={17} style={{ color: 'var(--accent)' }} />
                </div>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.0625rem', color: 'var(--text-1)' }}>{editId ? 'Edit Promotion' : 'New Promotion'}</h2>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-4)' }}>Fill in the discount details below</p>
                </div>
                <button onClick={() => setModalOpen(false)}
                  style={{ marginLeft: 'auto', width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={16} style={{ color: 'var(--text-3)' }} />
                </button>
              </div>

              <form onSubmit={handleSubmit} style={{ padding: 24 }}>
                {formError && (
                  <div style={{ padding: '12px 14px', borderRadius: 10, marginBottom: 18, background: '#FEE2E2', color: '#DC2626', border: '1px solid #FCA5A5', fontSize: '0.875rem' }}>{formError}</div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 12px' }}>
                  <Field label="Title">
                    <input required value={form.title} onChange={set('title')} placeholder="e.g. Black Friday Sale"
                      style={INP} onFocus={focusIn} onBlur={focusOut} />
                  </Field>
                  <Field label="Description" half>
                    <textarea rows={2} value={form.description} onChange={set('description')}
                      style={{ ...INP, resize: 'vertical', minHeight: 64 }} onFocus={focusIn} onBlur={focusOut} />
                  </Field>
                  <Field label="Discount Type" half>
                    <select value={form.discountType} onChange={set('discountType')} style={{ ...INP, cursor: 'pointer' }} onFocus={focusIn} onBlur={focusOut}>
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount ($)</option>
                    </select>
                  </Field>
                  <Field label={`Value (${form.discountType === 'percentage' ? '%' : '$'})`} half>
                    <input required type="number" min="0" value={form.discountValue} onChange={set('discountValue')} style={INP} onFocus={focusIn} onBlur={focusOut} />
                  </Field>
                  <Field label="Scope" half>
                    <select value={form.scope} onChange={set('scope')} style={{ ...INP, cursor: 'pointer' }} onFocus={focusIn} onBlur={focusOut}>
                      <option value="all">All Products</option>
                      <option value="category">Specific Category</option>
                    </select>
                  </Field>
                  {form.scope === 'category' && (
                    <Field label="Category" half>
                      <select required value={form.category} onChange={set('category')} style={{ ...INP, cursor: 'pointer' }} onFocus={focusIn} onBlur={focusOut}>
                        <option value="">Select…</option>
                        {cats.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                      </select>
                    </Field>
                  )}
                  <Field label="Start Date" half>
                    <input required type="date" value={form.startDate} onChange={set('startDate')} style={INP} onFocus={focusIn} onBlur={focusOut} />
                  </Field>
                  <Field label="End Date" half>
                    <input required type="date" value={form.endDate} onChange={set('endDate')} style={INP} onFocus={focusIn} onBlur={focusOut} />
                  </Field>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-2)' }}>
                  <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))}
                    style={{ width: 16, height: 16, borderRadius: 5, accentColor: 'var(--accent)', cursor: 'pointer' }} />
                  Active — show this promotion to customers
                </label>

                <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
                  <button type="button" onClick={() => setModalOpen(false)}
                    style={{ flex: 1, padding: 11, borderRadius: 10, border: '1.5px solid var(--border)', background: 'transparent', fontWeight: 600, fontSize: '0.9375rem', cursor: 'pointer', color: 'var(--text-2)', fontFamily: 'inherit' }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    style={{ flex: 2, padding: 11, borderRadius: 10, background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 700, fontSize: '0.9375rem', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, fontFamily: 'inherit' }}>
                    {saving ? 'Saving…' : editId ? 'Save Changes' : 'Create Promotion'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={Boolean(confirmId)} onClose={() => setConfirmId(null)} onConfirm={handleDelete}
        title="Delete Promotion" description={`Delete "${confirmTitle}"? This cannot be undone.`}
        confirmLabel="Delete" danger
      />
    </AdminLayout>
  );
}
