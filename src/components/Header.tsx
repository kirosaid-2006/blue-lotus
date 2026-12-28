'use client';

import React from 'react';
import Image from 'next/image';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Truck } from 'lucide-react';

export default function Header() {
  const {
    cart,
    myOrders,
    setIsCartOpen,
    currentView,
    setCurrentView,
    freeShippingThreshold,
    getCartSubtotal,
  } = useStore();

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const hasActiveOrder = myOrders.some(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled' && o.status !== 'returned'
  );
  const subtotal = getCartSubtotal();
  const diffToFree = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#FBF9F5]/92 border-b border-[#0D2B55]/8 shadow-[0_1px_12px_rgba(13,43,85,0.04)] transition-all">
      {/* Top Luxury Announcement Bar */}
      <div className="bg-[#0D2B55] text-[#F8F5EE] text-[10px] sm:text-[11px] font-medium py-1.5 px-3 text-center tracking-wide flex items-center justify-center gap-1.5 border-b border-[#D4AF37]/25">
        <Truck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
        <span className="leading-snug">
          {subtotal >= freeShippingThreshold ? (
            <span className="text-[#D4AF37] font-semibold">
              مبروك! حصلت على شحن مجاني لجميع محافظات مصر
            </span>
          ) : (
            <span>
              شحن مجاني للطلبات فوق{' '}
              <span className="font-semibold text-[#D4AF37]">{freeShippingThreshold} ج.م</span>
              {subtotal > 0 && (
                <>
                  {' '}
                  — متبقي{' '}
                  <span className="underline decoration-[#D4AF37]/70 font-semibold text-white">
                    {diffToFree} ج.م
                  </span>
                </>
              )}
            </span>
          )}
        </span>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[60px] sm:h-[74px] flex items-center justify-between gap-2">
        {/* Logo & Brand */}
        <button
          type="button"
          onClick={() => setCurrentView('store')}
          className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0 text-right"
        >
          <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden ring-1 ring-[#D4AF37]/80 shadow-sm bg-white p-0.5 shrink-0 transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/logo.jpg"
              alt="Blue Lotus Skincare Logo"
              fill
              className="object-contain rounded-full"
              priority
            />
          </div>
          <div className="min-w-0">
            <span
              dir="ltr"
              className="font-serif tracking-[0.14em] sm:tracking-[0.2em] text-[16px] sm:text-[23px] font-bold text-[#0D2B55] block leading-none whitespace-nowrap"
            >
              BLUE LOTUS
            </span>
            <p
              dir="ltr"
              className="font-sans text-[8px] sm:text-[10px] text-[#0D2B55]/60 font-medium tracking-[0.14em] sm:tracking-[0.16em] uppercase mt-1 whitespace-nowrap text-right"
            >
              <span className="sm:hidden">SKINCARE</span>
              <span className="hidden sm:inline">SKINCARE • NATURAL LUXURY</span>
            </p>
          </div>
        </button>

        {/* Center Navigation */}
        <nav className="flex items-center gap-0.5 sm:gap-1 bg-white/80 px-1 sm:px-1.5 py-1 rounded-full border border-[#0D2B55]/10 shrink-0 shadow-[0_1px_6px_rgba(13,43,85,0.03)]">
          <button
            type="button"
            onClick={() => setCurrentView('store')}
            className={`px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              currentView === 'store'
                ? 'bg-[#0D2B55] text-white shadow-sm'
                : 'text-[#0D2B55]/70 hover:text-[#0D2B55] hover:bg-[#F8F5EE]'
            }`}
          >
            المتجر
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('tracking')}
            className={`relative px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              currentView === 'tracking'
                ? 'bg-[#0D2B55] text-white shadow-sm'
                : 'text-[#0D2B55]/70 hover:text-[#0D2B55] hover:bg-[#F8F5EE]'
            }`}
          >
            تتبع طلبك
            {hasActiveOrder && currentView !== 'tracking' && (
              <span
                className="absolute top-0.5 left-1 w-2 h-2 rounded-full bg-[#D4AF37] ring-2 ring-white"
                aria-label="لديك طلب نشط"
              />
            )}
          </button>
        </nav>

        {/* Cart Trigger */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 sm:p-2.5 rounded-full bg-white border border-[#0D2B55]/15 text-[#0D2B55] hover:border-[#D4AF37] hover:text-[#0D2B55] transition-all shadow-[0_2px_8px_rgba(13,43,85,0.04)] group cursor-pointer"
            aria-label="سلة المشتريات"
          >
            <ShoppingBag className="w-[18px] h-[18px] sm:w-5 sm:h-5 transition-transform group-hover:scale-105" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#0D2B55] text-[#D4AF37] text-[10px] font-bold flex items-center justify-center shadow-md ring-2 ring-[#FBF9F5]">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
