// AdminSlides — cinematic hero slide manager with multi-image/video, copy-paste, any image type
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus, Trash2, Pencil, Loader2, X, Save,
  Image, Upload, AlertCircle, ChevronUp, ChevronDown,
  Clipboard, Film, Video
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
  badge: '', ctaText: 'Shop Collections',
  bgColor: '#1E2028',
  linkType: 'none', linkValue: '',
  imageUrl: '',
};

const API_BASE = import.meta.env.VITE_API_URL || '';
const toFull = (u) => (!u || u.startsWith('http') || u.startsWith('blob:') || u.startsWith('data:')) ? u : `${API_BASE}${u}`;

export default function AdminSlides() {
  const { addToast }        = useToast();
  const [slides, setSlides] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modal, setModal]       = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [mediaFiles, setMediaFiles] = useState([]); // { file, preview, type }
  const [existingUrls, setExistingUrls] = useState([]);
  const [delItem, setDelItem]   = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);
  const dropRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/slides/all');
      setSlides(data || []);
    } catch { addToast('Failed to load slides', 'error'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  // Paste image from clipboard (Ctrl+V)
  useEffect(() => {
    if (!modal) return;
    const handler = async (e) => {
      const items = Array.from(e.clipboardData?.items || []);
      const imgItem = items.find(i => i.type.startsWith('image/'));
      if (!imgItem) return;
      const file = imgItem.getAsFile();
      if (file) processFiles([file]);
    };
    window.addEventListener('paste', handler);
    return () => window.removeEventListener('paste', handler);
  }, [modal]);

  const processFiles = (files) => {
    const newMedia = Array.from(files).map(file => ({
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith('video/') ? 'video' : 'image',
      name: file.name,
    }));
    setMediaFiles(prev => [...prev, ...newMedia]);
  };

  const handleFileInput = (e) => { if (e.target.files?.length) processFiles(e.target.files); };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files);
  };

  const removeMedia = (idx) => {
    setMediaFiles(prev => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };
  const removeExisting = (url) => setExistingUrls(prev => prev.filter(u => u !== url));

  const uploadAllMedia = async () => {
    if (mediaFiles.length === 0) return [];
    const urls = [];
    for (const m of mediaFiles) {
      const fd = new FormData();
      fd.append('image', m.file);
      try {
        const { data } = await API.post('/slides/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        urls.push(data.imageUrl || data.url || '');
      } catch {
        addToast(`Failed to upload ${m.name}`, 'error');
      }
    }
    return urls;
  };

  const openAdd = () => {
    setForm(EMPTY_FORM); setEditId(null);
    setMediaFiles([]); setExistingUrls([]);
    setModal(true);
  };

  const openEdit = (slide) => {
    setForm({
      title:       slide.title || '',
      titleAccent: slide.titleAccent || '',
      subtitle:    slide.subtitle || '',
      badge:       slide.badge || '',
      ctaText:     slide.ctaText || 'Shop Collections',
      bgColor:     slide.bgColor || '#1E2028',
      linkType:    slide.linkType || 'none',
      linkValue:   slide.linkValue || '',
      imageUrl:    slide.mediaUrl || slide.imageUrl || '',
    });
    const urls = [slide.mediaUrl || slide.imageUrl, ...(slide.mediaUrls || [])].filter(Boolean);
    setExistingUrls([...new Set(urls)]);
    setMediaFiles([]);
    setEditId(slide._id);
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { addToast('Title is required', 'error'); return; }
    setSaving(true);
    setUploading(true);
    try {
      const newUrls  = await uploadAllMedia();
      setUploading(false);
      const allUrls  = [...existingUrls, ...newUrls];
      const payload  = {
        ...form,
        mediaUrl:  allUrls[0] || form.imageUrl || '',
        imageUrl:  allUrls[0] || form.imageUrl || '',
        mediaUrls: allUrls,
      };
      if (editId) {
        await API.put(`/slides/${editId}`, payload);
        addToast('Slide updated!', 'success');
      } else {
        await API.post('/slides', payload);
        addToast('Slide added!', 'success');
      }
      setModal(false); load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Save failed', 'error');
    } finally { setSaving(false); setUploading(false); }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/slides/${id}`);
      addToast('Slide deleted', 'success'); setDelItem(null); load();
    } catch { addToast('Delete failed', 'error'); }
  };

  const handleMove = async (id, dir) => {
    try { await API.patch(`/slides/${id}/reorder`, { direction: dir }); load(); } catch {}
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-black text-charcoal-950">Hero Slides</h2>
          <p className="text-sm text-gray-400">{slides.length} slide{slides.length !== 1 ? 's' : ''} — cinematic full-screen</p>
        </div>
        <button onClick={openAdd} className="btn-rainbow flex items-center gap-2 w-fit px-5 py-2.5">
          <Plus className="w-4 h-4" /> Add Slide
        </button>
      </div>
      <div className="h-0.5 rainbow-bar rounded-full" />

      {loading ? (
        <div className="bg-white rounded-2xl p-12 flex justify-center shadow-card">
          <Loader2 className="w-8 h-8 animate-spin text-brand-violet" />
        </div>
      ) : slides.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-card border border-gray-50">
          <Image className="w-14 h-14 text-gray-200 mx-auto mb-4" />
          <p className="font-display text-xl font-bold text-gray-400">No slides yet</p>
          <button onClick={openAdd} className="btn-rainbow mt-5 px-8 py-3">Add First Slide</button>
        </div>
      ) : (
        <div className="space-y-3">
          {slides.map((slide, idx) => {
            const imgUrl = toFull(slide.mediaUrl || slide.imageUrl || '');
            const extraCount = (slide.mediaUrls || []).length;
            return (
              <div key={slide._id} className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
                <div className="flex items-center gap-3 p-4">
                  <div className="w-24 h-16 rounded-xl overflow-hidden shrink-0 border border-gray-100 relative"
                    style={{ background: slide.bgColor || '#1E2028' }}>
                    {imgUrl ? (
                      <img src={imgUrl} alt={slide.title} className="w-full h-full object-cover"
                        onError={e => { e.target.style.display = 'none'; }} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Image className="w-6 h-6 text-white/40" />
                      </div>
                    )}
                    {extraCount > 1 && (
                      <div className="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] font-bold px-1 rounded">
                        +{extraCount - 1}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-charcoal-950 truncate">
                      {slide.title} {slide.titleAccent && <span className="text-brand-violet">{slide.titleAccent}</span>}
                    </p>
                    {slide.subtitle && <p className="text-xs text-gray-400 truncate">{slide.subtitle}</p>}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-400">
                        {slide.linkType !== 'none' ? `→ ${slide.linkType}: ${slide.linkValue}` : 'No link'}
                      </span>
                    </div>
                  </div>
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

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl animate-scale-in max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-3xl z-10">
              <h3 className="font-display text-lg font-black text-charcoal-950">
                {editId ? 'Edit Slide' : 'Add Hero Slide'}
              </h3>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {/* Media upload area */}
              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-2">
                  Images / Videos <span className="text-gray-400 font-normal">(multiple allowed)</span>
                </label>

                {/* Drop zone */}
                <div
                  ref={dropRef}
                  className={`relative border-2 border-dashed rounded-2xl p-5 transition-all cursor-pointer ${
                    dragOver ? 'border-brand-red bg-red-50' : 'border-gray-200 hover:border-brand-red/40 hover:bg-gray-50'
                  }`}
                  style={{ minHeight: 120 }}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileRef.current?.click()}
                >
                  <div className="flex flex-col items-center gap-2 pointer-events-none">
                    <div className="flex gap-3">
                      <Upload className="w-7 h-7 text-gray-300" />
                      <Clipboard className="w-7 h-7 text-gray-300" />
                      <Video className="w-7 h-7 text-gray-300" />
                    </div>
                    <p className="text-sm font-semibold text-gray-400">
                      Drop files, click to browse, or <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs font-mono">Ctrl+V</kbd> paste
                    </p>
                    <p className="text-xs text-gray-300">Any image or video type • Multiple files OK • Max 50MB each</p>
                  </div>
                  <input ref={fileRef} type="file" accept="image/*,video/*" multiple className="hidden"
                    onChange={handleFileInput} />
                </div>

                {/* Existing server images */}
                {existingUrls.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-bold text-gray-400 mb-2">Current media:</p>
                    <div className="flex flex-wrap gap-2">
                      {existingUrls.map((url, i) => (
                        <div key={i} className="relative group w-20 h-14 rounded-xl overflow-hidden border border-gray-100">
                          <img src={toFull(url)} className="w-full h-full object-cover"
                            onError={e => e.target.style.display='none'} />
                          <button type="button" onClick={() => removeExisting(url)}
                            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <X className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New files preview */}
                {mediaFiles.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-bold text-gray-400 mb-2">New files to upload ({mediaFiles.length}):</p>
                    <div className="flex flex-wrap gap-2">
                      {mediaFiles.map((m, i) => (
                        <div key={i} className="relative group w-20 h-14 rounded-xl overflow-hidden border-2 border-brand-red/30 bg-gray-100">
                          {m.type === 'video' ? (
                            <div className="w-full h-full flex items-center justify-center bg-charcoal-800">
                              <Film className="w-5 h-5 text-white/60" />
                            </div>
                          ) : (
                            <img src={m.preview} className="w-full h-full object-cover" />
                          )}
                          <button type="button" onClick={() => removeMedia(i)}
                            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <X className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Or paste URL */}
                <div className="mt-3">
                  <input value={form.imageUrl}
                    onChange={e => setForm(p => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="Or paste image URL directly"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30"
                  />
                </div>
              </div>

              {/* Title */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Title *</label>
                  <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                    placeholder="Handloom" className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Accent word (coloured)</label>
                  <input value={form.titleAccent} onChange={e => setForm(p => ({ ...p, titleAccent: e.target.value }))}
                    placeholder="Heritage" className="input-field" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Subtitle</label>
                <textarea value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))}
                  rows={2} placeholder="One line about this collection…" className="input-field resize-none" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Badge</label>
                  <input value={form.badge} onChange={e => setForm(p => ({ ...p, badge: e.target.value }))}
                    placeholder="✦ New Arrivals" className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Button text</label>
                  <input value={form.ctaText} onChange={e => setForm(p => ({ ...p, ctaText: e.target.value }))}
                    placeholder="Shop Collections" className="input-field" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Background colour</label>
                <div className="flex gap-2 items-center">
                  <input type="color" value={form.bgColor} onChange={e => setForm(p => ({ ...p, bgColor: e.target.value }))}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200 p-0.5" />
                  <input value={form.bgColor} onChange={e => setForm(p => ({ ...p, bgColor: e.target.value }))}
                    className="input-field flex-1 font-mono" placeholder="#1E2028" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-charcoal-800 mb-1.5">Button link (optional)</label>
                <select value={form.linkType}
                  onChange={e => setForm(p => ({ ...p, linkType: e.target.value, linkValue: '' }))}
                  className="input-field mb-2">
                  {LINK_TYPES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                </select>
                {form.linkType !== 'none' && (
                  <input value={form.linkValue}
                    onChange={e => setForm(p => ({ ...p, linkValue: e.target.value }))}
                    placeholder={
                      form.linkType === 'category' ? 'Narayanpet' :
                      form.linkType === 'product'  ? 'product_id' :
                      'https://…'
                    }
                    className="input-field" />
                )}
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)} className="btn-outline-dark flex-1 py-3">Cancel</button>
                <button type="submit" disabled={saving || uploading}
                  className="btn-rainbow flex-1 py-3 flex items-center justify-center gap-2 font-bold">
                  {(saving || uploading) ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {uploading ? 'Uploading…' : saving ? 'Saving…' : editId ? 'Update Slide' : 'Add Slide'}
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
            <AlertCircle className="w-10 h-10 text-brand-red mx-auto mb-3" />
            <h3 className="font-display text-xl font-black text-charcoal-950 mb-2">Delete Slide?</h3>
            <p className="text-sm text-gray-400 mb-6">Remove <strong>"{delItem.title}"</strong>? Cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDelItem(null)} className="btn-outline-dark flex-1 py-3">Cancel</button>
              <button onClick={() => handleDelete(delItem._id)}
                className="flex-1 py-3 rounded-xl text-white font-bold" style={{ background: '#E8272A' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
