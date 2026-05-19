/**
 * AdminSlides.jsx — UPGRADED
 *
 * Supports:
 *  - Media upload (image OR video file) via multipart form
 *  - mediaType: 'image' | 'video'
 *  - type: 'offer' | 'product' | 'category' | 'custom'
 *  - linkType: 'product' | 'category' | 'url'
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  Plus, Trash2, Edit3, Save, X, Loader2, Image, Video,
  Link2, ArrowUp, ArrowDown, Eye, EyeOff, CheckCircle,
  Package, Tag, Globe, Upload, Percent, ShoppingBag, Layers
} from 'lucide-react';
import API from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const EMPTY_SLIDE = {
  title: '', subtitle: '', imageUrl: '', mediaUrl: '', mediaType: 'image',
  type: 'custom', linkType: 'url', linkValue: '', badge: '', ctaText: 'Shop Now', active: true,
};

const SLIDE_TYPES = [
  { value: 'offer',    label: 'Offer / Sale',   icon: Percent },
  { value: 'product',  label: 'Product Feature', icon: ShoppingBag },
  { value: 'category', label: 'Category',        icon: Layers },
  { value: 'custom',   label: 'Custom',          icon: Globe },
];

const LINK_TYPES = [
  { value: 'product',  label: 'Product Page',   icon: Package },
  { value: 'category', label: 'Category Filter', icon: Tag },
  { value: 'url',      label: 'Custom URL',      icon: Globe },
];

export default function AdminSlides() {
  const { addToast }   = useToast();
  const fileInputRef   = useRef(null);
  const [slides, setSlides]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [products, setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY_SLIDE);
  const [saving, setSaving]       = useState(false);
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [slidesRes, prodRes, catRes] = await Promise.all([
        API.get('/slides/all'),
        API.get('/products?limit=100'),
        API.get('/categories'),
      ]);
      setSlides(slidesRes.data);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data || []);
    } catch { addToast('Failed to load slides', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const openNew = () => { setForm({ ...EMPTY_SLIDE }); setMediaFile(null); setMediaPreview(''); setEditing('new'); };
  const openEdit = (slide) => {
    setForm({ ...slide });
    setMediaFile(null);
    const preview = slide.mediaUrl || slide.imageUrl || '';
    setMediaPreview(preview ? (preview.startsWith('http') ? preview : `${API_BASE}${preview}`) : '');
    setEditing(slide._id);
  };
  const closeEdit = () => { setEditing(null); setForm(EMPTY_SLIDE); setMediaFile(null); setMediaPreview(''); };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isVideo && !isImage) { addToast('Only images and videos are allowed', 'error'); return; }
    setMediaFile(file);
    setMediaPreview(URL.createObjectURL(file));
    setForm(p => ({ ...p, mediaType: isVideo ? 'video' : 'image' }));
  };

  const handleSave = async () => {
    const hasUrl  = form.imageUrl || form.mediaUrl || mediaFile;
    if (!hasUrl) { addToast('Please upload a media file or enter a URL', 'error'); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      // Append all form fields
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, v);
      });
      if (mediaFile) fd.append('mediaFile', mediaFile);

      if (editing === 'new') await API.post('/slides', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      else                   await API.put(`/slides/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });

      addToast('Slide saved!', 'success');
      await fetchAll();
      closeEdit();
    } catch (err) { addToast(err?.response?.data?.message || 'Save failed', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this slide?')) return;
    try { await API.delete(`/slides/${id}`); addToast('Deleted', 'success'); await fetchAll(); }
    catch { addToast('Delete failed', 'error'); }
  };

  const toggleActive = async (slide) => {
    try { await API.put(`/slides/${slide._id}`, { active: !slide.active }); await fetchAll(); }
    catch { addToast('Failed to toggle', 'error'); }
  };

  const moveSlide = async (id, dir) => {
    const idx = slides.findIndex(s => s._id === id);
    if (dir === 'up' && idx === 0) return;
    if (dir === 'down' && idx === slides.length - 1) return;
    const target = slides[dir === 'up' ? idx - 1 : idx + 1];
    try {
      await Promise.all([
        API.put(`/slides/${id}`, { order: target.order }),
        API.put(`/slides/${target._id}`, { order: slides[idx].order }),
      ]);
      await fetchAll();
    } catch { addToast('Reorder failed', 'error'); }
  };

  const getThumbUrl = (slide) => {
    const u = slide.mediaUrl || slide.imageUrl;
    if (!u) return '';
    return u.startsWith('http') ? u : `${API_BASE}${u}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-black text-charcoal-950">Hero Slides CMS</h2>
          <p className="text-sm text-gray-400">{slides.length} slides · Supports images &amp; videos</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold shadow-btn transition-all active:scale-95"
          style={{ background: 'linear-gradient(135deg,#0071BC,#2E3192)' }}>
          <Plus className="w-4 h-4" /> Add Slide
        </button>
      </div>

      {/* Slides list */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-brand-violet" /></div>
      ) : (
        <div className="space-y-3">
          {slides.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl shadow-card border border-gray-50">
              <Image className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 font-semibold mb-4">No slides yet. Add your first hero slide.</p>
              <button onClick={openNew} className="btn-rainbow px-8 py-2.5">Add First Slide</button>
            </div>
          )}
          {slides.map((slide, idx) => (
            <div key={slide._id}
              className={`bg-white rounded-2xl shadow-card border overflow-hidden transition-all ${slide.active ? 'border-gray-100' : 'border-dashed border-gray-200 opacity-60'}`}>
              <div className="flex items-start gap-4 p-4">
                {/* Thumbnail */}
                <div className="w-24 h-16 sm:w-32 sm:h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0 relative">
                  {getThumbUrl(slide) ? (
                    slide.mediaType === 'video' ? (
                      <div className="w-full h-full flex items-center justify-center bg-gray-900">
                        <Video className="w-6 h-6 text-white/70" />
                      </div>
                    ) : (
                      <img src={getThumbUrl(slide)} alt={slide.title} className="w-full h-full object-cover"
                        onError={e => { e.target.src='https://placehold.co/128x80/FDFAF6/aaa?text=Slide'; }} />
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <Image className="w-6 h-6" />
                    </div>
                  )}
                  {/* Type badge */}
                  <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-bold capitalize">
                    {slide.type || 'custom'}
                  </div>
                  {slide.mediaType === 'video' && (
                    <div className="absolute top-1 right-1 bg-purple-600 text-white text-[9px] px-1 py-0.5 rounded font-bold">VID</div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-charcoal-950 truncate">{slide.title || <span className="text-gray-300 italic">No title</span>}</p>
                    {!slide.active && <span className="badge bg-gray-100 text-gray-500 text-[10px]">Hidden</span>}
                  </div>
                  <p className="text-sm text-gray-400 truncate">{slide.subtitle}</p>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-400">
                    <Link2 className="w-3 h-3" />
                    <span className="capitalize">{slide.linkType}:</span>
                    <span className="font-mono text-charcoal-600 truncate max-w-[120px]">{slide.linkValue || '—'}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); moveSlide(slide._id, 'up'); }} disabled={idx===0}
                    className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 disabled:opacity-20 transition-colors">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); moveSlide(slide._id, 'down'); }} disabled={idx===slides.length-1}
                    className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 disabled:opacity-20 transition-colors">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); toggleActive(slide); }}
                    className="p-2 rounded-xl hover:bg-gray-100 transition-colors" title={slide.active ? 'Hide' : 'Show'}>
                    {slide.active ? <Eye className="w-4 h-4 text-brand-green" /> : <EyeOff className="w-4 h-4 text-gray-300" />}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); openEdit(slide); }}
                    className="p-2 rounded-xl hover:bg-blue-50 text-blue-400 hover:text-blue-600 transition-colors">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(slide._id); }}
                    className="p-2 rounded-xl hover:bg-red-50 text-red-300 hover:text-brand-red transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Edit / Add Modal ──────────────────────────────────────────────────── */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto admin-scroll animate-scale-in">

            <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b border-gray-100 z-10">
              <h3 className="font-display text-lg font-black text-charcoal-950">
                {editing === 'new' ? 'Add New Slide' : 'Edit Slide'}
              </h3>
              <button onClick={closeEdit} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">

              {/* Media upload */}
              <div>
                <label className="text-xs font-black text-charcoal-600 uppercase tracking-wider mb-2 block">
                  Media (Image or Video)
                </label>

                {/* File upload area */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-2xl p-5 flex flex-col items-center gap-2 cursor-pointer hover:border-brand-blue hover:bg-blue-50/30 transition-all"
                >
                  <Upload className="w-6 h-6 text-gray-400" />
                  <p className="text-sm font-semibold text-charcoal-700">Upload image or video</p>
                  <p className="text-xs text-gray-400">JPG, PNG, WebP, MP4, WebM — max 50 MB</p>
                  <input ref={fileInputRef} type="file" accept="image/*,video/*" onChange={handleFileChange} className="hidden" />
                </div>

                {/* Preview */}
                {mediaPreview && (
                  <div className="mt-3 relative rounded-xl overflow-hidden bg-gray-100">
                    {form.mediaType === 'video' ? (
                      <video src={mediaPreview} controls className="w-full max-h-40 object-contain bg-black" />
                    ) : (
                      <img src={mediaPreview} alt="" className="w-full h-32 object-cover" />
                    )}
                    <button onClick={() => { setMediaFile(null); setMediaPreview(''); }}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-lg hover:bg-red-600">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* OR URL input */}
                <div className="mt-3">
                  <p className="text-xs text-gray-400 mb-1.5 text-center">— or enter a URL directly —</p>
                  <input
                    value={form.imageUrl}
                    onChange={e => {
                      setForm(p => ({ ...p, imageUrl: e.target.value, mediaUrl: e.target.value }));
                      if (!mediaFile && e.target.value) setMediaPreview(e.target.value);
                    }}
                    className="input-field text-sm" placeholder="https://..." />
                </div>
              </div>

              {/* Slide Type */}
              <div>
                <label className="text-xs font-black text-charcoal-600 uppercase tracking-wider mb-2 block">Slide Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {SLIDE_TYPES.map(({ value, label, icon: Icon }) => (
                    <button key={value} onClick={() => setForm(p => ({ ...p, type: value }))}
                      className="flex flex-col items-center gap-1 py-2.5 rounded-xl border-2 text-[11px] font-bold transition-all"
                      style={form.type === value
                        ? { background: '#EFF6FF', color: '#1D4ED8', borderColor: '#BFDBFE' }
                        : { borderColor: '#e5e7eb', color: '#6b7280' }}>
                      <Icon className="w-4 h-4" /> {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Media Type toggle */}
              <div>
                <label className="text-xs font-black text-charcoal-600 uppercase tracking-wider mb-2 block">Media Type</label>
                <div className="flex gap-2">
                  {['image','video'].map(mt => (
                    <button key={mt} onClick={() => setForm(p => ({ ...p, mediaType: mt }))}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 text-sm font-bold transition-all capitalize"
                      style={form.mediaType === mt
                        ? { background: '#F0FDF4', color: '#166534', borderColor: '#A7F3D0' }
                        : { borderColor: '#e5e7eb', color: '#6b7280' }}>
                      {mt === 'image' ? <Image className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                      {mt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title + Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-black text-charcoal-600 uppercase tracking-wider mb-1.5 block">Title</label>
                  <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                    className="input-field" placeholder="Sale — Up to 50% Off" />
                </div>
                <div>
                  <label className="text-xs font-black text-charcoal-600 uppercase tracking-wider mb-1.5 block">Badge Text</label>
                  <input value={form.badge} onChange={e => setForm(p => ({ ...p, badge: e.target.value }))}
                    className="input-field" placeholder="✦ New Arrivals" />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-charcoal-600 uppercase tracking-wider mb-1.5 block">Subtitle</label>
                <textarea value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))}
                  rows={2} className="input-field resize-none" placeholder="Discover India's finest handloom sarees…" />
              </div>

              <div>
                <label className="text-xs font-black text-charcoal-600 uppercase tracking-wider mb-1.5 block">CTA Button Text</label>
                <input value={form.ctaText} onChange={e => setForm(p => ({ ...p, ctaText: e.target.value }))}
                  className="input-field" placeholder="Shop Now" />
              </div>

              {/* Link Type */}
              <div>
                <label className="text-xs font-black text-charcoal-600 uppercase tracking-wider mb-2 block">
                  <Link2 className="w-3.5 h-3.5 inline mr-1" />Link Type
                </label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {LINK_TYPES.map(({ value, label, icon: Icon }) => (
                    <button key={value} onClick={() => setForm(p => ({ ...p, linkType: value, linkValue: '' }))}
                      className="flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 text-xs font-bold transition-all"
                      style={form.linkType === value
                        ? { background: '#EFF6FF', color: '#1D4ED8', borderColor: '#BFDBFE' }
                        : { borderColor: '#e5e7eb', color: '#6b7280' }}>
                      <Icon className="w-4 h-4" /> {label}
                    </button>
                  ))}
                </div>

                {form.linkType === 'product' && (
                  <select value={form.linkValue} onChange={e => setForm(p => ({ ...p, linkValue: e.target.value }))} className="input-field">
                    <option value="">Select a product…</option>
                    {products.map(p => <option key={p._id} value={p._id}>{p.title.slice(0,50)}</option>)}
                  </select>
                )}
                {form.linkType === 'category' && (
                  <select value={form.linkValue} onChange={e => setForm(p => ({ ...p, linkValue: e.target.value }))} className="input-field">
                    <option value="">Select a category…</option>
                    {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                  </select>
                )}
                {form.linkType === 'url' && (
                  <input value={form.linkValue} onChange={e => setForm(p => ({ ...p, linkValue: e.target.value }))}
                    className="input-field" placeholder="https://…" />
                )}
              </div>

              {/* Active toggle */}
              <label className="flex items-center gap-3 cursor-pointer">
                <div className={`w-11 h-6 rounded-full transition-all relative ${form.active ? 'bg-brand-green' : 'bg-gray-200'}`}
                  onClick={() => setForm(p => ({ ...p, active: !p.active }))}>
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.active ? 'left-5' : 'left-0.5'}`} />
                </div>
                <span className="text-sm font-semibold text-charcoal-800">
                  {form.active ? 'Visible on storefront' : 'Hidden from storefront'}
                </span>
              </label>

              <div className="flex gap-3 pt-1">
                <button onClick={closeEdit} className="flex-1 py-3 rounded-xl text-sm font-bold border-2 border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 py-3 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-btn"
                  style={{ background: 'linear-gradient(135deg,#0071BC,#2E3192)' }}>
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving…' : 'Save Slide'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
