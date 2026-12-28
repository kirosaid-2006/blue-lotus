'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { getDisplayCategory, hasActiveDiscount, getDiscountPercent } from '../lib/categories';
import {
  X,
  ShoppingBag,
  Check,
  Plus,
  Minus,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  Droplets,
  Sparkles,
  Leaf,
  Truck,
  FileText,
} from 'lucide-react';

export default function ProductProfileModal() {
  const {
    selectedProduct,
    setSelectedProductId,
    products,
    addToCart,
    setIsCheckoutOpen,
  } = useStore();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeSection, setActiveSection] = useState<'overview' | 'usage' | 'warnings'>('overview');
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
    setAddedFeedback(false);
    setActiveSection('overview');
  }, [selectedProduct?.id]);

  // Lock background scroll & support Escape key
  useEffect(() => {
    if (!selectedProduct) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProductId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProduct, setSelectedProductId]);

  if (!selectedProduct) return null;

  const product = selectedProduct;
  const gallery = Array.from(
    new Set(
      [product.image, ...(Array.isArray(product.images) ? product.images : [])].filter(
        (u) => Boolean(u && u.trim())
      )
    )
  );
  const safeIdx = gallery.length > 0 ? activeImageIdx % gallery.length : 0;
  const isOutOfStock = product.stock <= 0;
  const hasDiscount = hasActiveDiscount(product);
  const discountPercent = getDiscountPercent(product);
  const savings =
    hasDiscount && product.originalPrice ? product.originalPrice - product.price : 0;
  const displayCategory = getDisplayCategory(product);

  const hasIngredients = Boolean(product.ingredients && product.ingredients.trim());
  const hasUses = Boolean(product.uses && product.uses.trim());
  const hasHowToUse = Boolean(product.howToUse && product.howToUse.trim());
  const hasWarnings = Boolean(product.warnings && product.warnings.trim());

  const relatedProducts = products
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const handleClose = () => setSelectedProductId(null);

  const handleAdd = () => {
    if (isOutOfStock) return;
    const ok = addToCart(product, quantity);
    if (ok) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const handleQuickBuy = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    setSelectedProductId(null);
    setIsCheckoutOpen(true);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || gallery.length <= 1) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 35) {
      if (delta > 0) setActiveImageIdx((prev) => (prev + 1) % gallery.length);
      else setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
    }
    touchStartX.current = null;
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0D2B55]/55 backdrop-blur-md flex items-start sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="animate-modal-in relative w-full sm:max-w-4xl bg-[#FBF9F5] sm:rounded-3xl shadow-2xl overflow-hidden min-h-screen sm:min-h-0 sm:max-h-[92vh] flex flex-col text-[#0D2B55]">
        {/* Sticky Top Header */}
        <div className="sticky top-0 z-20 px-4 sm:px-6 py-3 bg-white/95 backdrop-blur-md border-b border-[#0D2B55]/8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span
              dir="ltr"
              className="font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-[#EEF3FA] text-[#0D2B55] shrink-0"
            >
              {displayCategory}
            </span>
            <span dir="auto" className="text-xs sm:text-sm font-semibold text-[#0D2B55]/80 truncate">
              {product.name}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق تفاصيل المنتج"
            className="p-2 rounded-full text-slate-500 hover:text-[#0D2B55] hover:bg-[#F8F5EE] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 p-4 sm:p-6 md:p-8">
            {/* COLUMN 1: Multi-Image Gallery */}
            <div className="space-y-3">
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative w-full aspect-square rounded-2xl overflow-hidden bg-white border border-[#0D2B55]/10 shadow-sm"
              >
                <img
                  src={gallery[safeIdx] || product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />

                {hasDiscount && discountPercent > 0 && (
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#0D2B55] text-[#D4AF37] text-xs font-bold shadow-md">
                    خصم {discountPercent}%
                  </span>
                )}

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="الصورة السابقة"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 backdrop-blur-sm border border-[#0D2B55]/15 text-[#0D2B55] flex items-center justify-center shadow hover:bg-[#0D2B55] hover:text-[#D4AF37] transition-all cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveImageIdx((prev) => (prev + 1) % gallery.length)}
                      aria-label="الصورة التالية"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 backdrop-blur-sm border border-[#0D2B55]/15 text-[#0D2B55] flex items-center justify-center shadow hover:bg-[#0D2B55] hover:text-[#D4AF37] transition-all cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-sm text-white text-[11px] font-medium tabular-nums">
                      {safeIdx + 1} / {gallery.length}
                    </span>
                  </>
                )}
              </div>

              {/* Thumbnail Strip */}
              {gallery.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl.slice(0, 40)}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                        idx === safeIdx
                          ? 'border-[#0D2B55] ring-2 ring-[#D4AF37]/40 scale-[1.03]'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* COLUMN 2: Product Details & Actions */}
            <div className="flex flex-col space-y-5 text-right">
              {/* Title & Stock */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-start gap-2">
                  {isOutOfStock ? (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200">
                      نفد من المخزون
                    </span>
                  ) : product.stock <= 5 ? (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      متبقي {product.stock} قطع فقط
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#A7C4A0]/25 text-[#3F5D3A] border border-[#A7C4A0]/40">
                      متاح بالمخزون
                    </span>
                  )}
                </div>

                <h2 dir="auto" className="text-right font-sans text-xl sm:text-2xl font-bold text-[#0D2B55] leading-snug">
                  {product.name}
                </h2>
                {product.nameEn && (
                  <p dir="ltr" className="text-right font-sans text-sm text-[#0D2B55]/60 tracking-wide">
                    {product.nameEn}
                  </p>
                )}
              </div>

              {/* Price Box */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-bold text-[#0D2B55] tabular-nums">
                    {product.price}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">ج.م</span>
                  {hasDiscount && product.originalPrice && (
                    <span className="text-sm text-slate-400 line-through tabular-nums">
                      {product.originalPrice} ج.م
                    </span>
                  )}
                </div>

                {hasDiscount && savings > 0 && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    وفّري {savings} ج.م
                  </span>
                )}
              </div>

              {/* Quantity & CTA Buttons */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-[#0D2B55]/80">الكمية:</span>
                  <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-xl border border-[#0D2B55]/15">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={isOutOfStock || quantity <= 1}
                      className="text-[#0D2B55] disabled:opacity-30 cursor-pointer p-0.5"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold text-[#0D2B55] min-w-[20px] text-center tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      disabled={isOutOfStock || quantity >= product.stock}
                      className="text-[#0D2B55] disabled:opacity-30 cursor-pointer p-0.5"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="text-xs text-slate-500 mr-auto tabular-nums">
                    الإجمالي: <strong className="text-[#0D2B55]">{product.price * quantity} ج.م</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={isOutOfStock}
                    className={`h-12 px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isOutOfStock
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : addedFeedback
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'bg-[#EEF3FA] hover:bg-[#E6F0FF] text-[#0D2B55] border border-[#0D2B55]/15 hover:border-[#D4AF37]'
                    }`}
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>تمت الإضافة</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>أضف للسلة</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleQuickBuy}
                    disabled={isOutOfStock}
                    className={`h-12 px-4 rounded-2xl text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center transition-all cursor-pointer border ${
                      isOutOfStock
                        ? 'bg-slate-100 text-slate-400 border-slate-100 cursor-not-allowed'
                        : 'bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] border-[#0D2B55] hover:border-[#D4AF37]/70 shadow-[0_3px_12px_rgba(13,43,85,0.2)] active:scale-[0.98]'
                    }`}
                  >
                    <span>اطلبي الآن</span>
                  </button>
                </div>
              </div>

              {/* Shipping Note */}
              <div className="flex items-center gap-2 text-[11.5px] text-[#0D2B55]/80 bg-white/80 border border-[#0D2B55]/8 rounded-xl px-3.5 py-2.5">
                <Truck className="w-4 h-4 text-[#0D2B55] shrink-0" />
                <span>توصيل لجميع محافظات مصر (27 محافظة)</span>
              </div>

              {/* Profile Tabs (Description / How to Use / Warnings) */}
              <div className="space-y-3 pt-2 border-t border-[#0D2B55]/10">
                <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#0D2B55]/10 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setActiveSection('overview')}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      activeSection === 'overview'
                        ? 'bg-[#0D2B55] text-white'
                        : 'text-[#0D2B55]/70 hover:bg-[#F8F5EE]'
                    }`}
                  >
                    الوصف والمكونات
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('usage')}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      activeSection === 'usage'
                        ? 'bg-[#0D2B55] text-white'
                        : 'text-[#0D2B55]/70 hover:bg-[#F8F5EE]'
                    }`}
                  >
                    طريقة الاستخدام
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('warnings')}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      activeSection === 'warnings'
                        ? 'bg-amber-600 text-white'
                        : 'text-[#0D2B55]/70 hover:bg-amber-50'
                    }`}
                  >
                    تحذيرات
                  </button>
                </div>

                {/* Tab Content */}
                {activeSection === 'overview' && (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-white border border-[#0D2B55]/8 space-y-1.5">
                      <div className="text-xs font-bold text-[#0D2B55] flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>وصف المنتج</span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed whitespace-pre-line">
                        {product.description}
                      </p>
                    </div>

                    {hasIngredients && (
                      <div className="p-4 rounded-2xl bg-[#A7C4A0]/12 border border-[#A7C4A0]/35 space-y-1.5">
                        <div className="text-xs font-bold text-[#3F5D3A] flex items-center gap-1.5">
                          <Leaf className="w-3.5 h-3.5 text-[#5F7D59]" />
                          <span>المكونات الفعالة</span>
                        </div>
                        <p className="text-xs sm:text-[13px] text-[#2F472B] leading-relaxed whitespace-pre-line">
                          {product.ingredients}
                        </p>
                      </div>
                    )}

                    {hasUses && (
                      <div className="p-4 rounded-2xl bg-[#EEF3FA]/70 border border-[#0D2B55]/10 space-y-1.5">
                        <div className="text-xs font-bold text-[#0D2B55] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>الاستخدامات والفوائد</span>
                        </div>
                        <p className="text-xs sm:text-[13px] text-[#0D2B55]/85 leading-relaxed whitespace-pre-line">
                          {product.uses}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeSection === 'usage' && (
                  <div className="p-4 rounded-2xl bg-white border border-[#0D2B55]/8 space-y-2">
                    <div className="text-xs font-bold text-[#0D2B55] flex items-center gap-1.5">
                      <Droplets className="w-4 h-4 text-[#0D2B55]" />
                      <span>طريقة الاستخدام الصحيحة</span>
                    </div>
                    {hasHowToUse ? (
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed whitespace-pre-line">
                        {product.howToUse}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 leading-relaxed">
                        يُستخدم على بشرة نظيفة وجافة صباحاً أو مساءً بكمية مناسبة مع التدليك اللطيف حتى تمام الامتصاص. (يمكن للإداري تخصيص طريقة الاستخدام الكاملة من لوحة التحكم).
                      </p>
                    )}
                  </div>
                )}

                {activeSection === 'warnings' && (
                  <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2">
                    <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>تحذيرات وإرشادات الأمان</span>
                    </div>
                    {hasWarnings ? (
                      <p className="text-xs sm:text-[13px] text-amber-950/85 leading-relaxed whitespace-pre-line">
                        {product.warnings}
                      </p>
                    ) : (
                      <p className="text-xs text-amber-900/75 leading-relaxed">
                        للاستخدام الخارجي فقط. يُتجنب ملامسة العينين. يُنصح بإجراء اختبار حساسية على جزء صغير من الجلد قبل الاستخدام الأول، ويُحفظ في مكان بارد وجاف بعيداً عن متناول الأطفال.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="border-t border-[#0D2B55]/8 bg-[#F8F5EE]/70 p-4 sm:p-6 md:p-8 space-y-3">
              <h3 className="text-sm sm:text-base font-bold text-[#0D2B55]">
                منتجات قد تعجبك أيضاً
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {relatedProducts.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => setSelectedProductId(rel.id)}
                    className="group bg-white rounded-xl border border-[#0D2B55]/8 hover:border-[#D4AF37]/60 p-2 text-right transition-all cursor-pointer shadow-sm"
                  >
                    <div className="aspect-square rounded-lg overflow-hidden bg-[#F8F5EE] mb-2">
                      <img
                        src={rel.image}
                        alt={rel.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <p className="text-[11px] font-semibold text-[#0D2B55] line-clamp-1">
                      {rel.name}
                    </p>
                    <p className="text-xs font-bold text-[#0D2B55] mt-0.5 tabular-nums">
                      {rel.price} ج.م
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
