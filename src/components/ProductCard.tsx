'use client';

import React, { useState } from 'react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { getDisplayCategory, hasActiveDiscount, getDiscountPercent } from '../lib/categories';
import { ShoppingBag, Check, Images } from 'lucide-react';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, setIsCheckoutOpen, setSelectedProductId } = useStore();
  const [isAddedRecently, setIsAddedRecently] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const hasDiscount = hasActiveDiscount(product);
  const discountPercent = getDiscountPercent(product);
  const displayCategory = getDisplayCategory(product);
  const extraImagesCount = Array.isArray(product.images)
    ? product.images.filter((u) => u && u !== product.image).length
    : 0;

  const handleOpenProfile = () => {
    setSelectedProductId(product.id);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    const success = addToCart(product, 1);
    if (success) {
      setIsAddedRecently(true);
      setTimeout(() => setIsAddedRecently(false), 1800);
    }
  };

  const handleQuickOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
    setIsCheckoutOpen(true);
  };

  return (
    <article
      onClick={handleOpenProfile}
      className="group relative rounded-2xl bg-white border border-[#0D2B55]/8 hover:border-[#D4AF37]/60 p-2 sm:p-3 transition-all duration-300 shadow-[0_2px_10px_rgba(13,43,85,0.03)] hover:shadow-[0_12px_30px_rgba(13,43,85,0.08)] flex flex-col justify-between cursor-pointer"
    >
      {/* Product Image */}
      <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2.5 sm:mb-3.5 bg-[#F8F5EE]">
        <img
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            isOutOfStock ? 'grayscale opacity-60' : ''
          }`}
          loading="lazy"
        />

        {/* Floating Top-Right Badges */}
        <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 flex flex-col gap-1 z-10">
          {hasDiscount && discountPercent > 0 && !isOutOfStock && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-[#0D2B55] text-[#D4AF37] text-[9px] sm:text-[11px] font-bold shadow-sm tracking-wide">
              -{discountPercent}%
            </span>
          )}

          {isOutOfStock ? (
            <span className="px-2 py-0.5 rounded-full bg-white/95 border border-red-200 text-red-600 text-[9px] sm:text-[10px] font-bold shadow-sm">
              نفد المخزون
            </span>
          ) : isLowStock ? (
            <span className="px-2 py-0.5 rounded-full bg-amber-50/95 border border-amber-300 text-amber-900 text-[9px] sm:text-[10px] font-semibold shadow-sm">
              باقي {product.stock}
            </span>
          ) : null}
        </div>

        {/* Multi-image badge */}
        {extraImagesCount > 0 && (
          <div className="absolute bottom-1.5 left-1.5 sm:bottom-2 sm:left-2 px-1.5 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-white text-[9px] sm:text-[10px] font-medium flex items-center gap-1">
            <Images className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            <span>{extraImagesCount + 1}</span>
          </div>
        )}

        {/* Quick View subtle hint on desktop hover */}
        <div className="hidden sm:flex absolute inset-x-2.5 bottom-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 justify-center">
          <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[#0D2B55] text-[11px] font-semibold shadow-sm border border-[#0D2B55]/10">
            عرض التفاصيل
          </span>
        </div>

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center p-2">
            <span className="bg-white border border-red-200 shadow-sm rounded-lg px-2.5 py-1 text-red-600 font-bold text-[10px] sm:text-xs">
              غير متوفر حالياً
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex-1 flex flex-col justify-between space-y-2 sm:space-y-2.5 px-0.5">
        <div>
          {/* Category */}
          <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[11px]">
            <span
              dir="ltr"
              className="font-sans font-medium tracking-wider uppercase text-[#0D2B55]/60 truncate"
            >
              {displayCategory}
            </span>
          </div>

          {/* Product Title */}
          <h3
            dir="auto"
            className="text-right font-sans text-[12.5px] sm:text-[15px] font-semibold text-[#0D2B55] group-hover:text-[#0D2B55]/80 transition-colors mt-1 leading-snug line-clamp-2 min-h-[2.45em]"
          >
            {product.name}
          </h3>

          {/* Short Description (Desktop only to keep 2-col mobile super clean & airy) */}
          <p className="hidden sm:block text-[11.5px] text-slate-500 line-clamp-2 mt-1 leading-relaxed font-normal">
            {product.description}
          </p>
        </div>

        {/* Price Row */}
        <div className="pt-2 border-t border-[#0D2B55]/6">
          <div className="flex items-baseline justify-between gap-1 flex-wrap">
            <div className="flex items-baseline gap-1 sm:gap-1.5">
              <span className="text-[15px] sm:text-[19px] font-bold text-[#0D2B55] tabular-nums">
                {product.price}
              </span>
              <span className="text-[10px] sm:text-xs font-medium text-slate-500">ج.م</span>
              {hasDiscount && product.originalPrice && (
                <span className="text-[10px] sm:text-xs text-slate-400 line-through tabular-nums">
                  {product.originalPrice}
                </span>
              )}
            </div>

            {!isOutOfStock && (
              <span className="hidden sm:inline-block text-[10px] font-semibold text-[#4E6B49] bg-[#A7C4A0]/20 px-2 py-0.5 rounded-full">
                متوفر
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons — stacked cleanly on 2-col mobile, side-by-side on desktop */}
        <div className="flex flex-col sm:grid sm:grid-cols-2 gap-1.5 sm:gap-2 pt-1">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full h-9 sm:h-10 px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : isAddedRecently
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-[#F1F5FA] hover:bg-[#E6F0FF] text-[#0D2B55] border border-[#0D2B55]/10 hover:border-[#D4AF37]'
            }`}
          >
            {isAddedRecently ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>أُضيف للسلة</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span>أضف للسلة</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleQuickOrder}
            disabled={isOutOfStock}
            className={`w-full h-9 sm:h-10 px-3 rounded-xl text-[11px] sm:text-xs font-semibold tracking-wide transition-all flex items-center justify-center cursor-pointer whitespace-nowrap border ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 border-slate-100 cursor-not-allowed'
                : 'bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] border-[#0D2B55] hover:border-[#D4AF37]/70 shadow-[0_2px_8px_rgba(13,43,85,0.16)] active:scale-[0.98]'
            }`}
          >
            <span>طلب فوري</span>
          </button>
        </div>
      </div>
    </article>
  );
}
