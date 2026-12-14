import { useEffect, useState } from 'react';
import { AdminPortalModal } from './components/AdminPortalModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { FlowOverviewSection } from './components/FlowOverviewSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MenuDeliverySection } from './components/MenuDeliverySection';
import { TableBookingSection } from './components/TableBookingSection';
import { MenuItem } from './data/cafeData';

function isAdminUrl(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname === '/admin' || window.location.hash === '#admin';
}

export default function App() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(() => isAdminUrl());
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [tableRefreshKey, setTableRefreshKey] = useState(0);

  useEffect(() => {
    const onHashOrPop = () => {
      if (isAdminUrl()) {
        setAdminOpen(true);
      }
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, []);

  const openAdminGate = () => {
    setAdminOpen(true);
    if (typeof window !== 'undefined' && window.location.hash !== '#admin') {
      window.history.replaceState(null, '', '#admin');
    }
  };

  const closeAdminGate = () => {
    setAdminOpen(false);
    if (typeof window !== 'undefined' && window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname || '/');
    }
  };

  const totalCartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const handleAddToCart = (item: MenuItem) => {
    setCart((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1,
    }));
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[itemId] || 0) + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: nextQty };
    });
  };

  const handleClearCart = () => {
    setCart({});
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="site-shell">
      <Header
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAdmin={openAdminGate}
      />

      <main className="site-main">
        <HeroSection
          onBookTable={() => scrollToSection('table-booking')}
          onOrderFood={() => scrollToSection('menu-delivery')}
        />

        <TableBookingSection refreshKey={tableRefreshKey} />

        <MenuDeliverySection
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          onOpenCart={() => setCartOpen(true)}
        />

        <FlowOverviewSection />
      </main>

      <Footer onOpenAdmin={openAdminGate} />

      <CartCheckoutDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onClearCart={handleClearCart}
      />

      <AdminPortalModal
        open={adminOpen}
        onClose={closeAdminGate}
        adminToken={adminToken}
        onTokenChange={setAdminToken}
        onTablesMutated={() => setTableRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
