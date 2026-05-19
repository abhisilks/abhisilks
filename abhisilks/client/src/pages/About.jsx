import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import WishlistDrawer from '../components/WishlistDrawer';
import BottomNav from '../components/ui/BottomNav';
import { Link } from 'react-router-dom';
import {
  Heart, Shield, Star, Truck, RotateCcw, Video,
  Award, Users, Sparkles, ArrowRight
} from 'lucide-react';

const SECTIONS = [
  {
    icon: Heart,
    color: '#FFE5EC',
    accent: '#E8272A',
    title: 'Our Story',
    content: `AbhiSilks was born from a deep love for India's handloom heritage. Founded by a family of textile artisans from Hyderabad, we set out to preserve and celebrate the timeless art of silk weaving. Each saree in our collection is handpicked directly from master weavers across India's most celebrated silk belts — from Kanjivaram to Banarasi, Chanderi to Paithani.`,
  },
  {
    icon: Sparkles,
    color: '#E3F2FD',
    accent: '#0071BC',
    title: 'Our Mission',
    content: `To bridge the gap between traditional Indian weavers and modern discerning customers. We believe every handloom saree carries the story of its weaver — hours of skilled labour, generations of craft knowledge, and the soul of Indian textile tradition. Our mission is to make that story accessible, affordable, and celebrated.`,
  },
  {
    icon: Star,
    color: '#FFF8E1',
    accent: '#F47920',
    title: 'Our Vision',
    content: `A world where India's handloom artisans thrive, where every Indian woman has access to authentic GI-certified silks, and where the global fashion industry looks to India's weavers as the benchmark for quality and artistry.`,
  },
];

const TRUST_ITEMS = [
  { icon: Video, color: '#F3E5F5', accent: '#8B2FC9', label: 'Video Unboxing', desc: 'Every order ships with a tamper-evident seal and can be unboxed live on video for full transparency.' },
  { icon: RotateCcw, color: '#E8F5E9', accent: '#39B54A', label: 'Easy Returns', desc: 'Changed your mind? Return any unused saree within 7 days with our hassle-free video-verified returns process.' },
  { icon: Shield, color: '#E3F2FD', accent: '#0071BC', label: 'GI Certified', desc: 'Every saree is verified for authenticity. We only source from weavers with Geographical Indication (GI) certification.' },
  { icon: Truck, color: '#FFF8E1', accent: '#F47920', label: 'Free Shipping', desc: 'Complimentary shipping on all orders above ₹15,000. Safe, insured delivery to your doorstep across India.' },
];

const STATS = [
  { icon: Award,  value: '500+', label: 'Handpicked Sarees' },
  { icon: Users,  value: '10k+', label: 'Happy Customers' },
  { icon: Star,   value: '8',    label: 'Heritage Collections' },
  { icon: Heart,  value: '4.9★', label: 'Average Rating' },
];

export default function About() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <CartDrawer />
      <WishlistDrawer />

      {/* Hero */}
      <section
        className="relative overflow-hidden py-16 md:py-24 text-center"
        style={{ background: 'linear-gradient(135deg,#1E2028 0%,#33353F 100%)' }}
      >
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-48 h-48 rounded-full opacity-10 blur-3xl"
            style={{ background: '#E8272A' }} />
          <div className="absolute bottom-1/4 right-1/4 w-36 h-36 rounded-full opacity-10 blur-3xl"
            style={{ background: '#0071BC' }} />
        </div>
        <div className="relative max-w-3xl mx-auto px-4">
          <span className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full mb-6 border"
            style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.15)', color: '#FFC20E' }}>
            <Sparkles className="w-3 h-3" /> Our Story
          </span>
          <h1 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-white mb-4 leading-tight">
            Weaving India's&nbsp;
            <span className="text-rainbow">Soul</span>
          </h1>
          <p className="text-white/60 text-base sm:text-lg leading-relaxed max-w-xl mx-auto">
            From the looms of master craftsmen to your wardrobe — AbhiSilks brings you authentic handloom heritage.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-10 bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {STATS.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#FFE5EC,#E3F2FD)' }}>
                <Icon className="w-5 h-5 text-brand-red" />
              </div>
              <p className="font-display font-black text-2xl text-rainbow">{value}</p>
              <p className="text-xs text-gray-500 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story / Mission / Vision */}
      <section className="max-w-5xl mx-auto px-4 py-14 md:py-20 space-y-10">
        {SECTIONS.map(({ icon: Icon, color, accent, title, content }) => (
          <div
            key={title}
            className="flex flex-col md:flex-row items-start gap-6 p-7 rounded-3xl"
            style={{ background: color }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: `${accent}20` }}
            >
              <Icon className="w-6 h-6" style={{ color: accent }} />
            </div>
            <div>
              <h2 className="font-display font-bold text-2xl text-charcoal-950 mb-3">{title}</h2>
              <p className="text-gray-600 text-base leading-relaxed">{content}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Why choose us */}
      <section className="py-14 md:py-20" style={{ background: 'linear-gradient(135deg,#FDFAF6,#FAF3EA)' }}>
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-charcoal-950 mb-2">Why Choose AbhiSilks?</h2>
            <div className="divider-rainbow w-20 mx-auto my-3" />
            <p className="text-gray-500 text-base">Our commitment to quality, trust, and your satisfaction</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {TRUST_ITEMS.map(({ icon: Icon, color, accent, label, desc }) => (
              <div
                key={label}
                className="flex items-start gap-4 p-6 rounded-2xl bg-white shadow-card hover:shadow-card-lg transition-all hover:-translate-y-0.5"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ background: color }}
                >
                  <Icon className="w-5 h-5" style={{ color: accent }} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-charcoal-950 mb-1">{label}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 md:py-20 text-center px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-charcoal-950 mb-4">
            Begin Your Silk Journey
          </h2>
          <p className="text-gray-500 text-base mb-8">
            Explore 500+ handpicked sarees from India's finest weaving traditions. Delivered to your door.
          </p>
          <Link to="/" className="btn-rainbow inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold">
            Shop Collections <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <Footer />
      <div className="h-16 md:hidden" /> {/* bottom nav spacer */}
      <BottomNav />
    </div>
  );
}
