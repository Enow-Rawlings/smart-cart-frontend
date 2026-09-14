import { useState } from 'react';
import Navbar      from '../components/Navbar';
import CartDrawer  from '../components/CartDrawer';
import CompareBar  from '../components/CompareBar';

export default function AppShell({ children }) {
  const [cartOpen, setCartOpen] = useState(false);
  return (
    <>
      <Navbar onCartOpen={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <CompareBar />
      {children}
    </>
  );
}
