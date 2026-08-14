import { useState, useEffect } from 'react';
import { Plus, Trash2, Upload, Tag as TagIcon, Pencil } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import {
  getAllPromotions, createPromotion, updatePromotion, deletePromotion, uploadPromotionBanner,
} from '../api/promotions';
import { getCategories } from '../api/categories';

const emptyForm = {
  title: '', description: '', discountType: 'percentage', discountValue: '',
  scope: 'all', category: '', startDate: '', endDate: '', active: true,
};

export default function AdminPromotions() {
  const [promotions, setPromotions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploadingId, setUploadingId] = useState(null);

  const loadPromotions = () => {
    setLoading(true);
    getAllPromotions().then((data) => setPromotions(data.promotions)).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPromotions();
    getCategories().then((data) => setCategories(data.categories));
  }, []);

  const isLive = (promo) => {
    const now = new Date();
    return promo.active && new Date(promo.startDate) <= now && new Date(promo.endDate) >= now;
  };

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormOpen(true);
  };

  const openEdit = (promo) => {
    setForm({
      title: promo.title,
      description: promo.description || '',
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      scope: promo.scope,
      category: promo.category || '',
      startDate: promo.startDate.slice(0, 10),
      endDate: promo.endDate.slice(0, 10),
      active: promo.active,
    });
    setEditingId(promo._id);
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        discountValue: Number(form.discountValue),
        category: form.scope === 'category' ? form.category : null,
      };
      if (editingId) {
        await updatePromotion(editingId, payload);
      } else {
        await createPromotion(payload);
      }
      setFormOpen(false);
      loadPromotions();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save promotion.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete promotion "${title}"?`)) return;
    await deletePromotion(id);
    loadPromotions();
  };

  const handleBannerUpload = async (id, file) => {
    if (!file) return;
    setUploadingId(id);
    try {
      await uploadPromotionBanner(id, file);
      loadPromotions();
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Promotions</h1>
            <p className="text-slate-500 mt-1">Manage site-wide sales and category discounts.</p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition"
          >
            <Plus size={16} />
            New Promotion
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400">Loading…</p>
        ) : promotions.length === 0 ? (
          <p className="text-slate-400">No promotions yet.</p>
        ) : (
          <div className="space-y-4">
            {promotions.map((promo) => (
              <div key={promo._id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col sm:flex-row">
                <div className="w-full sm:w-48 h-32 bg-slate-100 shrink-0 relative">
                  {promo.bannerImage ? (
                    <img src={promo.bannerImage} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <TagIcon size={24} />
                    </div>
                  )}
                </div>
                <div className="flex-1 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{promo.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${isLive(promo) ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                        {isLive(promo) ? 'Live' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      {promo.discountType === 'percentage' ? `${promo.discountValue}% off` : `$${promo.discountValue} off`}
                      {' '}• {promo.scope === 'all' ? 'All products' : `${promo.category} category`}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(promo.startDate).toLocaleDateString()} – {new Date(promo.endDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-slate-300 cursor-pointer hover:bg-slate-50 text-xs text-slate-500">
                      <Upload size={13} />
                      {uploadingId === promo._id ? 'Uploading…' : 'Banner'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleBannerUpload(promo._id, e.target.files[0])}
                      />
                    </label>
                    <button onClick={() => openEdit(promo)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => handleDelete(promo._id, promo.title)} className="p-2 rounded-lg hover:bg-red-50 text-red-500">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {formOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              {editingId ? 'Edit Promotion' : 'New Promotion'}
            </h2>

            {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Title</label>
                <input
                  type="text" required value={form.title} onChange={handleChange('title')}
                  placeholder="e.g. Black Friday Sale"
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Description</label>
                <textarea
                  rows={2} value={form.description} onChange={handleChange('description')}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Discount Type</label>
                  <select value={form.discountType} onChange={handleChange('discountType')} className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
                    Value {form.discountType === 'percentage' ? '(%)' : '($)'}
                  </label>
                  <input
                    type="number" required min="0" value={form.discountValue} onChange={handleChange('discountValue')}
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Scope</label>
                  <select value={form.scope} onChange={handleChange('scope')} className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary">
                    <option value="all">All Products</option>
                    <option value="category">Specific Category</option>
                  </select>
                </div>
                {form.scope === 'category' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Category</label>
                    <select required value={form.category} onChange={handleChange('category')} className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary capitalize">
                      <option value="">Select…</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c.name} className="capitalize">{c.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Start Date</label>
                  <input type="date" required value={form.startDate} onChange={handleChange('startDate')} className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">End Date</label>
                  <input type="date" required value={form.endDate} onChange={handleChange('endDate')} className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary" />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
                Active
              </label>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setFormOpen(false)} className="flex-1 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium transition">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold transition">
                  {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Promotion'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}