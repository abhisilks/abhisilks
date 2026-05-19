import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Pencil, Loader2, X, Save, AlertCircle, Tags } from 'lucide-react';
import API from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const CAT_COLORS = ['#E8272A','#F47920','#FFC20E','#39B54A','#0071BC','#2E3192','#8B2FC9','#EC008C'];
const CAT_EMOJIS = ['🧵','🪡','✨','👘','🌺','💎','🌸','🏺','🎨','🌼'];

export default function AdminCategories() {
  const { addToast }    = useToast();
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [modal, setModal]     = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState({ name:'', description:'' });
  const [delItem, setDelItem] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try { const {data} = await API.get('/categories'); setCats(data); }
    catch { addToast('Failed to load categories','error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const openAdd  = () => { setForm({name:'',description:''}); setEditId(null); setModal(true); };
  const openEdit = (c) => { setForm({name:c.name,description:c.description||''}); setEditId(c._id); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { addToast('Category name is required','error'); return; }
    setSaving(true);
    try {
      if (editId) { await API.put(`/categories/${editId}`,form); addToast('Category updated!','success'); }
      else { await API.post('/categories',form); addToast('Category added!','success'); }
      setModal(false); fetch();
    } catch(err) { addToast(err.response?.data?.message||'Save failed','error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await API.delete(`/categories/${id}`); addToast('Category deleted','success'); setDelItem(null); fetch(); }
    catch { addToast('Delete failed','error'); }
  };

  const slugify = (s) => s.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'');

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-black text-charcoal-950">Category Management</h2>
          <p className="text-sm text-gray-400">{cats.length} categories configured</p>
        </div>
        <button onClick={openAdd} className="btn-rainbow flex items-center gap-2 w-fit px-5 py-2.5">
          <Plus className="w-4 h-4"/> Add Category
        </button>
      </div>

      {/* Rainbow divider */}
      <div className="h-0.5 rainbow-bar rounded-full" />

      {/* Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 flex justify-center shadow-card">
          <Loader2 className="w-8 h-8 animate-spin text-brand-violet"/>
        </div>
      ) : cats.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-card border border-gray-50">
          <Tags className="w-14 h-14 text-gray-200 mx-auto mb-4"/>
          <p className="font-display text-xl font-bold text-gray-400">No categories yet</p>
          <p className="text-sm text-gray-300 mt-1">Add your first saree collection category</p>
          <button onClick={openAdd} className="btn-rainbow mt-5 px-8 py-3">Add First Category</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {cats.map((cat, i) => {
            const color = CAT_COLORS[i % CAT_COLORS.length];
            const emoji = CAT_EMOJIS[i % CAT_EMOJIS.length];
            return (
              <div key={cat._id}
                className="bg-white rounded-2xl p-5 border-2 border-gray-100 hover:border-transparent hover:shadow-card-lg transition-all group cursor-default"
                onMouseEnter={e => e.currentTarget.style.borderColor = color + '44'}
                onMouseLeave={e => e.currentTarget.style.borderColor = ''}>
                {/* Header row */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm"
                    style={{ background: color + '18' }}>
                    {emoji}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(cat)}
                      className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-blue-50 text-blue-400 hover:text-blue-600 transition-colors">
                      <Pencil className="w-3.5 h-3.5"/>
                    </button>
                    <button onClick={() => setDelItem(cat)}
                      className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-red-50 text-red-300 hover:text-red-500 transition-colors">
                      <Trash2 className="w-3.5 h-3.5"/>
                    </button>
                  </div>
                </div>

                {/* Name */}
                <h3 className="font-display font-black text-charcoal-950 text-base">{cat.name}</h3>
                <p className="text-[11px] font-mono text-gray-300 mt-0.5">/{cat.slug}</p>

                {/* Description */}
                {cat.description && (
                  <p className="text-xs text-gray-400 mt-2 leading-relaxed line-clamp-2">{cat.description}</p>
                )}

                {/* Footer */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[10px] text-gray-300">
                    Added {new Date(cat.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'2-digit'})}
                  </span>
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                </div>
              </div>
            );
          })}

          {/* Add new card */}
          <button onClick={openAdd}
            className="bg-white rounded-2xl p-5 border-2 border-dashed border-gray-200 hover:border-brand-violet hover:bg-violet-50 transition-all flex flex-col items-center justify-center gap-3 min-h-[160px] group">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gray-100 group-hover:bg-violet-100 transition-colors">
              <Plus className="w-6 h-6 text-gray-300 group-hover:text-brand-violet transition-colors"/>
            </div>
            <span className="text-sm font-bold text-gray-300 group-hover:text-brand-violet transition-colors">Add Category</span>
          </button>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md animate-scale-in">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="font-display text-lg font-black text-charcoal-950">
                  {editId ? 'Edit Category' : 'Add New Category'}
                </h3>
                <div className="h-0.5 w-8 rainbow-bar rounded-full mt-1"/>
              </div>
              <button onClick={() => setModal(false)} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-400">
                <X className="w-4 h-4"/>
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Category Name *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(p => ({...p, name: e.target.value}))}
                  placeholder="e.g. Kanjivaram"
                  className="input-field"
                  required
                />
                {form.name && (
                  <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                    <span className="font-mono">Slug:</span>
                    <span className="font-mono text-brand-blue">/{slugify(form.name)}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(p => ({...p, description: e.target.value}))}
                  rows={3}
                  placeholder="A brief description of this saree type and its origin..."
                  className="input-field resize-none"
                />
              </div>

              {/* Preview */}
              {form.name && (
                <div className="bg-silk-warm rounded-xl p-3 border border-gray-100">
                  <p className="text-xs text-gray-400 mb-1.5 font-semibold">Preview</p>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background:'#8B2FC918' }}>
                      🏷️
                    </div>
                    <div>
                      <p className="text-sm font-black text-charcoal-950">{form.name}</p>
                      {form.description && <p className="text-xs text-gray-400 line-clamp-1">{form.description}</p>}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)} className="btn-outline-dark flex-1 py-3">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="btn-rainbow flex-1 py-3 flex items-center justify-center gap-2 font-bold">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4"/>}
                  {saving ? 'Saving…' : editId ? 'Update' : 'Add Category'}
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
              <AlertCircle className="w-8 h-8 text-brand-red"/>
            </div>
            <h3 className="font-display text-xl font-black text-charcoal-950 mb-2">Delete Category?</h3>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              Remove <strong className="text-charcoal-800">"{delItem.name}"</strong>?
              Products in this category will not be deleted but may need reassigning.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDelItem(null)} className="btn-outline-dark flex-1 py-3">Cancel</button>
              <button onClick={() => handleDelete(delItem._id)}
                className="flex-1 py-3 rounded-xl text-white font-bold transition-all shadow-btn active:scale-95"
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
