import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext.tsx';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { QuickViewModal } from './components/QuickViewModal.tsx';
import { SearchModal } from './components/SearchModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ShopPage } from './pages/ShopPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { CollectionsPage } from './pages/CollectionsPage.tsx';
import { GiftBoxesPage } from './pages/GiftBoxesPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { CheckoutPage } from './pages/CheckoutPage.tsx';
import { AccountPage } from './pages/AccountPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';

const RouterView: React.FC = () => {
  const { route } = useStore();
  const pathname = route.split('?')[0].split('#')[0] || '/';

  if (pathname === '/') return <HomePage />;
  if (pathname === '/shop') return <ShopPage />;
  if (pathname.startsWith('/product/')) {
    const slug = decodeURIComponent(pathname.slice('/product/'.length));
    return <ProductDetailPage slug={slug} />;
  }
  if (pathname === '/collections') return <CollectionsPage />;
  if (pathname === '/gift-boxes') return <GiftBoxesPage />;
  if (pathname === '/about') return <AboutPage />;
  if (pathname === '/contact') return <ContactPage />;
  if (pathname === '/checkout') return <CheckoutPage />;
  if (pathname === '/account') return <AccountPage />;
  if (pathname === '/admin') return <AdminPage />;

  return <HomePage />;
};

export default function App() {
  return (
    <StoreProvider>
      <div className="min-h-screen flex flex-col bg-[#FFFCF8] text-[#24140F]">
        <Header />
        <main className="flex-1">
          <RouterView />
        </main>
        <Footer />
        <CartDrawer />
        <QuickViewModal />
        <SearchModal />
        <AuthModal />
      </div>
    </StoreProvider>
  );
}
