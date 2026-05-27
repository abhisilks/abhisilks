/**
 * HeroSlider.jsx — Flipkart-style full-width banner
 * Mobile: full-width image with text overlay (like Flipkart)
 * Desktop: split layout with text left, image right
 * Fix: uploaded images now show correctly (no "AbhiSilks" placeholder text)
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || '';

const FALLBACK_SLIDES = [
  {
    _id: 'f1',
    title: 'Handloom',
    titleAccent: 'Heritage',
    subtitle: "India's finest handwoven sarees — straight from the weaver's loom to your doorstep.",
    badge: '✦ New Season Arrivals',
    ctaText: 'Shop Collections',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
    bgColor: '#1E2028',
    linkType: 'url', linkValue: '',
  },
  {
    _id: 'f2',
    title: 'Bridal',
    titleAccent: 'Collection',
    subtitle: 'Pure silk Kanjivaram and Banarasi sarees handwoven with real gold zari.',
    badge: '✦ Bridal Special',
    ctaText: 'Explore Bridal',
    imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80',
    bgColor: '#1a0a2e',
    linkType: 'category', linkValue: 'Banarasi',
  },
];

function getImageUrl(slide) {
  const url = slide.mediaUrl || slide.imageUrl || '';
  if (!url) return '';
  if (url.startsWith('http')) return url;
  // Local upload — prepend API base
  return `${API_BASE}${url}`;
}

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

export default function HeroSlider({ onCategorySelect }) {
  const navigate = useNavigate();
  const { slides, loading } = useHeroSlides();
  const [current, setCurrent] = useState(0);
  const [imgError, setImgError] = useState({});
  const timer = useRef(null);

  const resetTimer = useCallback(() => {
    clearInterval(timer.current);
    timer.current = setInterval(() => setCurrent(p => (p + 1) % slides.length), 5000);
  }, [slides.length]);

  useEffect(() => {
    if (!slides.length) return;
    resetTimer();
    return () => clearInterval(timer.current);
  }, [slides.length, resetTimer]);

  // Touch swipe support
  const touchStart = useRef(null);
  const handleTouchStart = (e) => { touchStart.current = e.touches[0].clientX; };
  const handleTouchEnd   = (e) => {
    if (!touchStart.current) return;
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0
        ? setCurrent(p => (p + 1) % slides.length)
        : setCurrent(p => (p - 1 + slides.length) % slides.length);
      resetTimer();
    }
    touchStart.current = null;
  };

  const go   = (i) => { setCurrent(i); resetTimer(); };
  const prev = () => go((current - 1 + slides.length) % slides.length);
  const next = () => go((current + 1) % slides.length);

  const handleCTA = useCallback((slide) => {
    if (!slide) return;
    if (slide.linkType === 'product'  && slide.linkValue) navigate(`/product/${slide.linkValue}`);
    else if (slide.linkType === 'category' && slide.linkValue) {
      onCategorySelect?.(slide.linkValue);
      window.scrollTo({ top: 480, behavior: 'smooth' });
    } else if (slide.linkType === 'url' && slide.linkValue) window.open(slide.linkValue, '_blank', 'noopener');
    else window.scrollTo({ top: 480, behavior: 'smooth' });
  }, [navigate, onCategorySelect]);

  if (loading) {
    return (
      <div className="w-full animate-pulse"
        style={{ height: 'clamp(200px,55vw,480px)', background: 'linear-gradient(135deg,#1E2028,#33353F)' }} />
    );
  }

  const slide    = slides[current];
  const imgUrl   = getImageUrl(slide);
  const imgFailed = imgError[slide._id];

  return (
    <div
      className="relative w-full overflow-hidden select-none"
      style={{
        height: 'clamp(200px,55vw,480px)',
        background: slide.bgColor || 'linear-gradient(135deg,#1E2028,#33353F)',
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* ── BACKGROUND IMAGE (full-width on mobile like Flipkart) ── */}
      {imgUrl && !imgFailed ? (
        <img
          key={slide._id}
          src={imgUrl}
          alt={slide.title}
          className="absolute inset-0 w-full h-full object-cover"
          onError={() => setImgError(p => ({ ...p, [slide._id]: true }))}
          style={{ transition: 'opacity 0.4s ease' }}
        />
      ) : null}

      {/* ── GRADIENT OVERLAY — text readable over any image ── */}
      <div className="absolute inset-0"
        style={{
          background: imgUrl && !imgFailed
            ? 'linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.1) 100%)'
            : 'linear-gradient(135deg,#1E2028 0%,#33353F 100%)',
        }}
      />

      {/* ── CONTENT ── */}
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-lg">

            {/* Badge */}
            {slide.badge && (
              <span
                className="inline-block text-xs font-bold px-3 py-1.5 rounded-full mb-3 sm:mb-4"
                style={{ background: 'rgba(255,198,0,0.2)', color: '#FFC20E', border: '1px solid rgba(255,198,0,0.3)' }}
              >
                {slide.badge}
              </span>
            )}

            {/* Title */}
            <h1
              className="font-display font-black leading-tight text-white"
              style={{ fontSize: 'clamp(1.5rem,5vw,3.2rem)' }}
            >
              {slide.title}
              {slide.titleAccent && (
                <span className="block text-rainbow">{slide.titleAccent}</span>
              )}
            </h1>

            {/* Subtitle */}
            {slide.subtitle && (
              <p
                className="text-white/80 leading-relaxed mt-2 sm:mt-3"
                style={{ fontSize: 'clamp(0.75rem,2vw,1rem)', maxWidth: '420px' }}
              >
                {slide.subtitle}
              </p>
            )}

            {/* CTA */}
            <button
              onClick={() => handleCTA(slide)}
              className="mt-4 sm:mt-5 inline-flex items-center gap-2 font-bold text-white rounded-xl px-5 py-2.5 transition-all active:scale-95 shadow-lg hover:shadow-xl"
              style={{
                background: 'linear-gradient(135deg,#E8272A,#8B2FC9)',
                fontSize: 'clamp(0.75rem,2vw,0.9rem)',
              }}
            >
              {slide.ctaText || 'Shop Now'}
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>
        </div>
      </div>

      {/* ── PREV / NEXT ARROWS ── */}
      {slides.length > 1 && (
        <>
          <button onClick={prev}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center text-white transition-all">
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button onClick={next}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center text-white transition-all">
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </>
      )}

      {/* ── DOTS ── */}
      {slides.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              className={`rounded-full transition-all ${
                i === current ? 'w-6 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
