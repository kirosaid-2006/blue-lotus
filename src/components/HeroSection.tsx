'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { HeroBanner } from '../types';
import { ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';

export default function HeroSection() {
  const {
    heroBanners,
    products,
    setSelectedProductId,
    setSelectedCategory,
  } = useStore();

  const activeBanners = [...heroBanners]
    .filter((b) => b.isActive && b.image)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = activeBanners.length;
  const safeIndex = count > 0 ? currentIndex % count : 0;

  // Auto-advance every 5.5 seconds on BOTH desktop & mobile
  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % count);
    }, 5500);
    return () => clearInterval(timer);
  }, [count, isPaused]);

  if (count === 0) return null;

  const currentBanner = activeBanners[safeIndex];

  const goNext = () => setCurrentIndex((prev) => (prev + 1) % count);
  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + count) % count);

  const handleBannerAction = (banner: HeroBanner) => {
    if (banner.targetProductId && products.some((p) => p.id === banner.targetProductId)) {
      setSelectedProductId(banner.targetProductId);
      return;
    }
    if (banner.targetCategory) {
      setSelectedCategory(banner.targetCategory);
    }
    const el = document.getElementById('products-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const deltaX = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(deltaX) > 35) {
        if (deltaX > 0) goNext();
        else goPrev();
      }
      touchStartX.current = null;
    }
    setIsPaused(false);
  };

  const isDark = currentBanner.theme === 'dark';

  return (
    <section
      className="relative w-full overflow-hidden bg-[#F8F5EE] select-none group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="إعلانات Blue Lotus Skincare"
    >
      {/* Unified Widescreen Editorial Carousel (Same images, layout, overlay & Ken Burns animation on BOTH Desktop & Mobile!) */}
      <div className="relative w-full aspect-[16/9] min-h-[215px] sm:aspect-auto sm:h-[380px] md:h-[460px] lg:h-[520px] xl:h-[560px]">
        {activeBanners.map((banner, idx) => {
          const isActive = idx === safeIndex;
          const dark = banner.theme === 'dark';
          const showTextOverlay =
            banner.showOverlay !== false &&
            (banner.title || banner.subtitle || banner.ctaLabel);

          return (
            <div
              key={banner.id}
              aria-hidden={!isActive}
              onClick={() => handleBannerAction(banner)}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out cursor-pointer ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={banner.image}
                alt={banner.title || 'Blue Lotus Skincare'}
                className={`w-full h-full object-cover object-left ${
                  isActive ? 'animate-ken-burns' : ''
                }`}
              />

              {/* Subtle Editorial Gradient for crisp Arabic readability on the right side */}
              {showTextOverlay && (
                <div
                  className={`absolute inset-0 ${
                    dark
                      ? 'bg-gradient-to-l from-[#0D2B55]/88 via-[#0D2B55]/48 to-transparent'
                      : 'bg-gradient-to-l from-[#FBF9F5]/92 via-[#FBF9F5]/48 to-transparent'
                  }`}
                />
              )}

              {/* Editorial Typography & CTA Overlay (Right Side in RTL — scales cleanly from mobile to desktop) */}
              {showTextOverlay && (
                <div className="absolute inset-0 flex items-center">
                  <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 lg:px-14">
                    <div className="max-w-[58%] sm:max-w-md md:max-w-lg text-right space-y-1.5 sm:space-y-3 md:space-y-4">
                      {banner.eyebrow && (
                        <div className="inline-flex items-center gap-1.5 sm:gap-2">
                          <span className="h-[1px] w-4 sm:w-7 bg-[#D4AF37]" />
                          <span
                            dir="ltr"
                            className={`text-[8px] sm:text-[10px] md:text-[11px] font-semibold tracking-[0.16em] sm:tracking-[0.22em] uppercase truncate ${
                              dark ? 'text-[#D4AF37]' : 'text-[#0D2B55]/80'
                            }`}
                          >
                            {banner.eyebrow}
                          </span>
                        </div>
                      )}

                      {banner.title && (
                        <h1
                          className={`text-[15px] sm:text-2xl md:text-4xl lg:text-[44px] font-bold leading-[1.28] sm:leading-[1.22] tracking-tight ${
                            dark ? 'text-white' : 'text-[#0D2B55]'
                          }`}
                        >
                          {banner.title}
                        </h1>
                      )}

                      {banner.subtitle && (
                        <p
                          className={`text-[10px] sm:text-xs md:text-sm lg:text-[15px] leading-relaxed font-normal max-w-md line-clamp-2 sm:line-clamp-none ${
                            dark ? 'text-slate-200' : 'text-[#0D2B55]/80'
                          }`}
                        >
                          {banner.subtitle}
                        </p>
                      )}

                      {banner.ctaLabel && (
                        <div className="pt-1 sm:pt-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBannerAction(banner);
                            }}
                            className={`inline-flex items-center gap-1.5 sm:gap-2.5 px-3.5 sm:px-6 md:px-7 py-1.5 sm:py-3 rounded-full text-[10.5px] sm:text-xs md:text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer shadow-lg hover:-translate-y-0.5 ${
                              dark
                                ? 'bg-[#D4AF37] text-[#0D2B55] hover:bg-white'
                                : 'bg-[#0D2B55] text-white hover:bg-[#091F3D] hover:text-[#D4AF37]'
                            }`}
                          >
                            <span>{banner.ctaLabel}</span>
                            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Navigation Arrows (desktop hover; mobile uses touch swipe & dots for clean unobstructed layout) */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="الإعلان السابق"
              className={`hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full backdrop-blur-md items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer border ${
                isDark
                  ? 'bg-white/15 border-white/25 text-white hover:bg-[#D4AF37] hover:text-[#0D2B55]'
                  : 'bg-white/75 border-[#0D2B55]/15 text-[#0D2B55] hover:bg-[#0D2B55] hover:text-[#D4AF37]'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="الإعلان التالي"
              className={`hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full backdrop-blur-md items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer border ${
                isDark
                  ? 'bg-white/15 border-white/25 text-white hover:bg-[#D4AF37] hover:text-[#0D2B55]'
                  : 'bg-white/75 border-[#0D2B55]/15 text-[#0D2B55] hover:bg-[#0D2B55] hover:text-[#D4AF37]'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Elegant Bottom Indicator Dots */}
        {count > 1 && (
          <div className="absolute bottom-2.5 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2 bg-black/15 backdrop-blur-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full">
            {activeBanners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                aria-label={`عرض الإعلان ${idx + 1}`}
                className={`h-1 sm:h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === safeIndex
                    ? 'w-5 sm:w-7 bg-[#D4AF37]'
                    : 'w-1.5 sm:w-2 bg-white/60 hover:bg-white'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
