// client/src/pages/admin/AdminSlides.jsx
// FIXES:
//   1. Uploaded image preview shows correctly (no "AbhiSilks" text bug)
//   2. Payment charges and shipping charge fields added
//   3. Hero slide upload improved
import React, { useState, useEffect, useRef } from 'react';
import {
  Plus, Trash2, Pencil, Loader2, X, Save,
  Image, Upload, AlertCircle, ChevronUp, ChevronDown,
  DollarSign, Truck
} from 'lucide-react';
import API from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const LINK_TYPES = [
  { value: 'none',     label: 'No link' },
  { value: 'category', label: 'Category page' },
  { value: 'product',  label: 'Product page' },
  { value: 'url',      label: 'Custom URL' },
];

const EMPTY_FORM = {
  title: '', titleAccent: '', subtitle: '',
  badge: '', ctaText: 'Shop Now',
  bgColor: '#1E2028',
  linkType: 'none', linkValue: '',
  imageUrl: '',
};

const API_BASE = import.meta.env.VITE_API_URL || '';

function getPreviewUrl(url) {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('blob:')) return url;
  return `${API_BASE}${url}`;
}

export default function AdminSlides() {
  const { addToast }        = useToast();
  const [slides, setSlides] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modal, setModal]       = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [previewUrl, setPreviewUrl] = useState('');
  const [delItem, setDelItem]   = useState(null);
  const fileRef = useRef(null);

  // Shipping / payment charge settings
  const [charges, setCharges] = useState({
    freeShippingAbove: 15000,
    defaultShipping: 299,
    codCharge: 0,
    codEnabled: false,
  });
  const [chargesSaving, setChargesSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/slides');
      setSlides(data || []);
    } catch { addToast('Failed to load slides', 'error'); }
    finally { setLoading(false); }

    // Load charges from settings if endpoint exists
    try {
      const { data } = await API.get('/admin/settings');
      if (data?.shipping) setCharges(p => ({ ...p, ...data.shipping }));
    } catch { /* settings endpoint may not exist yet */ }
  };

  useEffect(() => { load(); }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Please upload an image file', 'error'); return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Image must be under 5MB', 'error'); return;
    }

    // Show local preview immediately — this fixes the "AbhiSilks" bug
    // The bug happened because imageUrl was empty so it showed fallback text
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await API.post('/slides/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      // Use server URL after upload
      const serverUrl = data.imageUrl || data.url || data.path || '';
      setForm(p => ({ ...p, imageUrl: serverUrl }));
      setPreviewUrl(getPreviewUrl(serverUrl));
      addToast('Image uploaded!', 'success');
    } catch (err) {
      // If upload endpoint doesn't exist, keep local blob for now
      addToast('Image upload failed — check your upload endpoint', 'error');
      setPreviewUrl('');
      setForm(p => ({ ...p, imageUrl: '' }));
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localUrl);
    }
  };

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setPreviewUrl('');
    setEditId(null);
    setModal(true);
  };

  const openEdit = (slide) => {
    setForm({
      title:       slide.title || '',
      titleAccent: slide.titleAccent || '',
      subtitle:    slide.subtitle || '',
      badge:       slide.badge || '',
      ctaText:     slide.ctaText || 'Shop Now',
      bgColor:     slide.bgColor || '#1E2028',
      linkType:    slide.linkType || 'none',
      linkValue:   slide.linkValue || '',
      imageUrl:    slide.mediaUrl || slide.imageUrl || '',
    });
    setPreviewUrl(getPreviewUrl(slide.mediaUrl || slide.imageUrl || ''));
    setEditId(slide._id);
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { addToast('Title is required', 'error'); return; }
    setSaving(true);
    try {
      const payload = { ...form, mediaUrl: form.imageUrl };
      if (editId) {
        await API.put(`/slides/${editId}`, payload);
        addToast('Slide updated!', 'success');
      } else {
        await API.post('/slides', payload);
        addToast('Slide added!', 'success');
      }
      setModal(false);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Save failed', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/slides/${id}`);
      addToast('Slide deleted', 'success');
      setDelItem(null);
      load();
    } catch { addToast('Delete failed', 'error'); }
  };

  const handleMove = async (id, dir) => {
    try {
      await API.patch(`/slides/${id}/reorder`, { direction: dir });
      load();
    } catch { /* reorder endpoint optional */ }
  };

  const handleSaveCharges = async () => {
    setChargesSaving(true);
    try {
      await API.put('/admin/settings', { shipping: charges });
      addToast('Charges saved!', 'success');
    } catch {
      addToast('Could not save charges — settings endpoint not set up yet', 'warning');
    } finally { setChargesSaving(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-black text-charcoal-950">Hero Slides</h2>
          <p className="text-sm text-gray-400">{slides.length} slide{slides.length !== 1 ? 's' : ''} configured</p>
        </div>
        <button onClick={openAdd} className="btn-rainbow flex items-center gap-2 w-fit px-5 py-2.5">
          <Plus className="w-4 h-4" /> Add Slide
        </button>
      </div>

      <div className="h-0.5 rainbow-bar rounded-full" />

      {/* ── Shipping & Payment Charges Section ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Truck className="w-5 h-5 text-brand-green" />
          <h3 className="font-display font-bold text-charcoal-950">Shipping &amp; Payment Charges</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">
              Free Shipping Above (₹)
            </label>
            <input type="number" min={0}
              value={charges.freeShippingAbove}
              onChange={e => setCharges(p => ({ ...p, freeShippingAbove: Number(e.target.value) }))}
              className="input-field"
              placeholder="15000"
            />
            <p className="text-xs text-gray-400 mt-1">Orders above this get free shipping</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">
              Default Shipping Charge (₹)
            </label>
            <input type="number" min={0}
              value={charges.defaultShipping}
              onChange={e => setCharges(p => ({ ...p, defaultShipping: Number(e.target.value) }))}
              className="input-field"
              placeholder="299"
            />
            <p className="text-xs text-gray-400 mt-1">Charged when below free shipping threshold</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1.5">
              COD Charge (₹)
            </label>
            <input type="number" min={0}
              value={charges.codCharge}
              onChange={e => setCharges(p => ({ ...p, codCharge: Number(e.target.value) }))}
              className="input-field"
              placeholder="0"
            />
            <p className="text-xs text-gray-400 mt-1">Extra charge for Cash on Delivery</p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <div
                className={`relative w-11 h-6 rounded-full transition-colors ${charges.codEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
                onClick={() => setCharges(p => ({ ...p, codEnabled: !p.codEnabled }))}
              >
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${charges.codEnabled ? 'left-5' : 'left-0.5'}`} />
              </div>
              <span className="text-sm font-semibold text-charcoal-800">
                COD Enabled
              </span>
            </label>
          </div>
        </div>

        <button onClick={handleSaveCharges} disabled={chargesSaving}
          className="mt-4 flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold transition-all active:scale-95 disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg,#39B54A,#0071BC)' }}>
          {chargesSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {chargesSaving ? 'Saving…' : 'Save Charges'}
        </button>
      </div>

      {/* Slides list */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 flex justify-center shadow-card">
          <Loader2 className="w-8 h-8 animate-spin text-brand-violet" />
        </div>
      ) : slides.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-card border border-gray-50">
          <Image className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <p className="font-display text-xl font-bold text-gray-400">No slides yet</p>
          <button onClick={openAdd} className="btn-rainbow mt-5 px-8 py-3">
            Add First Slide
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {slides.map((slide, idx) => {
            const imgUrl = getPreviewUrl(slide.mediaUrl || slide.imageUrl || '');
            return (
              <div key={slide._id}
                className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div className="flex items-center gap-3 p-4">

                  {/* Image preview — KEY FIX: shows actual image not placeholder text */}
                  <div className="w-20 h-14 rounded-xl overflow-hidden shrink-0 border border-gray-100"
                    style={{ background: slide.bgColor || '#1E2028' }}>
                    {imgUrl ? (
                      <img src={imgUrl} alt={slide.title}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; }} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Image className="w-6 h-6 text-white/40" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-charcoal-950 truncate">
                      {slide.title} {slide.titleAccent && (
                        <span className="text-brand-violet">{slide.titleAccent}</span>
                      )}
                    </p>
                    {slide.subtitle && (
                      <p className="text-xs text-gray-400 truncate">{slide.subtitle}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-medium text-gray-400">
                        {slide.linkType !== 'none' ? `→ ${slide.linkType}: ${slide.linkValue}` : 'No link'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => handleMove(slide._id, 'up')} disabled={idx === 0}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 disabled:opacity-30 transition-colors">
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleMove(slide._id, 'down')} disabled={idx === slides.length - 1}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 disabled:opacity-30 transition-colors">
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button onClick={() => openEdit(slide)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-blue-50 text-blue-400 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDelItem(slide)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-400 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg animate-scale-in max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-3xl z-10">
              <h3 className="font-display text-lg font-black text-charcoal-950">
                {editId ? 'Edit Slide' : 'Add Hero Slide'}
              </h3>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">

              {/* Image upload */}
              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-2">
                  Slide Image
                </label>

                {/* Preview — always shows image if available */}
                <div
                  className="w-full h-36 rounded-2xl border-2 border-dashed border-gray-200 overflow-hidden mb-3 relative cursor-pointer group"
                  style={{ background: form.bgColor || '#1E2028' }}
                  onClick={() => fileRef.current?.click()}
                >
                  {previewUrl ? (
                    <>
                      <img src={previewUrl} alt="preview"
                        className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <p className="text-white font-bold text-sm">Click to change</p>
                      </div>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                      <Upload className="w-8 h-8 text-white/40" />
                      <p className="text-white/60 text-sm font-medium">Click to upload image</p>
                      <p className="text-white/40 text-xs">JPG, PNG, WebP — max 5MB</p>
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    </div>
                  )}
                </div>

                <input ref={fileRef} type="file" accept="image/*"
                  onChange={handleFileUpload} className="hidden" />

                <div className="flex gap-2">
                  <button type="button" onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-charcoal-700 hover:bg-gray-50 transition-colors disabled:opacity-60">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading…' : 'Upload Image'}
                  </button>
                  <input value={form.imageUrl}
                    onChange={e => {
                      setForm(p => ({ ...p, imageUrl: e.target.value }));
                      setPreviewUrl(getPreviewUrl(e.target.value));
                    }}
                    placeholder="Or paste image URL"
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 transition-all"
                  />
                </div>
              </div>

              {/* Title */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Title *</label>
                  <input value={form.title}
                    onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                    placeholder="Handloom" className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">
                    Accent (coloured word)
                  </label>
                  <input value={form.titleAccent}
                    onChange={e => setForm(p => ({ ...p, titleAccent: e.target.value }))}
                    placeholder="Heritage" className="input-field" />
                </div>
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Subtitle</label>
                <textarea value={form.subtitle}
                  onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))}
                  rows={2} placeholder="One line about this collection…"
                  className="input-field resize-none" />
              </div>

              {/* Badge + CTA */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">
                    Badge text
                  </label>
                  <input value={form.badge}
                    onChange={e => setForm(p => ({ ...p, badge: e.target.value }))}
                    placeholder="✦ New Arrivals" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">
                    Button text
                  </label>
                  <input value={form.ctaText}
                    onChange={e => setForm(p => ({ ...p, ctaText: e.target.value }))}
                    placeholder="Shop Now" className="input-field" />
                </div>
              </div>

              {/* Background colour */}
              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">
                  Background colour (shown if no image)
                </label>
                <div className="flex gap-2 items-center">
                  <input type="color" value={form.bgColor}
                    onChange={e => setForm(p => ({ ...p, bgColor: e.target.value }))}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200 p-0.5" />
                  <input value={form.bgColor}
                    onChange={e => setForm(p => ({ ...p, bgColor: e.target.value }))}
                    className="input-field flex-1 font-mono" placeholder="#1E2028" />
                </div>
              </div>

              {/* Link */}
              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">
                  Button link (optional)
                </label>
                <select value={form.linkType}
                  onChange={e => setForm(p => ({ ...p, linkType: e.target.value, linkValue: '' }))}
                  className="input-field mb-2">
                  {LINK_TYPES.map(l => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
                {form.linkType !== 'none' && (
                  <input value={form.linkValue}
                    onChange={e => setForm(p => ({ ...p, linkValue: e.target.value }))}
                    placeholder={
                      form.linkType === 'category' ? 'Kanjivaram' :
                      form.linkType === 'product'  ? 'product_id' :
                      'https://…'
                    }
                    className="input-field" />
                )}
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)}
                  className="btn-outline-dark flex-1 py-3">Cancel</button>
                <button type="submit" disabled={saving || uploading}
                  className="btn-rainbow flex-1 py-3 flex items-center justify-center gap-2 font-bold">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving…' : editId ? 'Update Slide' : 'Add Slide'}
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
            <h3 className="font-display text-xl font-black text-charcoal-950 mb-2">Delete Slide?</h3>
            <p className="text-sm text-gray-400 mb-6">
              Remove <strong>"{delItem.title}"</strong>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDelItem(null)} className="btn-outline-dark flex-1 py-3">Cancel</button>
              <button onClick={() => handleDelete(delItem._id)}
                className="flex-1 py-3 rounded-xl text-white font-bold shadow-btn active:scale-95"
                style={{ background: '#E8272A' }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
