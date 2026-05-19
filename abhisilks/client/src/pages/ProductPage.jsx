import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star, ShoppingBag, Heart, Share2, Truck, Shield, RotateCcw,
  ChevronLeft, ChevronRight, ZoomIn, Package, CheckCircle,
  Phone, MessageCircle, ArrowLeft, Loader2
} from 'lucide-react';
import API from '../api/axios';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import WishlistDrawer from '../components/WishlistDrawer';
import BottomNav from '../components/ui/BottomNav';

const CATEGORY_COLORS = {
  'Kanjivaram':'#E8272A','Banarasi':'#F47920','Chanderi':'#FFC20E',
  'Paithani':'#39B54A','Patola':'#0071BC','Mysore Silk':'#2E3192',
  'Pochampally':'#8B2FC9','Tussar Silk':'#EC008C',
};

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { toggle, isWishlisted, setIsOpen: openWishlist } = useWishlist();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [qty, setQty]           = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [zoomed, setZoomed]     = useState(false);
  const [adding, setAdding]     = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    API.get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data);
        setActiveImg(0);
        // Fetch related
        return API.get('/products', { params: { category: data.category, limit: 4 } });
      })
      .then(({ data }) => setRelated(data.products.filter(p => p._id !== id)))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  const requireAuth = (action) => {
    if (!user) {
      addToast('Please sign in to continue', 'warning');
      navigate('/login', { state: { from: `/product/${id}` } });
      return false;
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!requireAuth()) return;
    if (!product.stock) return;
    setAdding(true);
    addItem(product, qty);
    addToast(`${product.title.split(' ').slice(0, 3).join(' ')}… added to cart!`, 'success');
    setTimeout(() => setAdding(false), 700);
  };

  const handleBuyNow = () => {
    if (!requireAuth()) return;
    if (!product.stock) return;
    addItem(product, qty);
    navigate('/checkout');
  };

  const handleWishlist = () => {
    if (!requireAuth()) return;
    toggle(product);
    const wishlisted = isWishlisted(product._id);
    addToast(wishlisted ? 'Removed from wishlist' : 'Added to wishlist ❤️', 'success');
    if (!wishlisted) setTimeout(() => openWishlist(true), 300);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: product.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      addToast('Link copied to clipboard!', 'success');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-silk-cream">
      <Navbar />
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-brand-red" />
      </div>
    </div>
  );

  if (!product) return null;

  const images = [product.imageUrl, ...(product.images || [])].filter(Boolean);
  const discount = product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  const catColor = CATEGORY_COLORS[product.category] || '#8B2FC9';
  const wishlisted = isWishlisted(product._id);

  return (
    <div className="min-h-screen bg-silk-cream">
      <Navbar />
      <CartDrawer />
      <WishlistDrawer />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
          <Link to="/" className="hover:text-brand-blue transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <button onClick={() => navigate(`/?cat=${product.category}`)} className="hover:text-brand-blue transition-colors">{product.category}</button>
          <ChevronRight className="w-3 h-3" />
          <span className="text-charcoal-800 line-clamp-1">{product.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* ── IMAGE GALLERY ─────────────────────────────── */}
          <div className="space-y-3">
            {/* Main image */}
            <div className="relative bg-white rounded-3xl overflow-hidden shadow-card aspect-square cursor-zoom-in group"
              onClick={() => setZoomed(true)}>
              <img src={images[activeImg]} alt={product.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={e => { e.target.src = `https://placehold.co/600x600/${catColor.replace('#','')}/fff?text=${encodeURIComponent(product.category)}`; }} />

              {/* Badges overlay */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.isFeatured && (
                  <span className="badge text-white text-xs shadow-sm" style={{ background: 'linear-gradient(90deg,#E8272A,#8B2FC9)' }}>⭐ Featured</span>
                )}
                {discount > 0 && (
                  <span className="badge bg-green-500 text-white text-xs shadow-sm">{discount}% OFF</span>
                )}
                {product.stock > 0 && product.stock < 5 && (
                  <span className="badge bg-amber-500 text-white text-xs">Only {product.stock} left!</span>
                )}
              </div>

              {/* Zoom icon */}
              <div className="absolute bottom-4 right-4 w-10 h-10 bg-white/90 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-card">
                <ZoomIn className="w-5 h-5 text-charcoal-700" />
              </div>

              {/* Image navigation arrows */}
              {images.length > 1 && (
                <>
                  <button onClick={(e) => { e.stopPropagation(); setActiveImg(p => (p - 1 + images.length) % images.length); }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow-card hover:shadow-card-lg transition-all">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setActiveImg(p => (p + 1) % images.length); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow-card hover:shadow-card-lg transition-all">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)}
                    className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${activeImg === i ? 'border-brand-red shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={img} alt={`${product.title} ${i+1}`} className="w-full h-full object-cover"
                      onError={e => { e.target.src = 'https://placehold.co/64x64/E8272A/fff?text=S'; }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── PRODUCT INFO ──────────────────────────────── */}
          <div className="space-y-5">
            {/* Category + title */}
            <div>
              <span className="badge text-white text-sm mb-2 inline-block" style={{ background: catColor }}>
                {product.category}
              </span>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-charcoal-950 leading-tight mt-1">
                {product.title}
              </h1>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={`w-4 h-4 ${i <= Math.round(product.rating) ? 'fill-brand-yellow text-brand-yellow' : 'text-gray-200 fill-gray-200'}`} />
                ))}
              </div>
              <span className="text-sm font-semibold text-charcoal-800">{product.rating}</span>
              <span className="text-sm text-gray-400">({product.reviewCount} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 py-3 border-y border-gray-100">
              <span className="text-3xl font-black text-charcoal-950">₹{product.price.toLocaleString('en-IN')}</span>
              {product.originalPrice > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                  <span className="badge bg-green-100 text-green-700 text-sm font-bold">Save {discount}%</span>
                </>
              )}
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Fabric', product.fabric],
                ['Origin', product.origin],
                ['Colour', product.color],
                ['Stock', product.stock > 0 ? `${product.stock} units` : 'Out of Stock'],
              ].filter(([,v]) => v).map(([k,v]) => (
                <div key={k} className="bg-white rounded-xl p-3 border border-gray-100">
                  <p className="text-xs text-gray-400 font-medium">{k}</p>
                  <p className="text-sm font-bold text-charcoal-900 mt-0.5">{v}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            {product.description && (
              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <p className="text-sm font-bold text-charcoal-800 mb-2">About this saree</p>
                <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Quantity selector */}
            {product.stock > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-charcoal-700">Quantity:</span>
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl p-1">
                  <button onClick={() => setQty(p => Math.max(1, p - 1))}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-charcoal-700 font-bold transition-colors">−</button>
                  <span className="w-10 text-center font-bold text-charcoal-950">{qty}</span>
                  <button onClick={() => setQty(p => Math.min(product.stock, p + 1))}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-charcoal-700 font-bold transition-colors">+</button>
                </div>
                <span className="text-xs text-gray-400">(Max: {product.stock})</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-col gap-3">
              <button onClick={handleAddToCart} disabled={!product.stock || adding}
                className={`w-full py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-btn active:scale-95 ${
                  product.stock ? 'text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
                style={product.stock ? { background: 'linear-gradient(135deg,#E8272A,#8B2FC9)' } : {}}>
                {adding ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingBag className="w-5 h-5" />}
                {adding ? 'Adding…' : product.stock ? 'Add to Cart' : 'Out of Stock'}
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button onClick={handleBuyNow} disabled={!product.stock}
                  className="py-3.5 rounded-xl font-bold text-base border-2 border-charcoal-950 text-charcoal-950 hover:bg-charcoal-950 hover:text-white transition-all active:scale-95">
                  Buy Now
                </button>
                <button onClick={handleWishlist}
                  className={`py-3.5 rounded-xl font-bold text-base border-2 flex items-center justify-center gap-2 transition-all active:scale-95 ${
                    wishlisted ? 'border-brand-pink bg-pink-50 text-brand-pink' : 'border-gray-200 text-gray-600 hover:border-brand-pink hover:text-brand-pink'
                  }`}>
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-brand-pink' : ''}`} />
                  {wishlisted ? 'Wishlisted' : 'Wishlist'}
                </button>
              </div>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: Truck, text: 'Free Delivery', sub: 'Above ₹15k' },
                { icon: RotateCcw, text: '7-Day Return', sub: 'Easy returns' },
                { icon: Shield, text: '100% Authentic', sub: 'GI Certified' },
              ].map(b => (
                <div key={b.text} className="bg-white rounded-xl p-3 text-center border border-gray-100">
                  <b.icon className="w-5 h-5 mx-auto mb-1 text-brand-green" />
                  <p className="text-xs font-bold text-charcoal-800">{b.text}</p>
                  <p className="text-[10px] text-gray-400">{b.sub}</p>
                </div>
              ))}
            </div>

            {/* Contact to order */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100">
              <p className="text-sm font-bold text-charcoal-800 mb-3">Contact us to order</p>
              <div className="flex flex-wrap gap-2">
                <a href="tel:+919440777070"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 text-green-700 text-sm font-semibold border border-green-200 hover:bg-green-100 transition-colors">
                  <Phone className="w-4 h-4" /> Call Now
                </a>
                <a href="https://wa.me/919440777070?text=Hi, I'm interested in this saree: " target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366]/10 text-[#128C7E] text-sm font-semibold border border-[#25D366]/30 hover:bg-[#25D366]/20 transition-colors">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
                <button onClick={handleShare}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-50 text-gray-600 text-sm font-semibold border border-gray-200 hover:bg-gray-100 transition-colors">
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div>
            <h2 className="section-title mb-2">More {product.category} Sarees</h2>
            <div className="divider-rainbow w-16 mb-6" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {related.map(p => (
                <div key={p._id} onClick={() => navigate(`/product/${p._id}`)}
                  className="card card-hover cursor-pointer overflow-hidden">
                  <div className="aspect-[3/4] overflow-hidden">
                    <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      onError={e => { e.target.src = `https://placehold.co/300x400/${catColor.replace('#','')}/fff?text=Saree`; }} />
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-sm text-charcoal-900 line-clamp-2">{p.title}</p>
                    <p className="font-black text-charcoal-950 mt-1">₹{p.price.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Zoom modal */}
      {zoomed && (
        <div className="fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-4" onClick={() => setZoomed(false)}>
          <button className="absolute top-4 right-4 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white">
            <X className="w-5 h-5" />
          </button>
          <img src={images[activeImg]} alt={product.title} className="max-w-full max-h-full object-contain rounded-2xl" />
        </div>
      )}

      <Footer />
      <div className="h-16 md:hidden" />
      <BottomNav />
    </div>
  );
}
