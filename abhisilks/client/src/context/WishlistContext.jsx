import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [items, setItems]   = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  // Persist per session
  useEffect(() => {
    try {
      const saved = localStorage.getItem('abhisilks_wishlist');
      if (saved) setItems(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem('abhisilks_wishlist', JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((product) => {
    setItems(prev => {
      if (prev.find(i => i._id === product._id)) return prev;
      return [...prev, product];
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems(prev => prev.filter(i => i._id !== id));
  }, []);

  const toggle = useCallback((product) => {
    setItems(prev => {
      if (prev.find(i => i._id === product._id)) return prev.filter(i => i._id !== product._id);
      return [...prev, product];
    });
  }, []);

  const isWishlisted = useCallback((id) => items.some(i => i._id === id), [items]);

  return (
    <WishlistContext.Provider value={{ items, isOpen, setIsOpen, addItem, removeItem, toggle, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be inside WishlistProvider');
  return ctx;
};
