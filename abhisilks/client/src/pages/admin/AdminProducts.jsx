import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Pencil, Trash2, Loader2, Search, X, Save, Star, AlertCircle, Upload, Link as LinkIcon } from 'lucide-react';
import API from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const EMPTY = {
  title:'', description:'', price:'', originalPrice:'',
  category:'', stock:'', imageUrl:'', fabric:'', origin:'', color:'', isFeatured:false,
};

export default function AdminProducts() {
  const { addToast }    = useToast();
  const fileRef         = useRef(null);
  const [products, setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [search, setSearch]       = useState('');
  const [modal, setModal]         = useState(false);
  const [editId, setEditId]       = useState(null);
  const [form, setForm]           = useState(EMPTY);
  const [delItem, setDelItem]     = useState(null);
  const [imgMode, setImgMode]     = useState('url'); // 'url' | 'file'
  const [imgPreview, setImgPreview] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pR, cR] = await Promise.all([API.get('/products',{params:{limit:100}}), API.get('/categories')]);
      setProducts(pR.data.products); setCategories(cR.data);
    } catch { addToast('Failed to load data','error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => {
    setForm(EMPTY); setEditId(null); setImgPreview(''); setImgMode('url'); setModal(true);
  };
  const openEdit = (p) => {
    setForm({ ...p, price:String(p.price), originalPrice:String(p.originalPrice||''), stock:String(p.stock) });
    setEditId(p._id); setImgPreview(p.imageUrl||''); setImgMode('url'); setModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const v = type === 'checkbox' ? checked : value;
    setForm(p => ({ ...p, [name]: v }));
    if (name === 'imageUrl') setImgPreview(v);
  };

  // Convert local file to base64 data URL — stored as imageUrl
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { addToast('Image must be under 5 MB', 'warning'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setForm(p => ({ ...p, imageUrl: dataUrl }));
      setImgPreview(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title||!form.price||!form.category||!form.stock||!form.imageUrl) {
      addToast('Please fill all required fields','error'); return;
    }
    setSaving(true);
    try {
      const payload = { ...form, price:parseFloat(form.price), originalPrice:parseFloat(form.originalPrice)||0, stock:parseInt(form.stock) };
      if (editId) { await API.put(`/products/${editId}`,payload); addToast('Product updated!','success'); }
      else        { await API.post('/products',payload);           addToast('Product added!','success'); }
      setModal(false); fetchAll();
    } catch(e) { addToast(e.response?.data?.message||'Save failed','error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await API.delete(`/products/${id}`); addToast('Product deleted','success'); setDelItem(null); fetchAll(); }
    catch { addToast('Delete failed','error'); }
  };

  const filtered = products.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-black text-charcoal-950">Inventory Management</h2>
          <p className="text-sm text-gray-400">{products.length} products in catalogue</p>
        </div>
        <button onClick={openAdd} className="btn-rainbow flex items-center gap-2 w-fit px-5 py-2.5">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search products..." className="input-field pl-10" />
        {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><X className="w-4 h-4" /></button>}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-12 flex justify-center shadow-card">
          <Loader2 className="w-8 h-8 animate-spin text-brand-red" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-card overflow-hidden border border-gray-50">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead style={{ background:'linear-gradient(135deg,#FDFAF6,#FAF3EA)' }}>
                <tr className="border-b border-gray-100">
                  {['Product','Category','Price','Stock','Featured','Actions'].map(h => (
                    <th key={h} className="px-4 py-3.5 text-left text-xs font-black text-charcoal-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="py-16 text-center text-gray-300 text-sm">No products found</td></tr>
                ) : filtered.map(p => (
                  <tr key={p._id} className="hover:bg-silk-cream transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.imageUrl} alt={p.title}
                          className="w-12 h-14 object-cover rounded-xl bg-gray-100 shrink-0 border border-gray-100"
                          onError={e => { e.target.src='https://placehold.co/48x56/E8272A/fff?text=S'; }} />
                        <div>
                          <p className="font-semibold text-charcoal-900 line-clamp-1 max-w-[200px] text-sm">{p.title}</p>
                          <p className="text-xs text-gray-400">{p.fabric}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge text-white text-xs" style={{ background:'#8B2FC9' }}>{p.category}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-black text-charcoal-950">₹{p.price.toLocaleString('en-IN')}</p>
                      {p.originalPrice > 0 && <p className="text-xs text-gray-400 line-through">₹{p.originalPrice.toLocaleString('en-IN')}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${p.stock===0?'bg-red-100 text-red-700':p.stock<5?'bg-amber-100 text-amber-700':'bg-green-100 text-green-700'}`}>
                        {p.stock===0?'Out of stock':`${p.stock} units`}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.isFeatured ? <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> : <span className="text-gray-200">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(p)} className="p-2 rounded-xl hover:bg-blue-50 text-blue-400 hover:text-blue-700 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDelItem(p)} className="p-2 rounded-xl hover:bg-red-50 text-red-300 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto admin-scroll animate-scale-in">
            <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b border-gray-100 z-10">
              <div>
                <h3 className="font-display text-lg font-black text-charcoal-950">{editId ? 'Edit Product' : 'Add New Product'}</h3>
                <div className="h-0.5 w-8 rainbow-bar rounded-full mt-1" />
              </div>
              <button onClick={() => setModal(false)} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Product Title *</label>
                  <input name="title" value={form.title} onChange={handleChange} className="input-field" required placeholder="Royal Crimson Kanjivaram Pure Silk Saree" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} className="input-field" required>
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Selling Price (₹) *</label>
                  <input name="price" type="number" value={form.price} onChange={handleChange} className="input-field" placeholder="18500" min="0" required />
                </div>

                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Original / MRP (₹)</label>
                  <input name="originalPrice" type="number" value={form.originalPrice} onChange={handleChange} className="input-field" placeholder="22000" min="0" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Stock Quantity *</label>
                  <input name="stock" type="number" value={form.stock} onChange={handleChange} className="input-field" placeholder="10" min="0" required />
                </div>

                {/* IMAGE — dual mode: URL or local file */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-bold text-charcoal-800 mb-2">Product Image *</label>

                  {/* Mode toggle */}
                  <div className="flex bg-silk-warm rounded-xl p-1 mb-3 w-fit">
                    {[['url','🔗 Image URL'],['file','📁 Upload File']].map(([m,l]) => (
                      <button key={m} type="button" onClick={() => setImgMode(m)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${imgMode===m?'bg-white shadow-card text-charcoal-950':'text-gray-400 hover:text-charcoal-700'}`}>
                        {l}
                      </button>
                    ))}
                  </div>

                  {imgMode === 'url' ? (
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input name="imageUrl" value={form.imageUrl} onChange={handleChange}
                        className="input-field pl-9" placeholder="https://example.com/saree.jpg" required />
                    </div>
                  ) : (
                    <div>
                      <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={handleFileUpload} />
                      <button type="button" onClick={() => fileRef.current?.click()}
                        className="w-full border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center gap-2 hover:border-brand-blue hover:bg-blue-50 transition-all">
                        <Upload className="w-8 h-8 text-gray-300" />
                        <span className="text-sm font-semibold text-gray-400">Click to upload from phone or computer</span>
                        <span className="text-xs text-gray-300">JPG, PNG, WEBP — max 5 MB</span>
                      </button>
                      {!form.imageUrl && <input type="hidden" name="imageUrl" required />}
                    </div>
                  )}

                  {/* Preview */}
                  {imgPreview && (
                    <div className="mt-3 flex items-center gap-3">
                      <img src={imgPreview} alt="Preview"
                        className="h-28 w-20 object-cover rounded-xl border-2 border-gray-200 shadow-sm"
                        onError={e => { e.target.style.display='none'; }} />
                      <div>
                        <p className="text-xs text-green-600 font-semibold">✓ Image ready</p>
                        <button type="button" onClick={() => { setImgPreview(''); setForm(p=>({...p,imageUrl:''})); }}
                          className="text-xs text-red-400 hover:text-red-600 mt-1 transition-colors">Remove</button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Fabric Type</label>
                  <input name="fabric" value={form.fabric} onChange={handleChange} className="input-field" placeholder="Pure Mulberry Silk" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Origin</label>
                  <input name="origin" value={form.origin} onChange={handleChange} className="input-field" placeholder="Kanchipuram, Tamil Nadu" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Colour</label>
                  <input name="color" value={form.color} onChange={handleChange} className="input-field" placeholder="Deep Crimson & Gold" />
                </div>
                <div className="flex items-center gap-2.5 pt-2">
                  <input type="checkbox" name="isFeatured" id="feat" checked={form.isFeatured} onChange={handleChange} className="w-4 h-4 accent-brand-red" />
                  <label htmlFor="feat" className="text-sm font-bold text-charcoal-800 flex items-center gap-1.5 cursor-pointer">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Mark as Featured
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Description</label>
                  <textarea name="description" value={form.description} onChange={handleChange} rows={3}
                    className="input-field resize-none" placeholder="Describe the saree's weaving technique, occasion, etc." />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-outline-dark flex-1 py-3">Cancel</button>
                <button type="submit" disabled={saving} className="btn-rainbow flex-1 py-3 flex items-center justify-center gap-2 font-bold">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving…' : editId ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {delItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7 animate-scale-in text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-red-50">
              <AlertCircle className="w-8 h-8 text-brand-red" />
            </div>
            <h3 className="font-display text-xl font-black text-charcoal-950 mb-2">Delete Product?</h3>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              Remove <strong className="text-charcoal-800">"{delItem.title.split(' ').slice(0,4).join(' ')}…"</strong>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDelItem(null)} className="btn-outline-dark flex-1 py-3">Cancel</button>
              <button onClick={() => handleDelete(delItem._id)}
                className="flex-1 py-3 rounded-xl text-white font-bold transition-all shadow-btn"
                style={{ background:'#E8272A' }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
