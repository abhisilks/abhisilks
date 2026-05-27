// client/src/pages/admin/AdminCategories.jsx
// UPDATED:
//   1. Sub-category support (parent selector)
//   2. Emoji and color picker
//   3. Categories no longer auto-add to Navbar (controlled via API)
import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Trash2, Pencil, Loader2, X, Save,
  AlertCircle, Tags, ChevronRight
} from 'lucide-react';
import API from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const CAT_COLORS = [
  '#E8272A','#F47920','#FFC20E','#39B54A',
  '#0071BC','#2E3192','#8B2FC9','#EC008C',
];
const CAT_EMOJIS = ['🧵','🪡','✨','👘','🌺','💎','🌸','🏺','🎨','🌼','🦚','🪬'];

const EMPTY_FORM = { name:'', description:'', emoji:'', color:'', parentId:'' };

export default function AdminCategories() {
  const { addToast }    = useToast();
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [modal, setModal]     = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState(EMPTY_FORM);
  const [delItem, setDelItem] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { const { data } = await API.get('/categories'); setCats(data); }
    catch { addToast('Failed to load categories', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const parents  = cats.filter(c => !c.parentId);
  const getKids  = (pid) => cats.filter(c => c.parentId?.toString() === pid?.toString());

  const openAdd  = (parentId = '') => {
    setForm({ ...EMPTY_FORM, parentId });
    setEditId(null);
    setModal(true);
  };
  const openEdit = (c) => {
    setForm({
      name: c.name, description: c.description || '',
      emoji: c.emoji || '', color: c.color || '',
      parentId: c.parentId?.toString() || '',
    });
    setEditId(c._id);
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { addToast('Category name is required', 'error'); return; }
    setSaving(true);
    try {
      const payload = {
        name:        form.name.trim(),
        description: form.description,
        emoji:       form.emoji,
        color:       form.color,
        parentId:    form.parentId || null,
      };
      if (editId) {
        await API.put(`/categories/${editId}`, payload);
        addToast('Category updated!', 'success');
      } else {
        await API.post('/categories', payload);
        addToast('Category added!', 'success');
      }
      setModal(false);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Save failed', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/categories/${id}`);
      addToast('Category deleted', 'success');
      setDelItem(null);
      load();
    } catch { addToast('Delete failed', 'error'); }
  };

  const slugify = (s) => s.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-black text-charcoal-950">Category Management</h2>
          <p className="text-sm text-gray-400">
            {parents.length} main categories · {cats.length - parents.length} sub-categories
          </p>
        </div>
        <button onClick={() => openAdd()} className="btn-rainbow flex items-center gap-2 w-fit px-5 py-2.5">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="h-0.5 rainbow-bar rounded-full" />

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-700">
        <strong>Note:</strong> Categories appear in the Navbar automatically (first 5 shown).
        Sub-categories appear on the Categories page when you expand a parent.
      </div>

      {/* Category list */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 flex justify-center shadow-card">
          <Loader2 className="w-8 h-8 animate-spin text-brand-violet" />
        </div>
      ) : parents.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-card border border-gray-50">
          <Tags className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <p className="font-display text-xl font-bold text-gray-400">No categories yet</p>
          <button onClick={() => openAdd()} className="btn-rainbow mt-5 px-8 py-3">
            Add First Category
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {parents.map((cat, i) => {
            const kids  = getKids(cat._id);
            const color = cat.color || CAT_COLORS[i % CAT_COLORS.length];
            const emoji = cat.emoji || CAT_EMOJIS[i % CAT_EMOJIS.length];
            return (
              <div key={cat._id}
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-card">

                {/* Parent row */}
                <div className="flex items-center gap-3 p-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                    style={{ background: color + '20' }}>
                    {emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-charcoal-950">{cat.name}</p>
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ background: color }} />
                    </div>
                    <p className="text-xs text-gray-400 font-mono">/{cat.slug}</p>
                    {cat.description && (
                      <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{cat.description}</p>
                    )}
                  </div>
                  {kids.length > 0 && (
                    <span className="text-xs font-semibold text-gray-400 shrink-0">
                      {kids.length} sub
                    </span>
                  )}
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => openAdd(cat._id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-green-50 text-green-500 transition-colors"
                      title="Add sub-category">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => openEdit(cat)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-blue-50 text-blue-400 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDelItem(cat)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-400 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sub-categories */}
                {kids.length > 0 && (
                  <div className="border-t border-gray-100 px-4 pb-3 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {kids.map((sub) => (
                      <div key={sub._id}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                        <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
                        <span className="text-sm">{sub.emoji || '🏷️'}</span>
                        <span className="text-sm font-semibold text-charcoal-800 flex-1 min-w-0 truncate">
                          {sub.name}
                        </span>
                        <div className="flex gap-1">
                          <button onClick={() => openEdit(sub)}
                            className="w-6 h-6 flex items-center justify-center rounded hover:bg-blue-100 text-blue-400">
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button onClick={() => setDelItem(sub)}
                            className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-100 text-red-400">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-3xl">
              <h3 className="font-display text-lg font-black text-charcoal-950">
                {editId ? 'Edit Category' : form.parentId ? 'Add Sub-Category' : 'Add Category'}
              </h3>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">

              {/* Parent selector */}
              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">
                  Type
                </label>
                <select
                  value={form.parentId}
                  onChange={e => setForm(p => ({ ...p, parentId: e.target.value }))}
                  className="input-field"
                >
                  <option value="">Main category (top level)</option>
                  {parents.map(p => (
                    <option key={p._id} value={p._id}>Sub-category of: {p.name}</option>
                  ))}
                </select>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">
                  Name *
                </label>
                <input
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Narayanpet"
                  className="input-field"
                  required
                />
                {form.name && (
                  <p className="text-xs text-gray-400 mt-1">
                    Slug: <span className="font-mono text-brand-blue">/{slugify(form.name)}</span>
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={2}
                  placeholder="A brief description…"
                  className="input-field resize-none"
                />
              </div>

              {/* Emoji + Color */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Emoji</label>
                  <div className="grid grid-cols-6 gap-1 mb-2">
                    {CAT_EMOJIS.map(em => (
                      <button type="button" key={em}
                        onClick={() => setForm(p => ({ ...p, emoji: em }))}
                        className={`text-lg p-1.5 rounded-lg transition-all ${
                          form.emoji === em ? 'bg-purple-100 ring-2 ring-purple-400' : 'hover:bg-gray-100'
                        }`}>
                        {em}
                      </button>
                    ))}
                  </div>
                  <input
                    value={form.emoji}
                    onChange={e => setForm(p => ({ ...p, emoji: e.target.value }))}
                    placeholder="Or type emoji"
                    className="input-field text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Color</label>
                  <div className="grid grid-cols-4 gap-1 mb-2">
                    {CAT_COLORS.map(col => (
                      <button type="button" key={col}
                        onClick={() => setForm(p => ({ ...p, color: col }))}
                        className={`w-full h-8 rounded-lg transition-all ${
                          form.color === col ? 'ring-2 ring-offset-1 ring-gray-800 scale-110' : 'hover:scale-105'
                        }`}
                        style={{ background: col }}
                      />
                    ))}
                  </div>
                  <input
                    value={form.color}
                    onChange={e => setForm(p => ({ ...p, color: e.target.value }))}
                    placeholder="#E8272A"
                    className="input-field text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)}
                  className="btn-outline-dark flex-1 py-3">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="btn-rainbow flex-1 py-3 flex items-center justify-center gap-2 font-bold">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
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
              <AlertCircle className="w-8 h-8 text-brand-red" />
            </div>
            <h3 className="font-display text-xl font-black text-charcoal-950 mb-2">Delete Category?</h3>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              Remove <strong className="text-charcoal-800">"{delItem.name}"</strong>?
              {!delItem.parentId && ' All sub-categories will also be deleted.'}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDelItem(null)} className="btn-outline-dark flex-1 py-3">Cancel</button>
              <button onClick={() => handleDelete(delItem._id)}
                className="flex-1 py-3 rounded-xl text-white font-bold shadow-btn active:scale-95"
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
