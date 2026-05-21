// client/src/pages/CategoriesPage.jsx
// Fixes: mobile category grid was broken on small screens
// Full categories page with tap-to-browse functionality
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Grid3X3, Search } from 'lucide-react';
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
  const [cats, setCats]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  useEffect(() => {
    API.get('/categories')
      .then(({ data }) => setCats(data || []))
      .catch(() => setCats([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = cats.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCat = (name) => {
    navigate(`/?cat=${encodeURIComponent(name)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
          /* FIXED: proper responsive grid that works on mobile */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map((cat, idx) => {
              const bg    = cat.color ? `${cat.color}22` : PASTEL_CYCLE[idx % PASTEL_CYCLE.length];
              const emoji = cat.emoji || EMOJI_CYCLE[idx % EMOJI_CYCLE.length];
              return (
                <button
                  key={cat._id || cat.name}
                  onClick={() => handleCat(cat.name)}
                  className="group flex flex-col items-center gap-3 p-4 sm:p-5 rounded-2xl
                    bg-white border-2 border-gray-100 hover:border-transparent
                    hover:shadow-card-lg transition-all duration-200 hover:-translate-y-1
                    active:scale-95 text-center"
                >
                  {/* Emoji tile */}
                  <div
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center
                      text-3xl sm:text-4xl shadow-sm group-hover:scale-110 transition-transform duration-200"
                    style={{ background: bg }}
                  >
                    {emoji}
                  </div>

                  {/* Name */}
                  <div>
                    <p className="text-sm sm:text-base font-bold text-charcoal-900 leading-tight">
                      {cat.name}
                    </p>
                    {cat.description && (
                      <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-2 leading-snug">
                        {cat.description}
                      </p>
                    )}
                  </div>

                  {/* Browse label */}
                  <span
                    className="text-xs font-semibold px-3 py-1 rounded-full opacity-0
                      group-hover:opacity-100 transition-opacity text-white"
                    style={{ background: cat.color || '#8B2FC9' }}
                  >
                    Browse →
                  </span>
                </button>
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
