import { createContext, useContext, useState, useCallback } from 'react';

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [items, setItems] = useState([]); // max 3 products

  const add = useCallback((product) => {
    setItems(prev => {
      if (prev.some(p => p._id === product._id)) return prev;
      if (prev.length >= 3) return prev; // max 3
      return [...prev, product];
    });
  }, []);

  const remove = useCallback((id) => {
    setItems(prev => prev.filter(p => p._id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const isComparing = useCallback((id) => items.some(p => p._id === id), [items]);

  const toggle = useCallback((product) => {
    if (items.some(p => p._id === product._id)) remove(product._id);
    else add(product);
  }, [items, add, remove]);

  return (
    <CompareContext.Provider value={{ items, add, remove, clear, isComparing, toggle }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
