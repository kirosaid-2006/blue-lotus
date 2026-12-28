'use client';

import React, { useState } from 'react';
import { StoreProvider, useStore } from '../context/StoreContext';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import ProductCard from '../components/ProductCard';
import ProductProfileModal from '../components/ProductProfileModal';
import CartDrawer from '../components/CartDrawer';
import CheckoutModal from '../components/CheckoutModal';
import AdminDashboard from '../components/AdminDashboard';
import OrderTrackingModal from '../components/OrderTrackingModal';
import Footer from '../components/Footer';
import { STORE_CATEGORIES, productMatchesCategory } from '../lib/categories';
import { Search, ShoppingBag, Sparkles, Tag } from 'lucide-react';

function StoreContent() {
  const {
    products,
    currentView,
    selectedCategory,
    setSelectedCategory,
    cart,
    getCartSubtotal,
    isCartOpen,
    setIsCartOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
  } = useStore();
  const [searchQuery, setSearchQuery] = useState<string>('');

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = getCartSubtotal();
  const showFloatingCartBar =
    currentView === 'store' && totalCartItems > 0 && !isCartOpen && !isCheckoutOpen;

  const filteredProducts = products.filter((p) => {
    const matchesCategory = productMatchesCategory(p, selectedCategory);
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.nameEn && p.nameEn.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.ingredients && p.ingredients.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FBF9F5] text-[#0D2B55]">
      <Header />

      <main className="flex-1">
        {currentView === 'store' && (
          <div>
            {/* Rotating Editorial Hero Ad Banners */}
            <HeroSection />

            {/* Products Section */}
            <section
              id="products-section"
              className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 md:py-14"
            >
              {/* Refined Editorial Section Header */}
              <div className="text-center space-y-1.5 sm:space-y-2 mb-6 sm:mb-9">
                <div className="inline-flex items-center gap-2 justify-center">
                  <span className="h-[1px] w-6 bg-[#D4AF37]" />
                  <span dir="ltr" className="font-serif text-[14px] sm:text-base tracking-[0.2em] text-[#0D2B55]/75 uppercase">
                    Blue Lotus Collection
                  </span>
                  <span className="h-[1px] w-6 bg-[#D4AF37]" />
                </div>
                <h2 className="text-xl sm:text-3xl font-bold text-[#0D2B55]">
                  مجموعة العناية الفاخرة
                </h2>
                <p className="text-[11.5px] sm:text-sm text-slate-500 max-w-md mx-auto">
                  اضغطي على أي منتج لعرض المكونات، طريقة الاستخدام، والصور الكاملة
                </p>
              </div>

              {/* Categories Bar (Skin Care / Hair Care / Organic Soap / Offers) & Search */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-8">
                {/* Category Pills */}
                <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-1">
                  {STORE_CATEGORIES.map((cat) => {
                    const isSelected = selectedCategory === cat.id;
                    const isOffers = cat.id === 'Offers';
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11.5px] sm:text-[13px] font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                          isSelected
                            ? isOffers
                              ? 'bg-[#0D2B55] text-[#D4AF37] shadow-md ring-1 ring-[#D4AF37]/60'
                              : 'bg-[#0D2B55] text-white shadow-md'
                            : isOffers
                            ? 'bg-[#FBF3DC] text-[#0D2B55] border border-[#D4AF37]/50 hover:bg-[#D4AF37]/20'
                            : 'bg-white text-[#0D2B55]/80 hover:text-[#0D2B55] border border-[#0D2B55]/12 hover:border-[#D4AF37]/60'
                        }`}
                      >
                        {isOffers && <Tag className="w-3.5 h-3.5 text-[#D4AF37]" />}
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-72 shrink-0">
                  <input
                    type="text"
                    placeholder="ابحثي عن منتج أو مكوّن..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 rounded-full bg-white border border-[#0D2B55]/15 text-xs text-[#0D2B55] placeholder-slate-400 focus:border-[#D4AF37] focus:outline-none shadow-[0_1px_6px_rgba(13,43,85,0.03)]"
                  />
                  <Search className="w-4 h-4 text-[#0D2B55]/50 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Products Grid — 2 Columns Side-by-Side on Mobile! */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-[#0D2B55]/10 p-8 shadow-sm space-y-2">
                  <p className="text-[#0D2B55] font-semibold text-sm">
                    لا توجد منتجات في هذا التصنيف حالياً
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('الكل');
                      setSearchQuery('');
                    }}
                    className="mt-2 px-5 py-2 rounded-full bg-[#0D2B55] text-white text-xs font-semibold hover:text-[#D4AF37] cursor-pointer"
                  >
                    عرض كافة المنتجات
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {currentView === 'admin' && <AdminDashboard />}

        {currentView === 'tracking' && <OrderTrackingModal />}
      </main>

      {/* Floating Bottom Cart Summary Bar */}
      {showFloatingCartBar && (
        <div className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:right-6 z-40">
          <div className="bg-[#0D2B55] text-white rounded-2xl px-3 py-2 sm:px-4 sm:py-3 shadow-2xl border border-[#D4AF37]/40 flex items-center justify-between gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 text-right cursor-pointer min-w-0"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#D4AF37] text-[#0D2B55] flex items-center justify-center shrink-0 relative">
                <ShoppingBag className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white text-[#0D2B55] text-[10px] font-bold flex items-center justify-center">
                  {totalCartItems}
                </span>
              </div>
              <div className="min-w-0 leading-tight">
                <div className="text-[10px] sm:text-[11px] text-slate-300 font-medium whitespace-nowrap">
                  السلة ({totalCartItems} قطع)
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#D4AF37] whitespace-nowrap tabular-nums">
                  {cartSubtotal} ج.م
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] sm:text-xs font-semibold cursor-pointer transition-all whitespace-nowrap"
              >
                عرض السلة
              </button>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(true)}
                className="px-3 sm:px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:brightness-110 text-[#0D2B55] text-[11px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer transition-all shadow-sm whitespace-nowrap"
              >
                <span>إتمام الطلب</span>
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      <ProductProfileModal />
      <CartDrawer />
      <CheckoutModal />

      <div className={showFloatingCartBar ? 'pb-20 sm:pb-0' : ''}>
        <Footer />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <StoreProvider>
      <StoreContent />
    </StoreProvider>
  );
}
