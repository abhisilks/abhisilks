// client/src/pages/TrackingPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Package, Truck, CheckCircle, Clock, MapPin,
  ChevronRight, ArrowLeft, Loader2, Phone, MessageCircle,
  AlertCircle, RefreshCw
} from 'lucide-react';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BottomNav from '../components/ui/BottomNav';

const STATUS_STEPS = [
  { key: 'placed',     label: 'Order Placed',    icon: Package },
  { key: 'confirmed',  label: 'Confirmed',        icon: CheckCircle },
  { key: 'processing', label: 'Processing',       icon: Clock },
  { key: 'shipped',    label: 'Shipped',          icon: Truck },
  { key: 'delivered',  label: 'Delivered',        icon: CheckCircle },
];

const STATUS_INDEX = {
  placed: 0, confirmed: 1, processing: 2, shipped: 3, delivered: 4,
};

function StepDot({ step, currentIndex, stepIndex }) {
  const done    = stepIndex < currentIndex;
  const active  = stepIndex === currentIndex;
  const pending = stepIndex > currentIndex;
  return (
    <div className="flex flex-col items-center gap-1 flex-1">
      <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
        done    ? 'bg-green-500 border-green-500 text-white' :
        active  ? 'bg-brand-red border-brand-red text-white shadow-lg scale-110' :
        'bg-gray-100 border-gray-200 text-gray-300'
      }`}>
        <step.icon className="w-4 h-4" />
      </div>
      <span className={`text-[10px] font-semibold text-center leading-tight ${
        done || active ? 'text-charcoal-800' : 'text-gray-400'
      }`}>{step.label}</span>
    </div>
  );
}

export default function TrackingPage() {
  const { orderId } = useParams();
  const navigate    = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  const fetchTracking = async () => {
    setLoading(true);
    setError('');
    try {
      const { data: res } = await API.get(`/delivery/order/${orderId}`);
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load tracking info.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTracking(); }, [orderId]);

  const order      = data?.order;
  const prediction = data?.prediction;
  const stepIndex  = order ? (STATUS_INDEX[order.status] ?? 0) : 0;

  const formatDate = (d) => d
    ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—';

  return (
    <div className="min-h-screen bg-silk-cream">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 pb-24">
        {/* Back */}
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-brand-red transition-colors mb-5">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <h1 className="font-display text-2xl font-bold text-charcoal-950 mb-1">Order Tracking</h1>
        <p className="text-sm text-gray-400 mb-6">Live delivery status for your AbhiSilks order</p>

        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-brand-red" />
            <p className="text-sm text-gray-400">Loading tracking info…</p>
          </div>
        )}

        {error && (
          <div className="card p-6 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-brand-red mx-auto" />
            <p className="font-semibold text-charcoal-800">{error}</p>
            <p className="text-sm text-gray-400">Please make sure you're logged in with the account used to place this order.</p>
            <div className="flex gap-3 justify-center flex-wrap">
              <button onClick={fetchTracking}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-red text-white text-sm font-semibold hover:bg-red-700 transition-colors">
                <RefreshCw className="w-4 h-4" /> Retry
              </button>
              <Link to="/login"
                className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-charcoal-700 hover:bg-gray-50 transition-colors">
                Sign In
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && order && (
          <div className="space-y-4">

            {/* Order summary card */}
            <div className="card p-5">
              <div className="flex items-start justify-between flex-wrap gap-2 mb-4">
                <div>
                  <p className="text-xs text-gray-400 font-medium">ORDER NUMBER</p>
                  <p className="font-black text-lg text-charcoal-950">#{order.orderNumber}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                  order.status === 'shipped'   ? 'bg-blue-100 text-blue-700' :
                  order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {order.status}
                </span>
              </div>

              {/* Progress steps */}
              {order.status !== 'cancelled' && (
                <div className="relative flex items-start justify-between mt-2 mb-2">
                  {/* connecting line */}
                  <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-100 z-0" />
                  <div
                    className="absolute top-4 left-4 h-0.5 bg-green-400 z-0 transition-all duration-700"
                    style={{ width: `${(stepIndex / (STATUS_STEPS.length - 1)) * 100}%` }}
                  />
                  {STATUS_STEPS.map((step, i) => (
                    <div key={step.key} className="relative z-10 flex-1">
                      <StepDot step={step} currentIndex={stepIndex} stepIndex={i} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Delivery prediction card */}
            {prediction && (
              <div className="card p-5 space-y-3">
                <div className="flex items-center gap-2 mb-1">
                  <Truck className="w-5 h-5 text-brand-red" />
                  <h2 className="font-display font-bold text-charcoal-900">Delivery Estimate</h2>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ['Estimated Delivery', formatDate(prediction.estimatedDate)],
                    ['Courier',            prediction.courierUsed || 'India Post'],
                    ['Dispatched From',    prediction.inStock ? 'Owner (In Stock)' : 'Weaver'],
                    ['Transit Days',       `${prediction.transitDays} business days`],
                  ].map(([label, value]) => (
                    <div key={label} className="bg-silk-cream rounded-xl p-3">
                      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">{label}</p>
                      <p className="text-sm font-bold text-charcoal-900 mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
                {order.status === 'delivered' && prediction.actualDate && (
                  <div className="bg-green-50 rounded-xl p-3 border border-green-100 text-sm text-green-700 font-semibold">
                    ✅ Delivered on {formatDate(prediction.actualDate)}
                  </div>
                )}
              </div>
            )}

            {/* Shipping address */}
            {order.shippingAddress && (
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-brand-red" />
                  <h2 className="font-display font-bold text-charcoal-900">Shipping Address</h2>
                </div>
                <p className="text-sm text-charcoal-700 leading-relaxed">
                  {order.shippingAddress.street && `${order.shippingAddress.street}, `}
                  {order.shippingAddress.city && `${order.shippingAddress.city}, `}
                  {order.shippingAddress.state && `${order.shippingAddress.state} `}
                  {order.shippingAddress.pincode}
                </p>
              </div>
            )}

            {/* Order items */}
            {order.items?.length > 0 && (
              <div className="card p-5">
                <h2 className="font-display font-bold text-charcoal-900 mb-3">Items in this order</h2>
                <div className="space-y-3">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      {item.imageUrl && (
                        <img src={item.imageUrl} alt={item.title}
                          className="w-14 h-14 rounded-xl object-cover border border-gray-100" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-charcoal-900 line-clamp-1">{item.title}</p>
                        <p className="text-xs text-gray-400">Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')}</p>
                      </div>
                      <p className="font-bold text-charcoal-950 text-sm">
                        ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between">
                  <span className="font-bold text-charcoal-800">Total</span>
                  <span className="font-black text-charcoal-950">₹{order.totalAmount?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            {/* Return / unboxing links */}
            {order.status === 'delivered' && (
              <div className="card p-5 space-y-3">
                <h2 className="font-display font-bold text-charcoal-900">Post-delivery Actions</h2>
                <Link to={`/unboxing/${order._id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-silk-cream border border-gray-100 hover:border-brand-red hover:bg-red-50 transition-all group">
                  <div>
                    <p className="text-sm font-bold text-charcoal-800">Upload Unboxing Video</p>
                    <p className="text-xs text-gray-400">Required for returns. Max 100MB.</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-brand-red transition-colors" />
                </Link>
                <Link to={`/return/${order._id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-silk-cream border border-gray-100 hover:border-brand-red hover:bg-red-50 transition-all group">
                  <div>
                    <p className="text-sm font-bold text-charcoal-800">Request a Return</p>
                    <p className="text-xs text-gray-400">Within 7 days of delivery</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-brand-red transition-colors" />
                </Link>
              </div>
            )}

            {/* Help */}
            <div className="card p-5">
              <p className="text-sm font-bold text-charcoal-800 mb-3">Need help with your order?</p>
              <div className="flex flex-wrap gap-2">
                <a href="tel:+919440777070"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 text-green-700 text-sm font-semibold border border-green-200 hover:bg-green-100 transition-colors">
                  <Phone className="w-4 h-4" /> Call Us
                </a>
                <a href={`https://wa.me/919440777070?text=Hi, I need help with order #${order.orderNumber}`}
                  target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366]/10 text-[#128C7E] text-sm font-semibold border border-[#25D366]/30 hover:bg-[#25D366]/20 transition-colors">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
              </div>
            </div>

          </div>
        )}
      </div>

      <Footer />
      <div className="h-16 md:hidden" />
      <BottomNav />
    </div>
  );
}
