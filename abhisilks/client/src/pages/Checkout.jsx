import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle, CreditCard, Smartphone, Banknote,
  Loader2, ShoppingBag, MapPin, Lock, ArrowRight, AlertTriangle,
  Navigation, AlertCircle
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import API from '../api/axios';
import Navbar from '../components/Navbar';

const STEPS = [
  { num:1, label:'Review' },
  { num:2, label:'Delivery' },
  { num:3, label:'Payment' },
  { num:4, label:'Confirmed' },
];

const PAY_METHODS = [
  { id:'UPI',  icon:Smartphone, label:'UPI Payment',        desc:'GPay, PhonePe, Paytm, BHIM' },
  { id:'Card', icon:CreditCard, label:'Credit / Debit Card', desc:'Visa, Mastercard, RuPay, Amex' },
  { id:'COD',  icon:Banknote,   label:'Cash on Delivery',    desc:'Pay when you receive' },
];

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep]         = useState(1);
  const [placed, setPlaced]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [payMethod, setPayMethod] = useState('UPI');
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [locating, setLocating] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '',
    phone: user?.phone || '', address: user?.address || '',
    city: user?.city || '', state: user?.state || '', pincode: user?.pincode || '',
  });

  const shipping = totalAmount >= 15000 ? 0 : 299;
  const grand    = totalAmount + shipping;

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  // Auth gate
  React.useEffect(() => {
    if (!user) {
      addToast('Please sign in to checkout', 'warning');
      navigate('/login', { state: { from: '/checkout' } });
    }
  }, [user]);

  // ── Geolocation auto-fill ──────────────────────────────────────────────────
  const autoFillLocation = useCallback(async () => {
    if (!navigator.geolocation) { addToast('Geolocation not supported', 'error'); return; }
    setLocating(true);
    try {
      const pos = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
      );
      const { latitude, longitude } = pos.coords;
      // Use OpenStreetMap Nominatim (free, no API key)
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
      );
      const data = await res.json();
      const addr = data.address || {};
      setForm(p => ({
        ...p,
        address: [addr.road, addr.suburb, addr.neighbourhood].filter(Boolean).join(', ') || addr.display_name?.split(',').slice(0,2).join(',') || p.address,
        city:    addr.city || addr.town || addr.county || p.city,
        state:   addr.state || p.state,
        pincode: addr.postcode || p.pincode,
      }));
      addToast('Location auto-filled!', 'success');
    } catch (err) {
      addToast(err.code === 1 ? 'Location permission denied' : 'Could not fetch location', 'error');
    } finally { setLocating(false); }
  }, []);

  const handleDeliveryNext = (e) => {
    e.preventDefault();
    for (const k of ['name','email','address','city','state','pincode']) {
      if (!form[k].trim()) { addToast(`Please fill in: ${k}`, 'error'); return; }
    }
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g,''))) {
      addToast('Please enter a valid 10-digit phone number', 'error'); return;
    }
    setStep(3);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const { data } = await API.post('/orders', {
        customerInfo: form,
        items: items.map(i => ({ product:i._id, title:i.title, price:i.price, quantity:i.quantity, imageUrl:i.imageUrl })),
        totalAmount: grand,
        paymentMethod: payMethod,
      });
      setPlaced(data);
      clearCart();
      setStep(4);
    } catch { addToast('Failed to place order. Please try again.', 'error'); }
    finally { setLoading(false); }
  };

  const handleCancel = () => {
    if (step === 1) { navigate('/'); return; }
    setCancelConfirm(true);
  };

  if (items.length === 0 && step < 4) {
    return (
      <div className="min-h-screen bg-silk-cream">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <ShoppingBag className="w-16 h-16 text-gray-300" />
          <h2 className="font-display text-2xl font-bold text-charcoal-800">Your cart is empty</h2>
          <Link to="/" className="btn-rainbow px-8 py-3">Shop Now</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-silk-cream">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 pt-6 pb-16">

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-0 mb-8 overflow-x-auto py-2">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.num}>
              <div className="flex flex-col items-center shrink-0">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-black transition-all ${
                  step > s.num ? 'bg-brand-green text-white' :
                  step === s.num ? 'text-white' : 'bg-gray-100 text-gray-400'
                }`} style={step === s.num ? { background:'linear-gradient(135deg,#E8272A,#8B2FC9)' } : {}}>
                  {step > s.num ? <CheckCircle className="w-4 h-4" /> : s.num}
                </div>
                <span className={`text-xs mt-1 font-semibold whitespace-nowrap ${step===s.num?'text-charcoal-950':'text-gray-400'}`}>{s.label}</span>
              </div>
              {i < STEPS.length-1 && (
                <div className={`w-8 sm:w-20 h-0.5 mt-[-14px] mx-1 transition-colors ${step > i+1 ? 'bg-brand-green' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">

            {/* ── Step 1: Cart review + RETURN POLICY ALERT ─────────────── */}
            {step === 1 && (
              <div className="space-y-4 animate-fade-in">
                {/* RETURN POLICY ALERT — shown prominently at checkout */}
                <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-r-2xl">
                  <p className="text-red-700 font-bold flex items-center gap-2 text-sm">
                    <AlertTriangle className="w-5 h-5 shrink-0" /> ⚠️ ATTENTION: RETURN POLICY
                  </p>
                  <p className="text-sm text-red-600 mt-1">
                    Returns are <strong>only accepted with a continuous unboxing video</strong> recorded from the moment of delivery.
                    No video = No return. No exceptions.
                  </p>
                </div>

                <div className="card p-5 sm:p-6">
                  <h2 className="font-display text-xl font-black text-charcoal-950 mb-5">Review Your Order</h2>
                  <div className="space-y-3">
                    {items.map(item => (
                      <div key={item._id} className="flex gap-3 p-3.5 bg-silk-warm rounded-2xl border border-gray-100">
                        <img src={item.imageUrl} alt={item.title} className="w-14 h-18 sm:w-16 sm:h-20 object-cover rounded-xl shrink-0"
                          onError={e => { e.target.src='https://placehold.co/64x80/E8272A/fff?text=Saree'; }} />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-charcoal-900 leading-snug line-clamp-2">{item.title}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{item.category}</p>
                          <div className="flex items-center justify-between mt-2 flex-wrap gap-1">
                            <span className="text-xs text-gray-400">Qty: {item.quantity}</span>
                            <span className="font-black text-charcoal-950">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 mt-6">
                    <Link to="/" className="btn-outline-dark flex items-center justify-center gap-1.5 px-5 py-3">
                      <ArrowLeft className="w-4 h-4" /> Edit Cart
                    </Link>
                    <button onClick={() => setStep(2)} className="btn-rainbow flex-1 py-3.5 flex items-center justify-center gap-2 font-bold">
                      Proceed to Delivery <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 2: Delivery + GeoLocation ──────────────────────── */}
            {step === 2 && (
              <form onSubmit={handleDeliveryNext} className="card p-5 sm:p-6 animate-fade-in">
                <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                  <h2 className="font-display text-xl font-black text-charcoal-950 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-brand-red" /> Delivery Details
                  </h2>
                  <button type="button" onClick={autoFillLocation} disabled={locating}
                    className="flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl border-2 border-brand-blue text-brand-blue hover:bg-blue-50 transition-all disabled:opacity-60">
                    {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                    {locating ? 'Locating…' : 'Auto-fill Location'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { name:'name',    label:'Full Name *',       placeholder:'Priya Sharma',           cols:1 },
                    { name:'email',   label:'Email Address *',   placeholder:'you@example.com',        cols:1, type:'email' },
                    { name:'phone',   label:'Phone Number',      placeholder:'98765 43210',             cols:2, type:'tel' },
                    { name:'address', label:'Street Address *',  placeholder:'House no, Street, Area', cols:2 },
                    { name:'city',    label:'City *',            placeholder:'Hyderabad',              cols:1 },
                    { name:'state',   label:'State *',           placeholder:'Telangana',              cols:1 },
                    { name:'pincode', label:'PIN Code *',        placeholder:'500032',                 cols:1 },
                  ].map(f => (
                    <div key={f.name} className={f.cols===2?'sm:col-span-2':''}>
                      <label className="block text-sm font-bold text-charcoal-800 mb-1.5">{f.label}</label>
                      <input type={f.type||'text'} name={f.name} value={form[f.name]} onChange={handleChange}
                        placeholder={f.placeholder} className="input-field" />
                    </div>
                  ))}
                </div>

                {/* Return policy reminder on delivery step too */}
                <div className="mt-5 flex items-start gap-2 bg-amber-50 rounded-xl px-4 py-3 border border-amber-200">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 font-medium">
                    <strong>Reminder:</strong> Record your unboxing video when your order arrives to be eligible for returns.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 mt-6">
                  <button type="button" onClick={() => setStep(1)} className="btn-outline-dark flex items-center justify-center gap-1.5 px-5 py-3">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button type="submit" className="btn-rainbow flex-1 py-3.5 flex items-center justify-center gap-2 font-bold">
                    Continue to Payment <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {/* ── Step 3: Payment ──────────────────────────────────────── */}
            {step === 3 && (
              <div className="card p-5 sm:p-6 animate-fade-in">
                <h2 className="font-display text-xl font-black text-charcoal-950 mb-5 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-brand-green" /> Secure Payment
                </h2>
                <div className="space-y-3 mb-5">
                  {PAY_METHODS.map(pm => {
                    const Icon = pm.icon;
                    const active = payMethod===pm.id;
                    return (
                      <label key={pm.id} className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        active?'border-brand-blue bg-blue-50':'border-gray-100 hover:border-gray-300 bg-white'
                      }`}>
                        <input type="radio" name="pay" value={pm.id} checked={active} onChange={() => setPayMethod(pm.id)} className="sr-only" />
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${active?'text-white':'bg-gray-100 text-gray-400'}`}
                          style={active?{background:'linear-gradient(135deg,#0071BC,#2E3192)'}:{}}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm text-charcoal-950">{pm.label}</p>
                          <p className="text-xs text-gray-400">{pm.desc}</p>
                        </div>
                        {active && <CheckCircle className="w-5 h-5 text-brand-blue shrink-0" />}
                      </label>
                    );
                  })}
                </div>

                {payMethod==='UPI' && (
                  <div className="animate-fade-in mb-5 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <p className="text-sm font-bold text-brand-blue mb-2">Enter UPI ID</p>
                    <input type="text" placeholder="yourname@upi" className="input-field bg-white text-sm" />
                    <p className="text-xs text-blue-400 mt-1.5">* Demo mode — no real payment processed</p>
                  </div>
                )}
                {payMethod==='Card' && (
                  <div className="animate-fade-in mb-5 p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3">
                    <input type="text" placeholder="Card Number: 4111 1111 1111 1111" className="input-field text-sm bg-white" />
                    <div className="grid grid-cols-2 gap-3">
                      <input type="text" placeholder="MM / YY" className="input-field text-sm bg-white" />
                      <input type="text" placeholder="CVV" className="input-field text-sm bg-white" />
                    </div>
                    <p className="text-xs text-gray-400">* Demo mode — no real payment processed</p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <button onClick={() => setStep(2)} className="btn-outline-dark flex items-center justify-center gap-1.5 px-5 py-3">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button onClick={handlePlaceOrder} disabled={loading}
                    className="btn-rainbow flex-1 py-3.5 flex items-center justify-center gap-2 font-bold text-base">
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {loading ? 'Placing Order…' : `Place Order — ₹${grand.toLocaleString('en-IN')}`}
                  </button>
                </div>
                <button onClick={handleCancel} className="w-full mt-2 text-xs text-gray-400 hover:text-brand-red transition-colors py-1">
                  Cancel Order
                </button>
              </div>
            )}

            {/* ── Step 4: Confirmation ─────────────────────────────────── */}
            {step===4 && placed && (
              <div className="card p-8 sm:p-10 text-center animate-scale-in">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 bg-green-50">
                  <CheckCircle className="w-10 h-10 text-brand-green" />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-black text-charcoal-950 mb-2">Order Confirmed! 🎉</h2>
                <p className="text-gray-500 mb-6">Thank you for shopping with AbhiSilks.</p>

                {/* Return policy reminder on confirmation */}
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-left">
                  <p className="text-sm font-bold text-amber-800 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> Important: Record Your Unboxing Video
                  </p>
                  <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                    When your order arrives, <strong>immediately record a continuous unboxing video</strong>.
                    This is your only proof for future return requests. No video = No return.
                  </p>
                </div>

                <div className="bg-silk-warm rounded-2xl p-5 mb-6 text-left border border-gray-100">
                  <p className="text-xs text-gray-400 mb-1 font-bold uppercase tracking-wider">Order Number</p>
                  <p className="font-black text-xl text-charcoal-950 font-display">{placed.orderNumber}</p>
                  <p className="text-sm text-gray-400 mt-3">Estimated delivery: <strong>5–7 business days</strong></p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link to="/profile" className="btn-outline-dark flex items-center justify-center gap-2 px-6 py-3">
                    My Orders
                  </Link>
                  <Link to="/" className="btn-rainbow px-8 py-3 inline-flex items-center gap-2">
                    Continue Shopping <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* ── Order Summary sidebar ─────────────────────────────────── */}
          {step < 4 && (
            <div className="lg:col-span-1">
              <div className="card p-5 sticky top-24 border border-gray-100">
                <h3 className="font-display font-black text-charcoal-950 mb-4">Order Summary</h3>
                <div className="space-y-2 text-sm border-b border-gray-100 pb-3 mb-3 max-h-48 overflow-y-auto">
                  {items.map(i => (
                    <div key={i._id} className="flex justify-between gap-2">
                      <span className="text-gray-500 truncate flex-1">{i.title.split(' ').slice(0,3).join(' ')}… ×{i.quantity}</span>
                      <span className="font-semibold text-charcoal-900 shrink-0">₹{(i.price*i.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span>
                    <span className="font-semibold">₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Shipping</span>
                    <span className={shipping===0?'font-bold text-brand-green':'font-semibold'}>
                      {shipping===0?'🎉 FREE':`₹${shipping}`}
                    </span>
                  </div>
                  <div className="flex justify-between font-black text-base pt-2 border-t border-gray-100">
                    <span className="font-display">Total</span>
                    <span className="text-charcoal-950">₹{grand.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400 bg-green-50 px-3 py-2 rounded-xl">
                  <Lock className="w-3 h-3 text-brand-green" />
                  <span>256-bit SSL encrypted & secure</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cancel modal */}
      {cancelConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7 animate-scale-in text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-amber-50">
              <AlertTriangle className="w-8 h-8 text-amber-500" />
            </div>
            <h3 className="font-display text-xl font-black text-charcoal-950 mb-2">Cancel your order?</h3>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">Your cart items will be preserved, but delivery details will be lost.</p>
            <div className="flex gap-3">
              <button onClick={() => setCancelConfirm(false)} className="btn-rainbow flex-1 py-3">Keep Ordering</button>
              <button onClick={() => { setCancelConfirm(false); navigate('/'); }}
                className="flex-1 py-3 rounded-xl text-charcoal-700 font-bold border-2 border-gray-200 hover:border-gray-300 transition-all">
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
