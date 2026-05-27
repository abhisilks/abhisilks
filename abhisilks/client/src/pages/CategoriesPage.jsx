// client/src/pages/CategoriesPage.jsx
// FIXES:
//   1. Clicking category now navigates to Home with category filter active
//   2. Sub-categories supported (parentId field)
//   3. Mobile grid properly responsive
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Grid3X3, Search, ChevronRight } from 'lucide-react';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BottomNav from '../components/ui/BottomNav';

const PASTEL_CYCLE = [
  '#FFE5EC','#E3F2FD','#FFF8E1','#E8F5E9',
  '#F3E5F5','#FFF3E0','#E8EAF6','#FCE4EC',
];
const EMOJI_CYCLE = ['🧵','🪡','✨','👘','🌺','💎','🌸','🏺'];

export default function CategoriesPage() {
  const navigate  = useNavigate();
  const [cats, setCats]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [expanded, setExpanded] = useState(null); // expanded parent category

  useEffect(() => {
    API.get('/categories')
      .then(({ data }) => setCats(data || []))
      .catch(() => setCats([]))
      .finally(() => setLoading(false));
  }, []);

  // ── KEY FIX: navigate to Home with ?cat= param which Home.jsx reads ──
  const handleCat = (name) => {
    navigate(`/?cat=${encodeURIComponent(name)}`);
  };

  // Split categories into parents and children
  const parents  = cats.filter(c => !c.parentId);
  const children = cats.filter(c => !!c.parentId);

  const getChildren = (parentId) =>
    children.filter(c => c.parentId?.toString() === parentId?.toString());

  const filtered = parents.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-silk-cream">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24">

        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-950">
            Our Collections
          </h1>
          <div className="divider-rainbow w-20 mx-auto my-3" />
          <p className="text-gray-500 text-sm sm:text-base">
            {cats.length} heritage weaving traditions
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search categories…"
            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-brand-red" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Grid3X3 className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="text-gray-400 font-semibold">
              {search ? `No categories matching "${search}"` : 'No categories yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((cat, idx) => {
              const bg       = cat.color ? `${cat.color}22` : PASTEL_CYCLE[idx % PASTEL_CYCLE.length];
              const emoji    = cat.emoji || EMOJI_CYCLE[idx % EMOJI_CYCLE.length];
              const subs     = getChildren(cat._id);
              const isExpand = expanded === cat._id;

              return (
                <div key={cat._id || cat.name}
                  className="bg-white rounded-2xl border-2 border-gray-100 overflow-hidden transition-all">

                  {/* Main category row */}
                  <div className="flex items-center gap-3 p-4">
                    {/* Emoji */}
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-sm"
                      style={{ background: bg }}
                    >
                      {emoji}
                    </div>

                    {/* Name + description */}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-charcoal-900 text-base leading-tight">{cat.name}</p>
                      {cat.description && (
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{cat.description}</p>
                      )}
                      {subs.length > 0 && (
                        <p className="text-xs text-gray-400 mt-0.5">{subs.length} sub-categories</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {/* Browse button — KEY FIX: this now works correctly */}
                      <button
                        onClick={() => handleCat(cat.name)}
                        className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all active:scale-95"
                        style={{ background: cat.color || '#8B2FC9' }}
                      >
                        Browse
                      </button>

                      {/* Expand sub-categories if any */}
                      {subs.length > 0 && (
                        <button
                          onClick={() => setExpanded(p => p === cat._id ? null : cat._id)}
                          className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 transition-all"
                        >
                          <ChevronRight
                            className={`w-4 h-4 text-gray-400 transition-transform ${isExpand ? 'rotate-90' : ''}`}
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sub-categories (expanded) */}
                  {isExpand && subs.length > 0 && (
                    <div className="border-t border-gray-100 px-4 pb-4 pt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {subs.map((sub, si) => {
                        const subBg = sub.color ? `${sub.color}18` : PASTEL_CYCLE[si % PASTEL_CYCLE.length];
                        return (
                          <button
                            key={sub._id}
                            onClick={() => handleCat(sub.name)}
                            className="flex items-center gap-2 p-2.5 rounded-xl border border-gray-100 hover:border-transparent hover:shadow-card transition-all active:scale-95 text-left group"
                            style={{ background: subBg }}
                          >
                            <span className="text-lg">{sub.emoji || '🏷️'}</span>
                            <span className="text-xs font-bold text-charcoal-800 line-clamp-1 group-hover:text-charcoal-950">
                              {sub.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
      <div className="h-16 md:hidden" />
      <BottomNav />
    </div>
  );
}
