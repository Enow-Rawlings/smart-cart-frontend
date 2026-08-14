import { useState, useEffect } from 'react';
import { Plus, Star, Pencil, Trash2, Search } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getProducts } from '../api/products';
import { deleteProduct } from '../api/adminProducts';
import ProductFormModal from '../components/ProductFormModal';
import { SkeletonTableRow } from '../components/Skeleton';
import { AnimatePresence } from 'framer-motion';


const STATUS_STYLE = {
  active: 'bg-green-100 text-green-700',
  low: 'bg-amber-100 text-amber-700',
  out: 'bg-red-100 text-red-700',
};

const getStatus = (stock) => {
  if (stock === 0) return { label: 'Out of Stock', key: 'out' };
  if (stock <= 5) return { label: 'Low Stock', key: 'low' };
  return { label: 'Active', key: 'active' };
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
// const [editingProduct, setEditingProduct] = useState(null);

  const loadProducts = () => {
  setLoading(true);
  const params = { page, limit: 10 };
  if (search) params.search = search;
  getProducts(params)
    .then((data) => {
      setProducts(data.products);
      setPagination(data.pagination);
    })
    .finally(() => setLoading(false));
};

  useEffect(() => {
  loadProducts();
}, [page, search]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await deleteProduct(id);
    loadProducts();
  };

  const handleAddClick = () => {
  setEditingProduct(null);
  setModalOpen(true);
};

const handleEditClick = (product) => {
  setEditingProduct(product);
  setModalOpen(true);
};

const handleSaved = () => {
  setModalOpen(false);
  loadProducts();
};

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto px-6 py-8">
       <div className="flex items-center justify-between mb-4">
  <div>
    <h1 className="text-3xl font-bold text-slate-900">Product Management</h1>
    <p className="text-slate-500 mt-1">Overview of your shop's inventory and stock levels.</p>
  </div>
  <button
  onClick={handleAddClick}
  className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition"
>
  <Plus size={16} />
  Add Product
</button>
        </div>

        <div className="relative mb-6 max-w-md">
  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
  <input
    type="text"
    value={search}
    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
    placeholder="Search products by name…"
    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm outline-none focus:ring-2 ring-primary"
  />
</div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {loading ? (
  <table className="w-full text-sm">
    <tbody>
      {Array.from({ length: 5 }).map((_, i) => <SkeletonTableRow key={i} cols={8} />)}
    </tbody>
  </table>
) : products.length === 0 ? (
            <p className="text-center text-slate-400 py-16">No products yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 uppercase tracking-wide bg-slate-50">
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-5 py-3 font-semibold">Brand</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Price</th>
                  <th className="px-5 py-3 font-semibold">Stock</th>
                  <th className="px-5 py-3 font-semibold">Rating</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const status = getStatus(p.stock);
                  return (
                    <tr key={p._id} className="border-t border-slate-100">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                            {p.images?.[0] ? (
                              <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">
                                —
                              </div>
                            )}
                          </div>
                          <span className="font-medium text-slate-800">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{p.brand || '—'}</td>
                      <td className="px-5 py-3">
                        <span className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium capitalize">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-800">${p.price.toFixed(2)}</td>
                      <td className="px-5 py-3 text-slate-600">{p.stock} units</td>
                      <td className="px-5 py-3">
                        {p.ratingCount > 0 ? (
                          <span className="flex items-center gap-1 text-amber-500">
                            <Star size={14} fill="currentColor" /> {p.avgRating.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_STYLE[status.key]}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
  onClick={() => handleEditClick(p)}
  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
>
  <Pencil size={14} />
</button>
                          <button
                            onClick={() => handleDelete(p._id, p.name)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-slate-200">
              <p className="text-sm text-slate-500">
                Showing page {pagination.page} of {pagination.pages} ({pagination.total} results)
              </p>
              <div className="flex gap-1">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded-lg disabled:opacity-30 hover:bg-slate-100 text-sm"
                >
                  ‹
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium ${
                      p === page ? 'bg-primary text-white' : 'hover:bg-slate-100 text-slate-600'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg disabled:opacity-30 hover:bg-slate-100 text-sm"
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
<AnimatePresence>
  {modalOpen && (
    <ProductFormModal
      product={editingProduct}
      onClose={() => setModalOpen(false)}
      onSaved={handleSaved}
    />
  )}
</AnimatePresence>
    </AdminLayout>
  );
}