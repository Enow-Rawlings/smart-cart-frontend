import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Trash2, ImagePlus, Package, Tag, DollarSign, Hash, Info } from 'lucide-react';
import { createProduct, updateProduct, uploadProductImage, removeProductImage } from '../api/adminProducts';
import { getCategories } from '../api/categories';

/* ── shared field wrapper ── */
function Field({ label, required, hint, children, half }) {
  return (
    <div style={{ gridColumn: half ? 'span 1' : 'span 2' }}>
      <label style={{
        display: 'block', fontSize: '0.8125rem', fontWeight: 600,
        color: 'var(--text-2)', marginBottom: 6,
      }}>
        {label}{required && <span style={{ color: 'var(--rose)', marginLeft: 3 }}>*</span>}
      </label>
      {children}
      {hint && <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginTop: 4 }}>{hint}</p>}
    </div>
  );
}

const INP = {
  width: '100%', padding: '10px 13px',
  border: '1.5px solid var(--border)',
  borderRadius: 10, background: 'var(--surface)',
  fontSize: '0.9375rem', color: 'var(--text-1)',
  outline: 'none', fontFamily: 'inherit',
  transition: 'border-color 0.15s, box-shadow 0.15s',
};

export default function ProductFormModal({ product, onClose, onSaved }) {
  const isEditing = Boolean(product);
  const [form, setForm] = useState({
    name: '', description: '', category: '',
    tags: '', price: '', stock: '', brand: '',
  });
  const [imageFiles, setImageFiles]   = useState([]);
  const [previews,   setPreviews]     = useState([]);
  const [existing,   setExisting]     = useState([]);
  const [removingImg,setRemoving]     = useState(null);
  const [categories, setCategories]   = useState([]);
  const [saving,     setSaving]       = useState(false);
  const [error,      setError]        = useState('');
  const [dragOver,   setDragOver]     = useState(false);
  const dropRef = useRef(null);

  useEffect(() => { getCategories().then(d => setCategories(d.categories || [])); }, []);

  useEffect(() => {
    if (product) {
      setForm({
        name:        product.name        || '',
        description: product.description || '',
        category:    product.category    || '',
        tags:        (product.tags || []).join(', '),
        price:       product.price ?? '',
        stock:       product.stock ?? '',
        brand:       product.brand || '',
      });
      setExisting(product.images || []);
    } else {
      setForm({ name: '', description: '', category: '', tags: '', price: '', stock: '', brand: '' });
      setExisting([]);
    }
    setImageFiles([]); setPreviews([]);
  }, [product]);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const acceptFiles = files => {
    const imgs = Array.from(files).filter(f => f.type.startsWith('image/'));
    setImageFiles(imgs);
    setPreviews(imgs.map(f => URL.createObjectURL(f)));
  };

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = {
        name: form.name, description: form.description,
        category: form.category,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        price: Number(form.price), stock: Number(form.stock),
        brand: form.brand,
      };
      let saved;
      if (isEditing) { saved = (await updateProduct(product._id, payload)).product; }
      else           { saved = (await createProduct(payload)).product; }
      for (const f of imageFiles) await uploadProductImage(saved._id, f);
      onSaved();
    } catch (err) { setError(err.response?.data?.message || 'Could not save product.'); }
    finally { setSaving(false); }
  };

  const removeExisting = async img => {
    setRemoving(img);
    try { await removeProductImage(product._id, img); setExisting(p => p.filter(i => i !== img)); }
    finally { setRemoving(null); }
  };

  const focusStyle = e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(108,71,255,0.12)'; };
  const blurStyle  = e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', isolation: 'isolate' }}>
      {/* Backdrop */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', zIndex: 0 }} />

      {/* Dialog */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'relative', zIndex: 1, width: '100%', maxWidth: 580,
          maxHeight: 'calc(100vh - 32px)', overflowY: 'auto',
          background: 'var(--surface)', borderRadius: 20,
          boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
          border: '1px solid var(--border)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px 24px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 2 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Package size={18} style={{ color: 'var(--accent)' }} />
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.0625rem', color: 'var(--text-1)', letterSpacing: '-0.01em' }}>
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 1 }}>
              {isEditing ? 'Update product details' : 'Fill in the product information below'}
            </p>
          </div>
          <button onClick={onClose}
            style={{ marginLeft: 'auto', width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.12s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
            <X size={16} style={{ color: 'var(--text-3)' }} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          {error && (
            <div style={{ padding: '12px 14px', borderRadius: 10, marginBottom: 20, background: 'var(--rose-light)', color: 'var(--rose)', border: '1px solid rgba(244,63,94,0.25)', fontSize: '0.875rem', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              {error}
            </div>
          )}

          {/* Two-column field grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 14px', marginBottom: 20 }}>

            {/* Product name — full width */}
            <Field label="Product Name" required>
              <input required value={form.name} onChange={set('name')} placeholder="e.g. Wireless Headphones Pro"
                style={INP} onFocus={focusStyle} onBlur={blurStyle} />
            </Field>

            {/* Category */}
            <Field label="Category" required half>
              <select required value={form.category} onChange={set('category')}
                style={{ ...INP, cursor: 'pointer', appearance: 'none' }} onFocus={focusStyle} onBlur={blurStyle}>
                <option value="">Select a category…</option>
                {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
              </select>
            </Field>

            {/* Brand */}
            <Field label="Brand" half>
              <input value={form.brand} onChange={set('brand')} placeholder="e.g. Sony"
                style={INP} onFocus={focusStyle} onBlur={blurStyle} />
            </Field>

            {/* Price */}
            <Field label="Price (USD)" required half>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', fontSize: '0.9375rem', pointerEvents: 'none' }}>$</span>
                <input required type="number" min="0" step="0.01" value={form.price} onChange={set('price')} placeholder="0.00"
                  style={{ ...INP, paddingLeft: 26 }} onFocus={focusStyle} onBlur={blurStyle} />
              </div>
            </Field>

            {/* Stock */}
            <Field label="Stock (units)" required half>
              <input required type="number" min="0" value={form.stock} onChange={set('stock')} placeholder="0"
                style={INP} onFocus={focusStyle} onBlur={blurStyle} />
            </Field>

            {/* Tags — full width */}
            <Field label="Tags" hint="Comma-separated — e.g. wireless, gaming, bluetooth">
              <input value={form.tags} onChange={set('tags')} placeholder="wireless, gaming, bluetooth"
                style={INP} onFocus={focusStyle} onBlur={blurStyle} />
            </Field>

            {/* Description — full width */}
            <Field label="Description">
              <textarea rows={3} value={form.description} onChange={set('description')} placeholder="Brief product description…"
                style={{ ...INP, resize: 'vertical', minHeight: 80, lineHeight: 1.6 }} onFocus={focusStyle} onBlur={blurStyle} />
            </Field>
          </div>

          {/* Images section */}
          <div style={{ marginBottom: 24 }}>
            <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 10 }}>
              Product Images
            </p>

            {/* Existing images */}
            {existing.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                {existing.map(img => (
                  <div key={img} style={{ position: 'relative', width: 72, height: 72 }}>
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10, border: '1.5px solid var(--border)' }} />
                    <button type="button"
                      disabled={removingImg === img}
                      onClick={() => removeExisting(img)}
                      style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: '50%', background: 'var(--rose)', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }}>
                      <X size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* New image previews */}
            {previews.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                {previews.map((url, i) => (
                  <div key={i} style={{ width: 72, height: 72, borderRadius: 10, overflow: 'hidden', border: '1.5px solid var(--accent-border)' }}>
                    <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            )}

            {/* Drop zone */}
            <label
              ref={dropRef}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); acceptFiles(e.dataTransfer.files); }}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                gap: 8, padding: '20px', borderRadius: 12, cursor: 'pointer',
                border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border-strong)'}`,
                background: dragOver ? 'var(--accent-light)' : 'var(--surface-3)',
                transition: 'all 0.15s',
              }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: dragOver ? 'var(--accent)' : 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ImagePlus size={18} style={{ color: dragOver ? '#fff' : 'var(--accent)' }} />
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 600, color: dragOver ? 'var(--accent)' : 'var(--text-2)' }}>
                  {imageFiles.length > 0 ? `${imageFiles.length} file${imageFiles.length > 1 ? 's' : ''} selected` : 'Drop images here or click to browse'}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginTop: 2 }}>PNG, JPG, WEBP — max 5 MB each</p>
              </div>
              <input type="file" accept="image/*" multiple className="hidden" onChange={e => acceptFiles(e.target.files)} />
            </label>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button type="button" onClick={onClose}
              style={{ flex: 1, padding: '11px', borderRadius: 10, border: '1.5px solid var(--border)', background: 'transparent', fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-2)', cursor: 'pointer', transition: 'all 0.12s' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              style={{ flex: 2, padding: '11px', borderRadius: 10, background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 700, fontSize: '0.9375rem', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, transition: 'background 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              onMouseEnter={e => { if (!saving) e.currentTarget.style.background = 'var(--accent-hover)'; }}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}>
              {saving
                ? <><svg className="animate-spin" width={16} height={16} fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"/></svg> Saving…</>
                : isEditing ? 'Save Changes' : 'Create Product'
              }
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
