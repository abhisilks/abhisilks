// client/src/components/Navbar.jsx
// FIXES:
//   1. Categories no longer push "About" off the navbar
//   2. My Orders link goes to /profile?tab=orders not just /profile
//   3. Wishlist works on mobile (opens drawer not profile)
//   4. Max 4 categories shown in nav, rest in dropdown
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag, Search, User, Menu, X, LogOut,
  LayoutDashboard, ChevronDown, Heart, UserCircle,
  Package, Info, Grid3X3
} from 'lucide-react';
import { useCart }     from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth }     from '../context/AuthContext';
import AbhiSilksLogo   from './AbhiSilksLogo';
import API from '../api/axios';

// Max categories shown inline in navbar (keeps About always visible)
const MAX_NAV_CATS = 4;

export default function Navbar({ onSearchChange, onCategorySelect, searchQuery }) {
  const { totalItems, setIsOpen: openCart }           = useCart();
  const { items: wishItems, setIsOpen: openWishlist } = useWishlist();
  const { user, logout, isAdmin }                     = useAuth();
  const navigate = useNavigate();

  const [scrolled, setScrolled]       = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [userMenu, setUserMenu]       = useState(false);
  const [searchOpen, setSearchOpen]   = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery || '');
  const [categories, setCategories]   = useState([]);
  const searchRef = useRef(null);

  useEffect(() => {
    API.get('/categories')
      .then(({ data }) => setCategories((data || []).filter(c => !c.parentId)))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => { setLocalSearch(searchQuery || ''); }, [searchQuery]);

  const handleSearchInput = (e) => {
    setLocalSearch(e.target.value);
    onSearchChange?.(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSearchChange?.(localSearch.trim());
      navigate('/');
      setSearchOpen(false);
    }
  };

  const handleCategoryClick = (cat) => {
    onCategorySelect?.(cat);
    navigate('/');
    setMobileOpen(false);
    setSearchOpen(false);
  };

  const handleLogout = () => {
    logout();
    setUserMenu(false);
    setMobileOpen(false);
    navigate('/');
  };

  const closeAll = () => { setUserMenu(false); setMobileOpen(false); };

  // Split categories: first MAX_NAV_CATS inline, rest in "More" dropdown
  const inlineCats  = categories.slice(0, MAX_NAV_CATS);
  const moreCats    = categories.slice(MAX_NAV_CATS);

  return (
    <>
      {/* Rainbow announcement bar */}
      <div className="rainbow-bar text-white text-[11px] font-semibold py-1.5 text-center tracking-wide">
        ✦ Free Shipping above ₹15,000 &nbsp;·&nbsp;
        <a href="tel:+919440777070" className="underline underline-offset-2 hover:text-white/80">
          +91 94407 77070
        </a>
        &nbsp;·&nbsp; 100% Authentic GI-Tagged Handlooms ✦
      </div>

      <nav className={`sticky top-0 z-50 transition-all duration-300 border-b border-gray-100 ${
        scrolled ? 'bg-white/97 backdrop-glass shadow-luxury' : 'bg-white'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">

            {/* Logo */}
            <Link to="/" className="shrink-0">
              <AbhiSilksLogo size="md" />
            </Link>

            {/* Desktop nav — fixed layout so About never gets pushed off */}
            <div className="hidden lg:flex items-center gap-0.5 flex-1 justify-center">
              {/* Inline categories (max 4) */}
              {inlineCats.map(cat => (
                <button key={cat._id || cat.name}
                  onClick={() => handleCategoryClick(cat.name)}
                  className="text-xs font-medium text-charcoal-800 hover:text-brand-blue px-2.5 py-1.5 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap">
                  {cat.emoji && <span className="mr-1">{cat.emoji}</span>}
                  {cat.name}
                </button>
              ))}

              {/* More dropdown — only if > MAX_NAV_CATS categories */}
              {moreCats.length > 0 && (
                <div className="relative group">
                  <button className="text-xs font-medium text-charcoal-800 hover:text-brand-blue px-2.5 py-1.5 rounded-lg hover:bg-blue-50 flex items-center gap-1 transition-colors">
                    More <ChevronDown className="w-3 h-3" />
                  </button>
                  <div className="absolute top-full left-0 mt-1 bg-white rounded-xl shadow-card-lg border border-gray-100 w-44 py-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    {moreCats.map(cat => (
                      <button key={cat._id || cat.name}
                        onClick={() => handleCategoryClick(cat.name)}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-silk-warm hover:text-brand-blue transition-colors">
                        {cat.emoji && <span className="mr-1">{cat.emoji}</span>}
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* All Categories link */}
              <Link to="/categories"
                className="text-xs font-medium text-charcoal-800 hover:text-brand-blue px-2.5 py-1.5 rounded-lg hover:bg-blue-50 flex items-center gap-1 transition-colors whitespace-nowrap">
                <Grid3X3 className="w-3 h-3" /> All
              </Link>

              {/* About — always visible, never pushed off */}
              <Link to="/about"
                className="text-xs font-medium text-charcoal-800 hover:text-brand-blue px-2.5 py-1.5 rounded-lg hover:bg-blue-50 flex items-center gap-1 transition-colors whitespace-nowrap">
                <Info className="w-3 h-3" /> About
              </Link>
            </div>

            {/* Right icons */}
            <div className="flex items-center gap-1">

              {/* Search */}
              <button onClick={() => setSearchOpen(p => !p)}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
                {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
              </button>

              {/* Wishlist — opens drawer */}
              <button onClick={() => openWishlist(true)}
                className="relative w-9 h-9 hidden sm:flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
                <Heart className={`w-4 h-4 ${wishItems.length > 0 ? 'fill-pink-500 text-pink-500' : ''}`} />
                {wishItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-pink-500 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                    {wishItems.length}
                  </span>
                )}
              </button>

              {/* User menu */}
              {user ? (
                <div className="relative">
                  <button onClick={() => setUserMenu(p => !p)}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl hover:bg-gray-100 transition-colors">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name}
                        className="w-7 h-7 rounded-full object-cover ring-2 ring-white shadow-sm shrink-0" />
                    ) : (
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ background: 'linear-gradient(135deg,#E8272A,#8B2FC9)' }}>
                        {user.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <span className="hidden sm:block text-sm font-medium text-charcoal-900 max-w-[64px] truncate">
                      {user.name?.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3 h-3 text-gray-400" />
                  </button>

                  {userMenu && (
                    <div className="absolute right-0 top-full mt-1.5 bg-white rounded-2xl shadow-card-lg border border-gray-100 w-56 py-2 z-50 animate-fade-in">
                      <div className="px-4 py-3 border-b border-gray-100 mb-1">
                        <div className="flex items-center gap-2.5">
                          {user.avatar ? (
                            <img src={user.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                          ) : (
                            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                              style={{ background: 'linear-gradient(135deg,#E8272A,#8B2FC9)' }}>
                              {user.name?.[0]?.toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-charcoal-950 truncate">{user.name}</p>
                            <p className="text-xs text-gray-400 truncate">{user.email}</p>
                          </div>
                        </div>
                      </div>

                      <Link to="/profile" onClick={closeAll}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-charcoal-700 hover:bg-silk-warm transition-colors">
                        <UserCircle className="w-4 h-4 text-brand-blue" /> My Profile
                      </Link>

                      {/* FIX: My Orders navigates to profile with orders tab */}
                      <Link to="/profile?tab=orders" onClick={closeAll}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-charcoal-700 hover:bg-silk-warm transition-colors">
                        <Package className="w-4 h-4 text-brand-green" /> My Orders
                      </Link>

                      {isAdmin && (
                        <Link to="/admin" onClick={closeAll}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-brand-indigo hover:bg-indigo-50 transition-colors">
                          <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
                        </Link>
                      )}

                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button onClick={handleLogout}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-brand-red hover:bg-red-50 w-full transition-colors">
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login"
                  className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-white px-4 py-2 rounded-xl transition-all shadow-btn"
                  style={{ background: 'linear-gradient(135deg,#0071BC,#2E3192)' }}>
                  <User className="w-4 h-4" /> Sign In
                </Link>
              )}

              {/* Cart */}
              <button onClick={() => openCart(true)}
                className="relative flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-white font-semibold text-sm shadow-btn active:scale-95 transition-all"
                style={{ background: 'linear-gradient(135deg,#E8272A,#8B2FC9)' }}>
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:block">Cart</span>
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-amber-400 text-charcoal-950 text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </button>

              {/* Mobile hamburger */}
              <button onClick={() => setMobileOpen(p => !p)}
                className="lg:hidden w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100">
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Search bar */}
          {searchOpen && (
            <div className="pb-3 animate-fade-in">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  ref={searchRef}
                  type="text"
                  value={localSearch}
                  onChange={handleSearchInput}
                  onKeyDown={handleSearchSubmit}
                  placeholder="Search sarees by name, category, fabric…"
                  className="w-full pl-11 pr-10 py-3 rounded-xl text-sm border-2 focus:outline-none bg-silk-warm transition-all"
                  style={{ borderColor: '#0071BC' }}
                />
                {localSearch && (
                  <button onClick={() => { setLocalSearch(''); onSearchChange?.(''); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-1.5 ml-1">Press Enter to search</p>
            </div>
          )}
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 px-4 py-4 animate-fade-in space-y-4">

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" value={localSearch}
                onChange={handleSearchInput}
                onKeyDown={handleSearchSubmit}
                placeholder="Search sarees…"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue bg-silk-warm" />
            </div>

            <div>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest px-1 mb-2">Collections</p>
              <div className="grid grid-cols-2 gap-1">
                {categories.map(cat => (
                  <button key={cat._id || cat.name}
                    onClick={() => handleCategoryClick(cat.name)}
                    className="text-left px-3 py-2 text-sm font-medium text-charcoal-800 hover:bg-silk-warm hover:text-brand-blue rounded-lg transition-colors">
                    {cat.emoji || ''} {cat.name}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1 mt-1">
                <Link to="/categories" onClick={closeAll}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-charcoal-800 hover:bg-silk-warm hover:text-brand-blue rounded-lg transition-colors">
                  <Grid3X3 className="w-4 h-4" /> All Categories
                </Link>
                <Link to="/about" onClick={closeAll}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-charcoal-800 hover:bg-silk-warm hover:text-brand-blue rounded-lg transition-colors">
                  <Info className="w-4 h-4" /> About
                </Link>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-3 space-y-1">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-3 py-2.5 bg-silk-warm rounded-xl mb-2">
                    {user.avatar ? (
                      <img src={user.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                        style={{ background: 'linear-gradient(135deg,#E8272A,#8B2FC9)' }}>
                        {user.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-charcoal-950 truncate">{user.name}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                  </div>

                  <Link to="/profile" onClick={closeAll}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-charcoal-700 hover:bg-silk-warm rounded-xl transition-colors">
                    <UserCircle className="w-4 h-4 text-brand-blue" /> My Profile
                  </Link>

                  {/* FIX: My Orders opens orders tab */}
                  <Link to="/profile?tab=orders" onClick={closeAll}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-charcoal-700 hover:bg-silk-warm rounded-xl transition-colors">
                    <Package className="w-4 h-4 text-brand-green" /> My Orders
                  </Link>

                  {/* FIX: Wishlist opens drawer properly on mobile */}
                  <button onClick={() => { openWishlist(true); closeAll(); }}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-charcoal-700 hover:bg-silk-warm rounded-xl transition-colors w-full">
                    <Heart className={`w-4 h-4 ${wishItems.length > 0 ? 'fill-pink-500 text-pink-500' : 'text-gray-400'}`} />
                    Wishlist {wishItems.length > 0 && `(${wishItems.length})`}
                  </button>

                  {isAdmin && (
                    <Link to="/admin" onClick={closeAll}
                      className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-brand-indigo hover:bg-indigo-50 rounded-xl transition-colors">
                      <LayoutDashboard className="w-4 h-4" /> Admin Panel
                    </Link>
                  )}

                  <button onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-brand-red hover:bg-red-50 rounded-xl w-full transition-colors">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={closeAll}
                  className="flex items-center justify-center gap-2 px-3 py-3 text-sm font-bold text-white rounded-xl w-full"
                  style={{ background: 'linear-gradient(135deg,#0071BC,#2E3192)' }}>
                  <User className="w-4 h-4" /> Sign In / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {(userMenu || mobileOpen) && (
        <div className="fixed inset-0 z-40" onClick={closeAll} />
      )}
    </>
  );
}
