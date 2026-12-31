'use client';

import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useStore } from '../context/StoreContext';
import {
  X,
  CheckCircle2,
  Tag,
  ShieldCheck,
  Phone,
  Sparkles,
  AlertCircle,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Copy,
  Check,
  Truck,
} from 'lucide-react';
import { Order } from '../types';

export default function CheckoutModal() {
  const {
    cart,
    promoCodes,
    isCheckoutOpen,
    setIsCheckoutOpen,
    setIsCartOpen,
    setCurrentView,
    setActiveTrackingOrderId,
    updateCartQuantity,
    removeFromCart,
    governorates,
    freeShippingThreshold,
    getCartSubtotal,
    refreshPromoCodes,
    validatePromoCode,
    createOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedGovernorate, setSelectedGovernorate] = useState(governorates[0]?.nameAr || 'القاهرة');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  
  // Promo code state
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [promoDiscount, setPromoDiscount] = useState<number>(0);
  const [promoMessage, setPromoMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  // Completed order state
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const subtotal = getCartSubtotal();

  // Keep promo discount synced if cart quantities or promo rules change
  useEffect(() => {
    if (!appliedPromo) return;
    if (cart.length === 0) {
      setAppliedPromo('');
      setPromoDiscount(0);
      setPromoMessage(null);
      return;
    }
    const res = validatePromoCode(appliedPromo, subtotal, cart);
    if (res.valid && res.promoCode) {
      setPromoDiscount(res.discountAmount);
      setPromoMessage({ text: res.message || 'تم تطبيق كود الخصم بنجاح!', isError: false });
    } else {
      setAppliedPromo('');
      setPromoDiscount(0);
      setPromoMessage({ text: res.message || 'كود غير صالح', isError: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, subtotal, promoCodes]);

  if (!isCheckoutOpen) return null;

  const originalSubtotal = cart.reduce(
    (sum, item) =>
      sum +
      (item.product.originalPrice && item.product.originalPrice > item.product.price
        ? item.product.originalPrice
        : item.product.price) *
        item.quantity,
    0
  );
  const storeDiscountTotal = Math.max(0, originalSubtotal - subtotal);
  const govObj = governorates.find((g) => g.nameAr === selectedGovernorate);
  const standardShippingCost = govObj ? govObj.cost : 50;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const shippingCost = isFreeShipping ? 0 : standardShippingCost;
  const total = Math.max(0, subtotal - promoDiscount) + shippingCost;
  const totalPieces = cart.reduce((s, i) => s + i.quantity, 0);

  // Validate Promo Code (auto-refreshes from Supabase if code isn't found locally — fixes stale iOS cache/bfcache!)
  const handleApplyPromo = async () => {
    if (!promoCodeInput.trim() || isApplyingPromo) return;
    setIsApplyingPromo(true);
    try {
      let res = validatePromoCode(promoCodeInput, subtotal, cart);
      if (!res.valid && res.message === 'كود الخصم غير موجود أو غير صحيح') {
        const latestCodes = await refreshPromoCodes();
        res = validatePromoCode(promoCodeInput, subtotal, cart, latestCodes);
      }
      if (res.valid && res.promoCode) {
        setAppliedPromo(res.promoCode.code);
        setPromoDiscount(res.discountAmount);
        setPromoMessage({ text: res.message || 'تم تطبيق كود الخصم بنجاح!', isError: false });
      } else {
        setAppliedPromo('');
        setPromoDiscount(0);
        setPromoMessage({ text: res.message || 'كود غير صالح', isError: true });
      }
    } finally {
      setIsApplyingPromo(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo('');
    setPromoDiscount(0);
    setPromoCodeInput('');
    setPromoMessage(null);
  };

  // Submit Order
  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validate phone number (Egyptian 11 digits: 010, 011, 012, 015)
    const cleanPhone = customerPhone.replace(/\s+/g, '');
    const phoneRegex = /^01[0125][0-9]{8}$/;
    if (!phoneRegex.test(cleanPhone)) {
      setFormError('من فضلك أدخل رقم هاتف مصري صحيح مكون من 11 رقماً (يبدأ بـ 010 أو 011 أو 012 أو 015)');
      return;
    }

    if (!customerName.trim() || customerName.trim().length < 3) {
      setFormError('من فضلك أدخل الاسم بالكامل ثلاثي أو ثنائي على الأقل');
      return;
    }

    if (!address.trim() || address.trim().length < 5) {
      setFormError('من فضلك أدخل العنوان بالتفصيل (اسم الشارع، رقم العمارة، علامة مميزة)');
      return;
    }

    setIsSubmitting(true);

    try {
      const order = createOrder({
        customerName: customerName.trim(),
        customerPhone: cleanPhone,
        governorate: selectedGovernorate,
        address: address.trim(),
        notes: notes.trim(),
        promoCodeUsed: appliedPromo || undefined,
      });

      if (order) {
        setCompletedOrder(order);
        // Trigger celebratory confetti
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#0D2B55', '#D4AF37', '#A7C4A0', '#E6F0FF'],
        });
      }
    } catch (err) {
      setFormError('حدث خطأ أثناء حفظ الطلب. برجاء المحاولة مجدداً.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setCompletedOrder(null);
    setCopiedCode(false);
    setCustomerName('');
    setCustomerPhone('');
    setAddress('');
    setNotes('');
    setAppliedPromo('');
    setPromoDiscount(0);
    setPromoMessage(null);
    setFormError(null);
  };

  const handleTrackCompletedOrder = () => {
    const orderId = completedOrder?.id || null;
    handleClose();
    if (orderId) setActiveTrackingOrderId(orderId);
    setCurrentView('tracking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyOrderCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (e) {}
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0D2B55]/50 backdrop-blur-md flex items-start sm:items-center justify-center p-2 sm:p-4"
    >
      <div className="relative w-full max-w-2xl bg-[#F8F5EE] border border-[#0D2B55]/15 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-2 sm:my-8 text-[#0D2B55]">
        
        {/* Header */}
        <div className="sticky top-0 z-10 p-4 sm:p-5 border-b border-[#0D2B55]/10 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0D2B55] shrink-0" />
            <h3 className="text-base sm:text-lg font-black text-[#0D2B55]">
              {completedOrder ? 'تم تأكيد طلبك بنجاح!' : 'تأكيد بيانات الشحن والتوصيل'}
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-[#0D2B55] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {completedOrder ? (
          /* Success Screen */
          <div className="p-6 md:p-8 text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-[#E6F0FF] p-1 flex items-center justify-center border border-[#0D2B55]/20 shadow-sm">
              <CheckCircle2 className="w-12 h-12 text-[#0D2B55]" />
            </div>

            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E6F0FF] border border-[#0D2B55]/15 text-[#0D2B55] text-xs sm:text-sm font-bold">
                <span>رقم الأوردر:</span>
                <span dir="ltr" className="tabular-nums font-bold">
                  #{completedOrder.orderNumber}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyOrderCode(completedOrder.orderNumber)}
                  className="mr-1 p-1 rounded-full hover:bg-white text-[#0D2B55]/70 hover:text-[#0D2B55] transition-colors cursor-pointer"
                  title="نسخ رقم الأوردر"
                  aria-label="نسخ رقم الأوردر"
                >
                  {copiedCode ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              {copiedCode && (
                <p className="text-[11px] font-semibold text-emerald-700 mt-1">
                  تم نسخ رقم الأوردر
                </p>
              )}
              <h4 className="text-xl sm:text-2xl font-bold text-[#0D2B55] mt-3">
                شكراً لاختيارك Blue Lotus Skincare يا {completedOrder.customerName}!
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-md mx-auto">
                تم تسجيل طلبك بنجاح. سيتواصل معك أحد مسؤولي التأكيد خلال دقائق لتأكيد الموعد وتجهيز شحنتك.
              </p>
            </div>

            {/* Order Summary Box */}
            <div className="rounded-2xl bg-white border border-[#0D2B55]/15 p-4 text-right space-y-3 text-xs shadow-sm">
              {/* Ordered Items List */}
              <div className="space-y-2 pb-2 border-b border-slate-100">
                <div className="font-black text-[#0D2B55] flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
                  <span>المنتجات التي تم طلبها ({completedOrder.items.reduce((s, i) => s + i.quantity, 0)} قطع):</span>
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {completedOrder.items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#F8F5EE] border border-[#0D2B55]/10"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#0D2B55] truncate">{item.productName}</div>
                          <div className="text-[11px] text-slate-500">
                            الكمية: <span className="font-bold text-[#0D2B55]">×{item.quantity}</span> ({item.price} ج.م للقطعة)
                          </div>
                        </div>
                      </div>
                      <span className="font-black text-[#0D2B55] shrink-0">
                        {item.price * item.quantity} ج.م
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>المحافظة والعنوان:</span>
                <span className="font-bold text-[#0D2B55]">{completedOrder.governorate} - {completedOrder.address}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>رقم الهاتف للتواصل:</span>
                <span className="font-bold text-[#0D2B55] font-mono">{completedOrder.customerPhone}</span>
              </div>
              {completedOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>خصم البرومو كود ({completedOrder.promoCodeUsed}):</span>
                  <span>- {completedOrder.discount} ج.م</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>مصاريف الشحن:</span>
                <span className="font-bold text-emerald-700">
                  {completedOrder.shippingCost === 0 ? 'مجاني 🎁' : `${completedOrder.shippingCost} ج.م`}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-[#0D2B55] pt-2 border-t border-slate-100">
                <span>المبلغ المطلوب عند الاستلام:</span>
                <span className="text-xl">{completedOrder.total} ج.م</span>
              </div>
            </div>

            {/* Order Confirmation Notice & Actions */}
            <div className="space-y-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs text-center font-semibold leading-relaxed">
                طلبك محفوظ تلقائياً في صفحة «تتبع طلبك» على هذا الجهاز — تقدر تضغط عليه وتشوف حالته في أي وقت بدون الحاجة لإدخال الكود.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleTrackCompletedOrder}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] border border-[#0D2B55] hover:border-[#D4AF37]/70 text-sm font-semibold transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
                >
                  <Truck className="w-4 h-4 shrink-0" />
                  <span>تتبع حالة طلبي الآن</span>
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-[#EEF3FA] text-[#0D2B55] border border-[#0D2B55]/15 text-sm font-semibold transition-all cursor-pointer"
                >
                  العودة للتسوق
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <form onSubmit={handleSubmitOrder} className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-5">
            {formError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Customer Name */}
              <div>
                <label className="block text-xs font-bold text-[#0D2B55] mb-1.5 text-right">
                  الاسم بالكامل *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: ياسمين أحمد"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#0D2B55]/20 text-[#0D2B55] placeholder-slate-400 text-sm focus:border-[#D4AF37] focus:outline-none shadow-sm"
                />
              </div>

              {/* Customer Phone */}
              <div>
                <label className="block text-xs font-bold text-[#0D2B55] mb-1.5 text-right">
                  رقم الموبايل (مصر) *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="010xxxxxxxx أو 011 / 012 / 015"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#0D2B55]/20 text-[#0D2B55] placeholder-slate-400 text-sm focus:border-[#D4AF37] focus:outline-none text-right font-mono shadow-sm"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Governorate Selection */}
              <div>
                <label className="block text-xs font-bold text-[#0D2B55] mb-1.5 text-right">
                  المحافظة *
                </label>
                <select
                  value={selectedGovernorate}
                  onChange={(e) => setSelectedGovernorate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#0D2B55]/20 text-[#0D2B55] text-sm focus:border-[#D4AF37] focus:outline-none shadow-sm font-medium"
                >
                  {governorates.map((gov) => (
                    <option key={gov.id} value={gov.nameAr}>
                      {gov.nameAr} ({gov.cost} ج.م شحن)
                    </option>
                  ))}
                </select>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-bold text-[#0D2B55] mb-1.5 text-right">
                  العنوان بالتفصيل *
                </label>
                <input
                  type="text"
                  required
                  placeholder="المنطقة - اسم الشارع - رقم العمارة والشقة"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#0D2B55]/20 text-[#0D2B55] placeholder-slate-400 text-sm focus:border-[#D4AF37] focus:outline-none shadow-sm"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold text-[#0D2B55] mb-1.5 text-right">
                ملاحظات للتوصيل (اختياري)
              </label>
              <input
                type="text"
                placeholder="مثال: الاتصال قبل الوصول بنصف ساعة أو مواعيد مفضلة"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#0D2B55]/20 text-[#0D2B55] placeholder-slate-400 text-sm focus:border-[#D4AF37] focus:outline-none shadow-sm"
              />
            </div>

            {/* Selected Products in Cart Summary */}
            <div className="rounded-2xl bg-white border border-[#0D2B55]/15 p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#0D2B55]" />
                  <span className="text-xs sm:text-sm font-black text-[#0D2B55]">
                    المنتجات المختارة في طلبك ({totalPieces} قطع)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCheckoutOpen(false);
                    setIsCartOpen(true);
                  }}
                  className="text-[11px] font-bold text-[#0D2B55] hover:text-[#D4AF37] underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  تعديل السلة
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-3">سلة مشترياتك فارغة حالياً</p>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {cart.map((item) => {
                    const hasDirectDiscount = Boolean(
                      item.product.originalPrice && item.product.originalPrice > item.product.price
                    );
                    const unitSavings =
                      hasDirectDiscount && item.product.originalPrice
                        ? item.product.originalPrice - item.product.price
                        : 0;

                    return (
                      <div
                        key={item.product.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#F8F5EE] border border-[#0D2B55]/10"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0 bg-white"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-[#0D2B55] line-clamp-1">
                              {item.product.name}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap mt-0.5 text-[11px]">
                              <span className="font-black text-[#0D2B55]">
                                {item.product.price} ج.م
                              </span>
                              {hasDirectDiscount && item.product.originalPrice && (
                                <>
                                  <span className="text-slate-400 line-through">
                                    {item.product.originalPrice} ج.م
                                  </span>
                                  <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                                    وفر {unitSavings * item.quantity} ج.م
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Quantity Controls + Line Total */}
                        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[#0D2B55]/10">
                          <div className="flex items-center gap-2 bg-white px-2.5 py-1 rounded-lg border border-[#0D2B55]/15">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                              className="text-[#0D2B55] hover:text-black cursor-pointer p-0.5"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold text-[#0D2B55] min-w-[16px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                              disabled={item.quantity >= item.product.stock}
                              className={`text-[#0D2B55] hover:text-black cursor-pointer p-0.5 ${
                                item.quantity >= item.product.stock ? 'opacity-30 cursor-not-allowed' : ''
                              }`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="text-xs font-black text-[#0D2B55] min-w-[54px] text-left">
                              {item.product.price * item.quantity} ج.م
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id)}
                              className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                              title="حذف المنتج"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Promo Code Box */}
            <div className="p-3.5 rounded-xl bg-white border border-[#0D2B55]/15 space-y-2 shadow-sm">
              <label className="block text-xs font-bold text-[#0D2B55] text-right flex items-center justify-between">
                <span>هل لديك كود خصم؟</span>
                <Tag className="w-3.5 h-3.5 text-[#D4AF37]" />
              </label>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="أدخل الكود هنا..."
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                  disabled={!!appliedPromo || isApplyingPromo}
                  className="flex-1 px-3 py-2 rounded-lg bg-[#F8F5EE] border border-[#0D2B55]/20 text-[#0D2B55] placeholder-slate-400 text-xs uppercase font-mono tracking-wider focus:border-[#D4AF37] focus:outline-none text-right"
                />
                {appliedPromo ? (
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    className="px-3 py-2 rounded-lg bg-red-100 text-red-700 border border-red-300 text-xs font-bold hover:bg-red-200 cursor-pointer"
                  >
                    إلغاء
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={isApplyingPromo}
                    className="px-4 py-2 rounded-lg bg-[#E6F0FF] hover:bg-[#D4AF37]/20 text-[#0D2B55] border border-[#0D2B55]/20 text-xs font-bold transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {isApplyingPromo ? 'جاري التحقق...' : 'تطبيق'}
                  </button>
                )}
              </div>

              {promoMessage && (
                <p className={`text-xs ${promoMessage.isError ? 'text-red-600' : 'text-emerald-700'} font-semibold`}>
                  {promoMessage.text}
                </p>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div className="rounded-xl bg-white p-4 border border-[#0D2B55]/15 space-y-2 text-xs shadow-sm">
              {storeDiscountTotal > 0 && (
                <>
                  <div className="flex justify-between text-slate-400">
                    <span>السعر الأصلي قبل خصم المتجر:</span>
                    <span className="line-through font-bold">{originalSubtotal} ج.م</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>خصم المتجر المباشر على المنتجات:</span>
                    <span>- {storeDiscountTotal} ج.م</span>
                  </div>
                </>
              )}

              <div className="flex justify-between text-slate-600">
                <span>المجموع الفرعي ({totalPieces} قطع):</span>
                <span className="font-bold text-[#0D2B55]">{subtotal} ج.م</span>
              </div>

              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>خصم البرومو كود ({appliedPromo}):</span>
                  <span>- {promoDiscount} ج.م</span>
                </div>
              )}

              {storeDiscountTotal > 0 && promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg font-black">
                  <span>🎉 إجمالي التوفير (خصم المتجر + البرومو كود):</span>
                  <span>{storeDiscountTotal + promoDiscount} ج.م</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span className="flex items-center gap-1">
                  <span>مصاريف الشحن لـ ({selectedGovernorate}):</span>
                  {isFreeShipping && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                      عرض شحن مجاني
                    </span>
                  )}
                </span>
                <span className={shippingCost === 0 ? 'text-emerald-700 font-bold' : 'font-bold text-[#0D2B55]'}>
                  {shippingCost === 0 ? '0 ج.م' : `${shippingCost} ج.م`}
                </span>
              </div>

              <div className="flex justify-between text-base font-black text-[#0D2B55] pt-2 border-t border-slate-100">
                <span>الإجمالي النهائي للدفع عند الاستلام:</span>
                <span className="text-xl font-black">{total} ج.م</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || cart.length === 0}
              className="w-full py-4 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] font-black text-base shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all border border-[#0D2B55]"
            >
              <span>{isSubmitting ? 'جاري تسجيل الطلب...' : 'تأكيد طلب الأوردر الآن (الدفع عند الاستلام)'}</span>
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
