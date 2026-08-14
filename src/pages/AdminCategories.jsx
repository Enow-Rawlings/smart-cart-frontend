import { useState, useEffect } from 'react';
import { Plus, Trash2, Upload, ImageIcon } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getCategories, createCategory, deleteCategory, uploadCategoryAsset } from '../api/categories';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [error, setError] = useState('');

  const loadCategories = () => {
    setLoading(true);
    getCategories()
      .then((data) => setCategories(data.categories))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    setError('');
    try {
      await createCategory(newName.trim());
      setNewName('');
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create category.');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"? Products already using this category name won't be deleted, but they'll no longer have a matching category tile.`)) return;
    await deleteCategory(id);
    loadCategories();
  };

  const handleAssetUpload = async (id, field, file) => {
    if (!file) return;
    setUploadingId(`${id}-${field}`);
    try {
      await uploadCategoryAsset(id, field, file);
      loadCategories();
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Category Management</h1>
        <p className="text-slate-500 mt-1 mb-6">
          Manage shop categories and their display images/icons.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>
        )}

        <form onSubmit={handleCreate} className="flex gap-3 mb-6">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New category name (e.g. toys)"
            className="flex-1 px-4 py-2.5 rounded-full bg-slate-100 outline-none focus:ring-2 ring-primary text-sm"
          />
          <button
            type="submit"
            disabled={creating}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-sm transition"
          >
            <Plus size={16} />
            {creating ? 'Adding…' : 'Add Category'}
          </button>
        </form>

        {loading ? (
          <p className="text-slate-400">Loading…</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => (
              <div key={cat._id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="aspect-video bg-slate-100 relative">
                  {cat.image ? (
                    <img src={cat.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ImageIcon size={28} />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-slate-900 capitalize">{cat.name}</span>
                    <button
                      onClick={() => handleDelete(cat._id, cat.name)}
                      className="p-1.5 rounded-full hover:bg-red-50 text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-dashed border-slate-300 cursor-pointer hover:bg-slate-50 text-xs text-slate-500">
                      <Upload size={13} />
                      {uploadingId === `${cat._id}-image` ? 'Uploading…' : 'Cover Image'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleAssetUpload(cat._id, 'image', e.target.files[0])}
                      />
                    </label>
                    <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-dashed border-slate-300 cursor-pointer hover:bg-slate-50 text-xs text-slate-500">
                      <Upload size={13} />
                      {uploadingId === `${cat._id}-icon` ? 'Uploading…' : 'Icon'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleAssetUpload(cat._id, 'icon', e.target.files[0])}
                      />
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}