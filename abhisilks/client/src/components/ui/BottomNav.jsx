// client/src/components/ui/BottomNav.jsx
// Mobile bottom navigation bar — only visible on small screens
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Grid3X3, ShoppingBag, Heart, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to:'/',           label:'Home',       icon: Home },
  { to:'/categories', label:'Categories', icon: Grid3X3 },
  { to:null,          label:'Cart',       icon: ShoppingBag, action:'cart' },
  { to:null,          label:'Wishlist',   icon: Heart,       action:'wishlist' },
  { to:'/profile',    label:'Me',         icon: User },
];

export default function BottomNav() {
  const { totalItems, setIsOpen: openCart }     = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleAction = (item) => {
    if (item.to) { navigate(item.to); return; }
    if (item.action === 'cart')     { openCart(true); return; }
    if (item.action === 'wishlist') { navigate('/profile'); return; }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t border-gray-100 shadow-lg">
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {NAV.map((item) => {
          const Icon = item.icon;
          const isCart = item.action === 'cart';
          return item.to ? (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all ${
                  isActive ? 'text-brand-red' : 'text-gray-400 hover:text-charcoal-700'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                  <span className={`text-[10px] font-semibold ${isActive ? 'text-brand-red' : ''}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ) : (
            <button
              key={item.label}
              onClick={() => handleAction(item)}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-gray-400 hover:text-charcoal-700 transition-all relative"
            >
              <Icon className="w-5 h-5" />
              {isCart && totalItems > 0 && (
                <span className="absolute -top-0.5 right-1 w-4 h-4 rounded-full bg-brand-red text-white text-[9px] font-black flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
              <span className="text-[10px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
