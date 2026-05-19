import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid3X3, Package, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { icon: Home,      label: 'Home',       path: '/' },
  { icon: Grid3X3,   label: 'Categories', path: '/?tab=categories' },
  { icon: Package,   label: 'Orders',     path: '/profile' },
  { icon: User,      label: 'Profile',    path: '/profile' },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/97 backdrop-blur-md border-t border-gray-100"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-center">
        {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
          const isActive = path === '/' ? pathname === '/' : pathname.startsWith('/profile') && label !== 'Home';
          const actualPath = !user && (label === 'Orders' || label === 'Profile') ? '/login' : path;

          return (
            <Link
              key={label}
              to={actualPath.replace('?tab=categories', '')}
              className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 transition-colors ${
                isActive ? 'text-brand-red' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon
                className="w-5 h-5"
                fill={isActive ? 'currentColor' : 'none'}
                strokeWidth={isActive ? 0 : 1.75}
              />
              <span className={`text-[10px] font-semibold ${isActive ? 'text-brand-red' : ''}`}>{label}</span>
              {isActive && (
                <div
                  className="absolute bottom-0 w-12 h-0.5 rounded-t-full"
                  style={{ background: 'linear-gradient(90deg,#E8272A,#8B2FC9)' }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
