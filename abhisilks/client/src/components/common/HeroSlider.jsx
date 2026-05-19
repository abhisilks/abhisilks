/**
 * HeroSlider.jsx — Single Source of Truth
 * Fetches from /api/slides, used in BOTH mobile and desktop layouts.
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

const FALLBACK_SLIDES = [
  {
    _id: 'f1',
    title: 'Fashion &',
    subtitle: "Discover India's finest handloom sarees — curated for the modern Indian woman who values tradition and style.",
    badge: '✦ New Season Arrivals',
    ctaText: 'Explore Collections',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700&q=80',
    linkType: 'url',
    linkValue: '',
  },
  {
    _id: 'f2',
    title: 'Bridal',
    subtitle: 'Magnificent Banarasi and Kanjivaram silks handwoven with pure gold zari for your most precious moments.',
    badge: '✦ Bridal Collection',
    ctaText: 'Shop Bridal',
    imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=700&q=80',
    linkType: 'category',
    linkValue: 'Banarasi',
  },
];

export function useHeroSlides() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import('../../api/axios').then(({ default: API }) => {
      API.get('/slides')
        .then(({ data }) => setSlides(data?.length > 0 ? data : FALLBACK_SLIDES))
        .catch(() => setSlides(FALLBACK_SLIDES))
        .finally(() => setLoading(false));
    });
  }, []);

  return { slides, loading };
}

export default function HeroSlider({ onCategorySelect, compact = false }) {
  const navigate = useNavigate();
  const { slides, loading } = useHeroSlides();
  const [current, setCurrent] = useState(0);
  const timer = useRef(null);

  const resetTimer = useCallback(() => {
    clearInterval(timer.current);
    timer.current = setInterval(() => setCurrent(p => (p + 1) % slides.length), 5500);
  }, [slides.length]);

  useEffect(() => {
    if (!slides.length) return;
    resetTimer();
    return () => clearInterval(timer.current);
  }, [slides.length, resetTimer]);

  const go = (i) => { setCurrent(i); resetTimer(); };
  const prev = () => go((current - 1 + slides.length) % slides.length);
  const next = () => go((current + 1) % slides.length);

  const handleSlideClick = useCallback((slide) => {
    if (!slide) return;
    if (slide.linkType === 'product' && slide.linkValue) {
      navigate(`/product/${slide.linkValue}`);
    } else if (slide.linkType === 'category' && slide.linkValue) {
      onCategorySelect?.(slide.linkValue);
      window.scrollTo({ top: compact ? 300 : 500, behavior: 'smooth' });
    } else if (slide.linkType === 'url' && slide.linkValue) {
      window.open(slide.linkValue, '_blank', 'noopener');
    } else {
      window.scrollTo({ top: compact ? 300 : 500, behavior: 'smooth' });
    }
  }, [navigate, onCategorySelect, compact]);

  if (loading) {
    return (
      <div
        className="w-full animate-pulse rounded-2xl"
        style={{
          minHeight: compact ? '220px' : 'clamp(380px,55vw,580px)',
          background: 'linear-gradient(135deg,#1E2028,#33353F)',
        }}
      />
    );
  }

  if (!slides.length) {
    return (
      <div
        className="w-full rounded-2xl flex items-center justify-center"
        style={{ minHeight: compact ? '220px' : '380px', background: 'linear-gradient(135deg,#FFE5EC,#E3F2FD)' }}
      >
        <p className="text-gray-400 font-medium">No slides available</p>
      </div>
    );
  }

  const slide = slides[current];

  return (
    <div
      className="relative overflow-hidden w-full"
      style={{
        background: 'linear-gradient(135deg,#1E2028 0%,#33353F 100%)',
        minHeight: compact ? 'clamp(220px,45vw,360px)' : 'clamp(380px,55vw,580px)',
        borderRadius: compact ? '1.25rem' : 0,
      }}
    >
      {/* Decorative orbs */}
      <div className="absolute top-1/4 left-1/4 w-48 h-48 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: '#E8272A' }} />
      <div className="absolute bottom-1/4 right-1/4 w-36 h-36 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: '#0071BC' }} />

      <div
        className={`max-w-7xl mx-auto flex flex-col md:flex-row items-center h-full gap-6 ${
          compact ? 'px-5 py-8' : 'px-4 sm:px-6 lg:px-8 py-10 md:py-16'
        }`}
        style={{ minHeight: 'inherit' }}
      >
        {/* Text side */}
        <div className="flex-1 z-10 text-center md:text-left" key={slide._id}>
          {slide.badge && (
            <span className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full mb-4 border"
              style={{ background: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)', color: '#FFC20E' }}>
              <Sparkles className="w-3 h-3" /> {slide.badge}
            </span>
          )}
          <h1
            className="font-display font-black leading-none mb-3"
            style={{ fontSize: compact ? 'clamp(1.6rem,5vw,2.8rem)' : 'clamp(2rem,6vw,4rem)' }}
          >
            <span className="block text-white">{slide.title}</span>
            {slide.subtitle && (
              <span
                className="block text-rainbow mt-1 font-normal"
                style={{ fontSize: compact ? 'clamp(1rem,3vw,1.5rem)' : 'clamp(1.2rem,3.5vw,2rem)' }}
              >
                {slide.subtitle.split(' ').slice(0, 3).join(' ')}…
              </span>
            )}
          </h1>
          {!compact && (
            <p className="text-white/70 text-sm sm:text-base leading-relaxed max-w-lg mb-6 mx-auto md:mx-0">
              {slide.subtitle}
            </p>
          )}
          <div className={`flex flex-wrap gap-3 justify-center md:justify-start ${compact ? 'mt-3' : 'mt-4'}`}>
            <button
              onClick={() => handleSlideClick(slide)}
              className="btn-rainbow flex items-center gap-2 px-5 py-2.5 text-sm font-bold"
            >
              {slide.ctaText || 'Shop Now'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {!compact && (
            <div className="flex gap-6 mt-6 justify-center md:justify-start">
              {[['500+', 'Sarees'], ['8', 'Collections'], ['10k+', 'Customers']].map(([n, l]) => (
                <div key={l}>
                  <p className="text-xl font-black font-display text-rainbow">{n}</p>
                  <p className="text-xs text-white/50 font-medium">{l}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Image side */}
        <div className="flex-1 flex justify-center md:justify-end z-10 w-full max-w-xs md:max-w-none">
          {slide.mediaType === 'video' && slide.mediaUrl ? (
            <video
              src={slide.mediaUrl}
              autoPlay muted loop playsInline
              className="rounded-3xl shadow-2xl object-cover cursor-pointer"
              style={{ width: compact ? '160px' : '260px', height: compact ? '210px' : '340px' }}
              onClick={() => handleSlideClick(slide)}
            />
          ) : (
            <div
              className="relative cursor-pointer"
              style={{ width: compact ? '160px' : '260px', height: compact ? '210px' : '340px' }}
              onClick={() => handleSlideClick(slide)}
            >
              <div className="absolute inset-0 rounded-3xl rotate-2 opacity-30"
                style={{ background: 'linear-gradient(135deg,#E8272A,#8B2FC9)' }} />
              <img
                src={slide.mediaUrl || slide.imageUrl}
                alt={slide.title}
                className="relative w-full h-full object-cover rounded-3xl shadow-2xl -rotate-1 hover:rotate-0 transition-transform duration-700"
                loading="lazy"
                onError={e => { e.target.src = 'https://placehold.co/260x340/E8272A/fff?text=AbhiSilks'; }}
              />
              {!compact && (
                <div className="absolute -bottom-3 -right-3 bg-white rounded-2xl px-3 py-2 shadow-card-lg">
                  <p className="text-xs text-gray-500">Starting from</p>
                  <p className="font-black text-base text-charcoal-950">₹3,200</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Prev / Next arrows (desktop) */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-all hidden md:flex"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={next}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-all hidden md:flex"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              className={`h-1.5 rounded-full transition-all ${i === current ? 'w-8 bg-amber-400' : 'w-2 bg-white/30 hover:bg-white/60'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
