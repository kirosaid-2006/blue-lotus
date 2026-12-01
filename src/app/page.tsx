'use client';

import React, { useState } from 'react';
import { StoreProvider, useStore } from '../context/StoreContext';
import Header from '../components/Header';
import ProductCard from '../components/ProductCard';
import CartDrawer from '../components/CartDrawer';
import CheckoutModal from '../components/CheckoutModal';
import AdminDashboard from '../components/AdminDashboard';
import OrderTrackingModal from '../components/OrderTrackingModal';
import FloatingWhatsApp from '../components/FloatingWhatsApp';
import Footer from '../components/Footer';
import { Search, ShoppingBag, Sparkles } from 'lucide-react';

function StoreContent() {
  const {
    products,
    currentView,
    cart,
    getCartSubtotal,
    isCartOpen,
    setIsCartOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
  } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    'الكل',
    ...Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
  ];

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = getCartSubtotal();
  const showFloatingCartBar =
    currentView === 'store' && totalCartItems > 0 && !isCartOpen && !isCheckoutOpen;

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'الكل' || p.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.nameEn.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F8F5EE] text-[#0D2B55]">
      <Header />

      <main className="flex-1">
        {currentView === 'store' && (
          <div>
            {/* Products Section */}
            <section id="products-section" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 md:py-12">
              
              {/* Section Header */}
              <div className="text-center space-y-1.5 sm:space-y-2 mb-5 sm:mb-8">
                <h2 className="text-xl sm:text-3xl font-black text-[#0D2B55]">
                  منتجات العناية بالبشرة
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  تركيبات طبيعية فاخرة لتغذية وترطيب ونضارة فائقة لبشرتك
                </p>
              </div>

              {/* Filters & Search Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
                
                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#0D2B55] text-white font-black shadow-sm'
                          : 'bg-white text-[#0D2B55] hover:text-[#0D2B55] border border-[#0D2B55]/15 hover:border-[#D4AF37]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative w-full sm:w-72">
                  <input
                    type="text"
                    placeholder="ابحث عن منتج بالاسم..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 sm:py-2 rounded-xl bg-white border border-[#0D2B55]/20 text-xs text-[#0D2B55] placeholder-slate-400 focus:border-[#D4AF37] focus:outline-none shadow-sm"
                  />
                  <Search className="w-4 h-4 text-[#0D2B55]/60 absolute right-3 top-3 sm:top-2.5" />
                </div>

              </div>

              {/* Products Grid */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-[#0D2B55]/10 p-8 shadow-sm">
                  <p className="text-slate-600 font-bold text-sm">لا توجد منتجات مطابقة للبحث</p>
                  <button
                    onClick={() => {
                      setSelectedCategory('الكل');
                      setSearchQuery('');
                    }}
                    className="mt-3 text-xs text-[#0D2B55] hover:text-[#D4AF37] underline font-bold cursor-pointer"
                  >
                    عرض كافة المنتجات
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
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

      {/* Floating Bottom Cart Summary Bar (Mobile & Quick Access) */}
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
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white text-[#0D2B55] text-[10px] font-black flex items-center justify-center">
                  {totalCartItems}
                </span>
              </div>
              <div className="min-w-0 leading-tight">
                <div className="text-[10px] sm:text-[11px] text-slate-300 font-bold whitespace-nowrap">
                  السلة ({totalCartItems} قطع)
                </div>
                <div className="text-xs sm:text-sm font-black text-[#D4AF37] whitespace-nowrap">
                  {cartSubtotal} ج.م
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] sm:text-xs font-bold cursor-pointer transition-all whitespace-nowrap"
              >
                عرض السلة
              </button>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(true)}
                className="px-3 sm:px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:brightness-110 text-[#0D2B55] text-[11px] sm:text-xs font-black flex items-center gap-1 cursor-pointer transition-all shadow-sm whitespace-nowrap"
              >
                <span>إتمام الطلب</span>
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Modals & Drawers */}
      <CartDrawer />
      <CheckoutModal />
      <FloatingWhatsApp />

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
