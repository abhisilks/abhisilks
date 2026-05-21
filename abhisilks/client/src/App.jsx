// client/src/App.jsx
// UPDATED: added /tracking/:orderId, /categories, fixed X import in ProductPage
import React, { Suspense, lazy, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

import { AuthProvider }     from './context/AuthContext';
import { CartProvider }     from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider }    from './context/ToastContext';
import { AdminRoute }       from './components/ProtectedRoute';
import AdminLayout          from './components/admin/AdminLayout';
import TermsModal           from './components/TermsModal';
import NotificationToast    from './components/NotificationToast';
import IntroAnimation       from './components/common/IntroAnimation';
import { useAuth }          from './context/AuthContext';

// Storefront pages (lazy)
const Home              = lazy(() => import('./pages/Home'));
const AuthPage          = lazy(() => import('./pages/AuthPage'));
const Checkout          = lazy(() => import('./pages/Checkout'));
const ProductPage       = lazy(() => import('./pages/ProductPage'));
const ProfilePage       = lazy(() => import('./pages/ProfilePage'));
const ReturnRequestPage = lazy(() => import('./pages/ReturnRequestPage'));
const UnboxingPage      = lazy(() => import('./pages/UnboxingPage'));
const About             = lazy(() => import('./pages/About'));
// NEW pages
const TrackingPage      = lazy(() => import('./pages/TrackingPage'));
const CategoriesPage    = lazy(() => import('./pages/CategoriesPage'));

// Admin pages (lazy)
const AdminDashboard  = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts   = lazy(() => import('./pages/admin/AdminProducts'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminOrders     = lazy(() => import('./pages/admin/AdminOrders'));
const AdminSettings   = lazy(() => import('./pages/admin/AdminSettings'));
const AdminReturns    = lazy(() => import('./pages/admin/AdminReturns'));
const AdminSlides     = lazy(() => import('./pages/admin/AdminSlides'));
const AdminWeavers    = lazy(() => import('./pages/admin/AdminWeavers'));
const AdminMedia      = lazy(() => import('./pages/admin/AdminMedia'));

const PageLoader = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-silk-cream gap-4">
    <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-btn"
      style={{ background:'linear-gradient(135deg,#E8272A,#F47920,#FFC20E,#39B54A,#0071BC,#8B2FC9)' }}>
      <span className="font-display font-black text-2xl text-white">A</span>
    </div>
    <Loader2 className="w-5 h-5 animate-spin text-brand-red" />
    <p className="text-sm text-gray-400 font-medium tracking-wide">AbhiSilks™ — Fashion &amp; Elegance</p>
  </div>
);

const AdminPage = ({ children }) => (
  <AdminRoute>
    <AdminLayout>{children}</AdminLayout>
  </AdminRoute>
);

function AppInner() {
  const { user, loading } = useAuth();
  const [showTerms, setShowTerms]   = useState(false);
  const [termsChecked, setTermsChecked] = useState(false);
  const [showIntro, setShowIntro]   = useState(() => {
    if (typeof window === 'undefined') return false;
    if (localStorage.getItem('abhisilks_intro_shown')) return false;
    localStorage.setItem('abhisilks_intro_shown', '1');
    return true;
  });

  useEffect(() => {
    if (loading) return;
    const localAccepted = localStorage.getItem('abhisilks_terms_accepted');
    if (!localAccepted) {
      if (!user || !user.acceptedTerms) setShowTerms(true);
    }
    setTermsChecked(true);
  }, [user, loading]);

  const handleTermsAccepted = () => {
    localStorage.setItem('abhisilks_terms_accepted', '1');
    setShowTerms(false);
  };

  if (loading || !termsChecked) return <PageLoader />;

  return (
    <>
      {showIntro && <IntroAnimation onDone={() => setShowIntro(false)} />}
      {showTerms && <TermsModal onAccepted={handleTermsAccepted} />}
      <NotificationToast />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ── Storefront ────────────────────── */}
          <Route path="/"                    element={<Home />} />
          <Route path="/about"               element={<About />} />
          <Route path="/login"               element={<AuthPage />} />
          <Route path="/register"            element={<AuthPage />} />
          <Route path="/checkout"            element={<Checkout />} />
          <Route path="/product/:id"         element={<ProductPage />} />
          <Route path="/profile"             element={<ProfilePage />} />
          <Route path="/return/:orderId"     element={<ReturnRequestPage />} />
          <Route path="/unboxing/:orderId"   element={<UnboxingPage />} />
          {/* NEW */}
          <Route path="/tracking/:orderId"   element={<TrackingPage />} />
          <Route path="/categories"          element={<CategoriesPage />} />

          {/* ── Admin Panel (/admin/*) ─────────── */}
          <Route path="/admin"               element={<AdminPage><AdminDashboard /></AdminPage>} />
          <Route path="/admin/products"      element={<AdminPage><AdminProducts /></AdminPage>} />
          <Route path="/admin/categories"    element={<AdminPage><AdminCategories /></AdminPage>} />
          <Route path="/admin/orders"        element={<AdminPage><AdminOrders /></AdminPage>} />
          <Route path="/admin/returns"       element={<AdminPage><AdminReturns /></AdminPage>} />
          <Route path="/admin/settings"      element={<AdminPage><AdminSettings /></AdminPage>} />
          <Route path="/admin/slides"        element={<AdminPage><AdminSlides /></AdminPage>} />
          {/* NEW admin pages */}
          <Route path="/admin/weavers"       element={<AdminPage><AdminWeavers /></AdminPage>} />
          <Route path="/admin/media"         element={<AdminPage><AdminMedia /></AdminPage>} />

          {/* ── Catch-all ─────────────────────── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <ToastProvider>
              <AppInner />
            </ToastProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}
