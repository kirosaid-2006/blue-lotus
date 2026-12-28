'use client';

import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { HeroBanner } from '../../types';
import { STORE_CATEGORIES } from '../../lib/categories';
import { compressImageFile } from '../../lib/imageUtils';
import {
  Plus,
  Trash2,
  Edit,
  Upload,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  RotateCcw,
  Image as ImageIcon,
  X,
  Check,
  Smartphone,
  Monitor,
} from 'lucide-react';

export default function HeroBannersTab({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const {
    heroBanners,
    products,
    addHeroBanner,
    updateHeroBanner,
    deleteHeroBanner,
    moveHeroBanner,
    resetHeroBanners,
  } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<HeroBanner | null>(null);

  const [desktopImage, setDesktopImage] = useState('');
  const [mobileImage, setMobileImage] = useState('');
  const [eyebrow, setEyebrow] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [ctaLabel, setCtaLabel] = useState('تسوقي الآن');
  const [targetProductId, setTargetProductId] = useState('');
  const [targetCategory, setTargetCategory] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showOverlay, setShowOverlay] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const resetForm = () => {
    setEditingBanner(null);
    setDesktopImage('');
    setMobileImage('');
    setEyebrow('');
    setTitle('');
    setSubtitle('');
    setCtaLabel('تسوقي الآن');
    setTargetProductId('');
    setTargetCategory('');
    setTheme('light');
    setShowOverlay(false); // default off for ready-made ad posters uploaded by admin
  };

  const openAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEdit = (b: HeroBanner) => {
    setEditingBanner(b);
    setDesktopImage(b.image);
    setMobileImage(b.mobileImage || '');
    setEyebrow(b.eyebrow || '');
    setTitle(b.title || '');
    setSubtitle(b.subtitle || '');
    setCtaLabel(b.ctaLabel || '');
    setTargetProductId(b.targetProductId || '');
    setTargetCategory(b.targetCategory || '');
    setTheme(b.theme || 'light');
    setShowOverlay(b.showOverlay !== false);
    setIsModalOpen(true);
  };

  const handleUploadDesktop = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 1400, 0.8);
      setDesktopImage(dataUrl);
    } catch {
      onNotify('تعذر قراءة الصورة، جرب صورة أخرى');
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadMobile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 960, 0.8);
      setMobileImage(dataUrl);
    } catch {
      onNotify('تعذر قراءة صورة الموبايل');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desktopImage.trim()) {
      onNotify('يرجى رفع صورة الإعلان أو وضع رابطها أولاً');
      return;
    }

    const payload = {
      image: desktopImage.trim(),
      mobileImage: mobileImage.trim() || undefined,
      eyebrow: eyebrow.trim() || undefined,
      title: title.trim() || undefined,
      subtitle: subtitle.trim() || undefined,
      ctaLabel: ctaLabel.trim() || undefined,
      targetProductId: targetProductId || undefined,
      targetCategory: targetCategory || undefined,
      theme,
      showOverlay,
    };

    if (editingBanner) {
      updateHeroBanner(editingBanner.id, payload);
      onNotify('✓ تم تحديث صورة الإعلان وحفظها سحابياً');
    } else {
      addHeroBanner({
        ...payload,
        isActive: true,
      });
      onNotify('✓ تم إضافة الإعلان الجديد إلى الهيرو فوراً');
    }
    setIsModalOpen(false);
    resetForm();
  };

  const sortedBanners = [...heroBanners].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-[#0D2B55]/10 shadow-sm">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#0D2B55] flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#D4AF37]" />
            <span>صور الإعلانات والهيرو ({sortedBanners.length})</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            أضف، عدّل، رتّب، أو أوقف أي إعلان في الهيرو — التعديل يظهر فوراً عند كل العملاء على الموبايل والكمبيوتر
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (confirm('استعادة بنرات Blue Lotus الافتراضية الخمسة؟')) {
                resetHeroBanners();
                onNotify('✓ تمت استعادة الإعلانات الافتراضية');
              }
            }}
            className="px-3 py-2.5 rounded-xl bg-[#F8F5EE] hover:bg-[#E6F0FF] text-[#0D2B55] border border-[#0D2B55]/15 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">استعادة الافتراضي</span>
          </button>

          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2.5 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة إعلان جديد</span>
          </button>
        </div>
      </div>

      {/* Banners List */}
      {sortedBanners.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-[#0D2B55]/10 space-y-2">
          <ImageIcon className="w-10 h-10 mx-auto text-slate-300" />
          <p className="text-sm font-bold text-[#0D2B55]">لا توجد صور إعلانات في الهيرو حالياً</p>
          <p className="text-xs text-slate-500">اضغط &quot;إضافة إعلان جديد&quot; لرفع أول صورة</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedBanners.map((banner, idx) => {
            const linkedProd = products.find((p) => p.id === banner.targetProductId);

            return (
              <div
                key={banner.id}
                className={`rounded-2xl bg-white border transition-all overflow-hidden shadow-sm ${
                  banner.isActive
                    ? 'border-[#0D2B55]/12 hover:border-[#D4AF37]/60'
                    : 'border-slate-200 opacity-65'
                }`}
              >
                {/* Preview Images */}
                <div className="relative aspect-[16/8] bg-[#F8F5EE] overflow-hidden">
                  <img
                    src={banner.image}
                    alt={banner.title || `إعلان ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#0D2B55]/90 text-[#D4AF37] text-[10px] font-bold">
                      #{idx + 1}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        banner.isActive
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-600 text-white'
                      }`}
                    >
                      {banner.isActive ? 'ظاهر' : 'مخفي'}
                    </span>
                  </div>

                  {banner.mobileImage && banner.mobileImage !== banner.image && (
                    <div className="absolute bottom-2 left-2 w-12 h-15 rounded-lg overflow-hidden border-2 border-white shadow-lg bg-white">
                      <img
                        src={banner.mobileImage}
                        alt="معاينة الموبايل"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Meta & Controls */}
                <div className="p-3.5 sm:p-4 space-y-3 text-right">
                  <div>
                    <h4 className="text-sm font-bold text-[#0D2B55] truncate">
                      {banner.title || 'صورة إعلان بدون عنوان نصي'}
                    </h4>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-500">
                      {banner.showOverlay === false ? (
                        <span className="px-2 py-0.5 rounded bg-[#F8F5EE] text-[#0D2B55]/80">
                          إعلان صافي بدون نص إضافي
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-[#EEF3FA] text-[#0D2B55]">
                          مع نص ({banner.theme === 'dark' ? 'خلفية داكنة' : 'خلفية فاتحة'})
                        </span>
                      )}
                      {linkedProd && (
                        <span className="px-2 py-0.5 rounded bg-[#A7C4A0]/20 text-[#3F5D3A] truncate max-w-[180px]">
                          مرتبط بـ: {linkedProd.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[#0D2B55]/8">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveHeroBanner(banner.id, 'up')}
                        disabled={idx === 0}
                        className="p-2 rounded-lg bg-[#F8F5EE] hover:bg-[#E6F0FF] text-[#0D2B55] disabled:opacity-30 cursor-pointer"
                        title="تقديم الإعلان"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveHeroBanner(banner.id, 'down')}
                        disabled={idx === sortedBanners.length - 1}
                        className="p-2 rounded-lg bg-[#F8F5EE] hover:bg-[#E6F0FF] text-[#0D2B55] disabled:opacity-30 cursor-pointer"
                        title="تأخير الإعلان"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateHeroBanner(banner.id, { isActive: !banner.isActive });
                          onNotify(banner.isActive ? 'تم إخفاء الإعلان' : 'تم إظهار الإعلان');
                        }}
                        className="p-2 rounded-lg bg-[#F8F5EE] hover:bg-[#E6F0FF] text-[#0D2B55] cursor-pointer"
                        title={banner.isActive ? 'إخفاء الإعلان' : 'إظهار الإعلان'}
                      >
                        {banner.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(banner)}
                        className="px-3 py-1.5 rounded-lg bg-[#EEF3FA] hover:bg-[#0D2B55] text-[#0D2B55] hover:text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>تعديل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('حذف هذا الإعلان من الهيرو؟')) {
                            deleteHeroBanner(banner.id);
                            onNotify('تم حذف الإعلان');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 cursor-pointer transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT HERO BANNER MODAL */}
      {isModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-[#0D2B55]/55 backdrop-blur-md flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
        >
          <div className="animate-modal-in relative w-full max-w-2xl bg-[#FBF9F5] border border-[#0D2B55]/15 rounded-2xl sm:rounded-3xl shadow-2xl my-2 sm:my-6 overflow-hidden">
            <div className="sticky top-0 z-10 px-4 sm:px-6 py-4 bg-white border-b border-[#0D2B55]/10 flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-[#0D2B55]">
                {editingBanner ? 'تعديل صورة الإعلان' : 'إضافة صورة إعلان للهيرو'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-[#0D2B55] hover:bg-[#F8F5EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4 text-right text-xs">
              {/* Desktop Image Upload */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10 space-y-2.5">
                <div className="font-bold text-[#0D2B55] flex items-center gap-1.5">
                  <Monitor className="w-4 h-4 text-[#D4AF37]" />
                  <span>صورة الإعلان (تظهر بنفس الشكل على الكمبيوتر والموبايل) *</span>
                </div>

                {desktopImage && (
                  <div className="relative aspect-[16/7] rounded-xl overflow-hidden border border-[#0D2B55]/15 bg-[#F8F5EE]">
                    <img src={desktopImage} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setDesktopImage('')}
                      className="absolute top-2 left-2 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                    >
                      إزالة
                    </button>
                  </div>
                )}

                <label className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-[#0D2B55]/20 hover:border-[#D4AF37] rounded-xl bg-[#FBF9F5] cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-[#0D2B55] mb-1" />
                  <span className="font-semibold text-[#0D2B55]">
                    {isUploading ? 'جاري تجهيز الصورة...' : 'ارفع صورة من جهازك أو موبايلك'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadDesktop}
                    className="hidden"
                  />
                </label>

                <input
                  type="url"
                  value={desktopImage.startsWith('data:') ? '' : desktopImage}
                  onChange={(e) => setDesktopImage(e.target.value)}
                  placeholder="أو ضع رابط الصورة (URL) مباشرة..."
                  className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] text-left focus:border-[#D4AF37] focus:outline-none"
                  dir="ltr"
                />
              </div>

              {/* Mobile Image Upload (Optional) */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10 space-y-2.5">
                <div className="font-bold text-[#0D2B55] flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#D4AF37]" />
                  <span>صورة مخصصة للموبايل (اختياري — بوستر طولي 4:5)</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  لو تركتها فارغة، ستُستخدم نفس الصورة الرئيسية على الموبايل تلقائياً.
                </p>

                {mobileImage && (
                  <div className="relative w-28 h-36 rounded-xl overflow-hidden border border-[#0D2B55]/15 bg-[#F8F5EE] mx-auto">
                    <img src={mobileImage} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setMobileImage('')}
                      className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 border border-dashed border-[#0D2B55]/25 hover:border-[#D4AF37] rounded-xl bg-[#FBF9F5] cursor-pointer font-semibold text-[#0D2B55]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>رفع بوستر موبايل</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadMobile}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    value={mobileImage.startsWith('data:') ? '' : mobileImage}
                    onChange={(e) => setMobileImage(e.target.value)}
                    placeholder="أو رابط صورة الموبايل..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] text-left focus:border-[#D4AF37] focus:outline-none"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Overlay Text Toggle */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10 space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="font-bold text-[#0D2B55]">إظهار نص وزر فوق الصورة (على الكمبيوتر)</div>
                    <div className="text-[11px] text-slate-500">
                      أوقفها لو الصورة المرفوعة إعلان جاهز ومكتوب عليه الكلام بالفعل
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={showOverlay}
                    onChange={(e) => setShowOverlay(e.target.checked)}
                    className="w-4 h-4 accent-[#0D2B55] cursor-pointer"
                  />
                </label>

                {showOverlay && (
                  <div className="space-y-2.5 pt-2.5 border-t border-[#0D2B55]/8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={eyebrow}
                        onChange={(e) => setEyebrow(e.target.value)}
                        placeholder="سطر علوي إنجليزي (مثال: NEW LAUNCH)"
                        className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                      />
                      <select
                        value={theme}
                        onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
                        className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] font-semibold focus:border-[#D4AF37] focus:outline-none"
                      >
                        <option value="light">خلفية فاتحة (نص كحلي)</option>
                        <option value="dark">خلفية داكنة (نص أبيض وذهبي)</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="العنوان الرئيسي فوق الإعلان..."
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="وصف مختصر..."
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={ctaLabel}
                      onChange={(e) => setCtaLabel(e.target.value)}
                      placeholder="نص الزر (مثال: تسوقي الآن)"
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Link Banner to Product or Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10">
                <div>
                  <label className="block font-bold text-[#0D2B55] mb-1">فتح منتج عند الضغط (اختياري)</label>
                  <select
                    value={targetProductId}
                    onChange={(e) => setTargetProductId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                  >
                    <option value="">بدون منتج محدد</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#0D2B55] mb-1">أو الانتقال لتصنيف</label>
                  <select
                    value={targetCategory}
                    onChange={(e) => setTargetCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                  >
                    <option value="">كل المنتجات</option>
                    {STORE_CATEGORIES.filter((c) => c.id !== 'الكل').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label} — {c.labelAr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/3 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0D2B55] font-semibold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 py-3 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] font-bold flex items-center justify-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ الإعلان ونشره فوراً</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
