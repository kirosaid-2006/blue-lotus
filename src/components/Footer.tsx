'use client';

import React from 'react';
import Image from 'next/image';
import { useStore } from '../context/StoreContext';
import {
  Truck,
  Lock,
  Send,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { SocialPlatform } from '../types';

export default function Footer() {
  const { setCurrentView, storeSettings } = useStore();

  const getCleanWhatsAppLink = (phone: string) => {
    let clean = (phone || '01000000000').replace(/\D/g, '');
    if (clean.startsWith('0')) {
      clean = '2' + clean;
    } else if (!clean.startsWith('20') && clean.length === 10) {
      clean = '20' + clean;
    }
    return `https://wa.me/${clean}?text=${encodeURIComponent('أهلاً، أرغب في الاستفسار بخصوص منتجات متجر Blue Lotus Skincare')}`;
  };

  const renderSocialIcon = (platform: SocialPlatform) => {
    switch (platform) {
      case 'instagram':
        return (
          <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
        );
      case 'facebook':
        return (
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
        );
      case 'youtube':
        return (
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        );
      case 'telegram':
        return <Send className="w-4 h-4" />;
      case 'whatsapp':
        return <MessageCircle className="w-4 h-4" />;
      case 'tiktok':
        return (
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.25 1.25 2.29 2.5 2.53 1.09.21 2.26-.06 3.04-.84.66-.64.99-1.54 1.01-2.45V.02h-.73z" />
          </svg>
        );
      case 'x':
        return (
          <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        );
      case 'snapchat':
        return (
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M12.001 2c-3.87 0-6.19 2.74-6.2 5.58 0 1.21.43 2.37 1.08 3.15.11.13.16.27.14.41-.04.28-.48.61-1.02.73-.39.09-.76.05-1.06-.11-.27-.15-.46-.37-.58-.55-.07-.12-.22-.17-.35-.11-.14.06-.21.21-.17.35.25.96 1.04 1.68 2.05 1.93.18.04.35.08.5.11.08.02.16.07.19.15.08.21-.05.58-.29.89-.5.65-1.15 1.08-1.87 1.26-.2.05-.32.25-.27.45.05.2.25.32.45.27.88-.22 1.66-.73 2.26-1.48.24-.3.49-.52.75-.61.16-.06.33-.03.47.07.72.54 1.76.9 2.94.9 1.18 0 2.22-.36 2.94-.9.14-.1.31-.13.47-.07.26.09.51.31.75.61.6.75 1.38 1.26 2.26 1.48.2.05.4-.07.45-.27.05-.2-.07-.4-.27-.45-.72-.18-1.37-.61-1.87-1.26-.24-.31-.37-.68-.29-.89.03-.08.11-.13.19-.15.15-.03.32-.07.5-.11 1.01-.25 1.8-.97 2.05-1.93.04-.14-.03-.29-.17-.35-.13-.06-.28-.01-.35.11-.12.18-.31.4-.58.55-.3.16-.67.2-1.06.11-.54-.12-.98-.45-1.02-.73-.02-.14.03-.28.14-.41.65-.78 1.08-1.94 1.08-3.15-.01-2.84-2.33-5.58-6.2-5.58z" />
          </svg>
        );
      default:
        return <Share2 className="w-4 h-4" />;
    }
  };

  const getPlatformName = (platform: SocialPlatform) => {
    switch (platform) {
      case 'instagram': return 'Instagram';
      case 'facebook': return 'Facebook';
      case 'tiktok': return 'TikTok';
      case 'whatsapp': return 'WhatsApp';
      case 'telegram': return 'Telegram';
      case 'youtube': return 'YouTube';
      case 'x': return 'X';
      case 'snapchat': return 'Snapchat';
      default: return platform;
    }
  };

  return (
    <footer className="bg-[#0D2B55] border-t border-[#D4AF37]/30 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Main Minimal Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-5 md:gap-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setCurrentView('store')}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="relative w-10 h-10 rounded-full overflow-hidden ring-1 ring-[#D4AF37]/80 bg-white p-0.5 shrink-0 transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/logo.jpg"
                alt="Blue Lotus Skincare Logo"
                fill
                className="object-contain rounded-full"
              />
            </div>
            <div className="text-right">
              <span
                dir="ltr"
                className="font-serif text-base sm:text-lg font-bold text-white tracking-[0.18em] block leading-none"
              >
                BLUE LOTUS
              </span>
              <span
                dir="ltr"
                className="font-sans text-[9px] text-[#D4AF37] tracking-[0.2em] uppercase block mt-1"
              >
                SKINCARE
              </span>
            </div>
          </button>

          {/* Compact Inline Navigation & Delivery Note */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-200">
            <button
              type="button"
              onClick={() => setCurrentView('store')}
              className="hover:text-[#D4AF37] transition-colors cursor-pointer font-medium"
            >
              المتجر
            </button>
            <span className="h-3 w-[1px] bg-white/15" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setCurrentView('tracking')}
              className="hover:text-[#D4AF37] transition-colors cursor-pointer font-medium"
            >
              تتبع طلبك
            </button>
            <span className="h-3 w-[1px] bg-white/15" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Truck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span>شحن لـ 27 محافظة</span>
            </span>
          </div>

          {/* WhatsApp Contact & Socials */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <a
              href={getCleanWhatsAppLink(storeSettings.officialWhatsApp)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#091F3D] border border-[#D4AF37]/40 hover:border-[#D4AF37] text-white hover:text-[#D4AF37] text-xs font-medium transition-all"
              title="تواصل معنا عبر واتساب"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>واتساب</span>
              {storeSettings.officialWhatsApp && (
                <span dir="ltr" className="text-[11px] text-[#D4AF37] tabular-nums">
                  {storeSettings.officialWhatsApp}
                </span>
              )}
            </a>

            {storeSettings.socialLinks && storeSettings.socialLinks.length > 0 && (
              <div className="flex items-center gap-1.5">
                {storeSettings.socialLinks.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-[#091F3D] border border-white/15 hover:border-[#D4AF37] text-slate-200 hover:text-[#D4AF37] flex items-center justify-center transition-all"
                    title={getPlatformName(item.platform)}
                    aria-label={getPlatformName(item.platform)}
                  >
                    {renderSocialIcon(item.platform)}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <p className="flex flex-wrap items-center justify-center gap-1.5">
            <span dir="ltr">© 2026 Blue Lotus Skincare.</span>
            <span>جميع الحقوق محفوظة.</span>
          </p>

          <div className="flex items-center gap-3">
            <span className="text-slate-300">صُنع في مصر</span>
            <button
              type="button"
              onClick={() => setCurrentView('admin')}
              className="text-slate-500 hover:text-[#D4AF37] transition-colors p-1 cursor-pointer"
              title="دخول الإدارة"
              aria-label="دخول الإدارة"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
