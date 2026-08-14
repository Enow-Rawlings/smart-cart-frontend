import { useState, useEffect } from 'react';
import { X, Upload } from 'lucide-react';
import { createProduct, updateProduct, uploadProductImage } from '../api/adminProducts';
import { motion, AnimatePresence } from 'framer-motion';
// import { useState, useEffect } from 'react';
// import { X, Upload } from 'lucide-react';
// import { createProduct, updateProduct, uploadProductImage } from '../api/adminProducts';
import { getCategories } from '../api/categories';
import { removeProductImage } from '../api/adminProducts';




const emptyForm = {
  name: '', description: '', category: '', tags: '', price: '', stock: '', brand: '',
};

export default function ProductFormModal({ product, onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [imageFiles, setImageFiles] = useState([]);
const [existingImages, setExistingImages] = useState([]);
const [removingImage, setRemovingImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(product);

  const [categories, setCategories] = useState([]);
  useEffect(() => {
  getCategories().then((data) => setCategories(data.categories));
}, []);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        description: product.description || '',
        category: product.category || '',
        tags: (product.tags || []).join(', '),
        price: product.price ?? '',
        stock: product.stock ?? '',
        brand: product.brand || '',
      });
      setExistingImages(product.images || []);
    } else {
      setForm(emptyForm);
      setExistingImages([]);
    }
    setImageFiles([]);
  }, [product]);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        name: form.name,
        description: form.description,
        category: form.category,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        price: Number(form.price),
        stock: Number(form.stock),
        brand: form.brand,
      };

      let savedProduct;
      if (isEditing) {
        const data = await updateProduct(product._id, payload);
        savedProduct = data.product;
      } else {
        const data = await createProduct(payload);
        savedProduct = data.product;
      }

      if (imageFiles.length > 0) {
  // upload sequentially so we don't overwhelm Cloudinary with parallel requests from one form submit
  for (const file of imageFiles) {
    await uploadProductImage(savedProduct._id, file);
  }
}

      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };


    return (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
  >
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
    >
        <div className="flex items-center justify-between p-5 border-b border-slate-200 sticky top-0 bg-white">
          <h2 className="text-lg font-bold text-slate-900">
            {isEditing ? 'Edit Product' : 'Add Product'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
              Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={handleChange('name')}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={handleChange('description')}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary resize-none"
            />
          </div>

          <div>
  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
    Category
  </label>
  <select
    required
    value={form.category}
    onChange={handleChange('category')}
    className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary capitalize"
  >
    <option value="">Select a category…</option>
    {categories.map((cat) => (
      <option key={cat._id} value={cat.name} className="capitalize">
        {cat.name}
      </option>
    ))}
  </select>
</div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
                Brand
              </label>
              <input
                type="text"
                value={form.brand}
                onChange={handleChange('brand')}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary"
              />
            </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
                Price ($)
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange('price')}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
                Stock
              </label>
              <input
                type="number"
                required
                min="0"
                value={form.stock}
                onChange={handleChange('stock')}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={form.tags}
              onChange={handleChange('tags')}
              placeholder="wireless, gaming, mouse"
              className="w-full px-3 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary"
            />
          </div>

          <div>
  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
    Product Images
  </label>

  {existingImages.length > 0 && (
    <div className="grid grid-cols-4 gap-2 mb-3">
      {existingImages.map((img) => (
        <div key={img} className="relative aspect-square rounded-lg overflow-hidden bg-slate-100 group">
          <img src={img} alt="" className="w-full h-full object-cover" />
          <button
            type="button"
            disabled={removingImage === img}
            onClick={async () => {
              setRemovingImage(img);
              try {
                await removeProductImage(product._id, img);
                setExistingImages((prev) => prev.filter((i) => i !== img));
              } finally {
                setRemovingImage(null);
              }
            }}
            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
          >
            <X size={16} className="text-white" />
          </button>
        </div>
      ))}
    </div>
  )}

  <label className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-dashed border-slate-300 cursor-pointer hover:bg-slate-50 text-sm text-slate-500">
    <Upload size={16} />
    {imageFiles.length > 0 ? `${imageFiles.length} file(s) selected` : 'Choose image files (you can select multiple)'}
    <input
      type="file"
      accept="image/*"
      multiple
      className="hidden"
      onChange={(e) => setImageFiles(Array.from(e.target.files))}
    />
  </label>
</div>

          

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold transition"
          >
            {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Product'}
          </button>
       </form>
    </motion.div>
  </motion.div>
);
}