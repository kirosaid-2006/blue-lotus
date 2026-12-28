'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { Order, OrderStatus } from '../types';
import {
  Search,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  AlertCircle,
  ShoppingBag,
  MapPin,
  Copy,
  Check,
  BookmarkCheck,
  BookmarkPlus,
  ChevronLeft,
} from 'lucide-react';

const STATUS_META: Record<
  OrderStatus,
  { label: string; badgeCls: string; dotCls: string; isActive: boolean }
> = {
  pending: {
    label: 'تم استلام الطلب',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200',
    dotCls: 'bg-amber-500 animate-pulse',
    isActive: true,
  },
  confirmed: {
    label: 'تم التأكيد هاتفياً',
    badgeCls: 'bg-sky-50 text-sky-800 border-sky-200',
    dotCls: 'bg-sky-500 animate-pulse',
    isActive: true,
  },
  preparing: {
    label: 'قيد التجهيز والتغليف',
    badgeCls: 'bg-[#E6F0FF] text-[#0D2B55] border-[#0D2B55]/20',
    dotCls: 'bg-[#0D2B55] animate-pulse',
    isActive: true,
  },
  shipping: {
    label: 'في الطريق مع المندوب',
    badgeCls: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dotCls: 'bg-indigo-500 animate-pulse',
    isActive: true,
  },
  delivered: {
    label: 'تم التسليم بنجاح',
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotCls: 'bg-emerald-500',
    isActive: false,
  },
  cancelled: {
    label: 'تم الإلغاء',
    badgeCls: 'bg-red-50 text-red-700 border-red-200',
    dotCls: 'bg-red-500',
    isActive: false,
  },
  returned: {
    label: 'مرتجع',
    badgeCls: 'bg-slate-100 text-slate-600 border-slate-200',
    dotCls: 'bg-slate-400',
    isActive: false,
  },
};

const TRACKING_STEPS: { key: OrderStatus; label: string; icon: typeof Clock }[] = [
  { key: 'pending', label: 'تم الاستلام', icon: Clock },
  { key: 'confirmed', label: 'تم التأكيد', icon: CheckCircle2 },
  { key: 'preparing', label: 'التجهيز والتغليف', icon: Package },
  { key: 'shipping', label: 'مع المندوب', icon: Truck },
  { key: 'delivered', label: 'تم التسليم', icon: CheckCircle2 },
];

const getStepIndex = (status: OrderStatus) => {
  switch (status) {
    case 'pending':
      return 0;
    case 'confirmed':
      return 1;
    case 'preparing':
      return 2;
    case 'shipping':
      return 3;
    case 'delivered':
      return 4;
    default:
      return 0;
  }
};

const normalizePhone = (raw: string) => {
  let digits = (raw || '').replace(/\D/g, '');
  if (digits.startsWith('0020')) digits = '0' + digits.slice(4);
  else if (digits.startsWith('20') && digits.length >= 12) digits = '0' + digits.slice(2);
  return digits;
};

export default function OrderTrackingModal() {
  const {
    orders,
    myOrders,
    rememberMyOrder,
    activeTrackingOrderId,
    setActiveTrackingOrderId,
    setCurrentView,
  } = useStore();

  const [searchInput, setSearchInput] = useState('');
  const [searchResults, setSearchResults] = useState<Order[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showLookupForm, setShowLookupForm] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

  const myOrderIdSet = useMemo(() => new Set(myOrders.map((o) => o.id)), [myOrders]);

  // Auto-select the active order (or newest device order) so customers see their status immediately
  useEffect(() => {
    if (activeTrackingOrderId) {
      const stillExists = orders.some(
        (o) => o.id === activeTrackingOrderId || o.orderNumber === activeTrackingOrderId
      );
      if (stillExists) return;
    }
    if (myOrders.length > 0) {
      setActiveTrackingOrderId(myOrders[0].id);
    }
  }, [myOrders, orders, activeTrackingOrderId, setActiveTrackingOrderId]);

  const selectedOrder = useMemo(() => {
    if (activeTrackingOrderId) {
      const found = orders.find(
        (o) => o.id === activeTrackingOrderId || o.orderNumber === activeTrackingOrderId
      );
      if (found) return found;
    }
    if (searchResults && searchResults.length > 0) return searchResults[0];
    return myOrders.length > 0 ? myOrders[0] : null;
  }, [activeTrackingOrderId, orders, myOrders, searchResults]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = searchInput.trim();
    if (!raw) return;

    setSearchError(null);
    const cleanedCode = raw.toUpperCase().replace(/^#/, '').replace(/\s+/g, '');
    const normalizedQueryPhone = normalizePhone(raw);

    // Match by exact order code first (e.g. BL-1021)
    const codeMatches = orders.filter(
      (o) => o.orderNumber.toUpperCase().replace(/\s+/g, '') === cleanedCode
    );

    if (codeMatches.length > 0) {
      setSearchResults(codeMatches);
      setActiveTrackingOrderId(codeMatches[0].id);
      return;
    }

    // Match by full phone number (require >= 10 digits to protect customer privacy)
    if (normalizedQueryPhone.length >= 10) {
      const phoneMatches = orders.filter(
        (o) => normalizePhone(o.customerPhone) === normalizedQueryPhone
      );
      setSearchResults(phoneMatches);
      if (phoneMatches.length > 0) {
        setActiveTrackingOrderId(phoneMatches[0].id);
      } else {
        setSearchError('ملقيناش طلبات مسجلة برقم الموبايل ده. اتأكد من الرقم وحاول تاني.');
      }
      return;
    }

    setSearchResults([]);
    setSearchError('من فضلك أدخل رقم الموبايل كاملاً (11 رقم) أو رقم الأوردر مثل BL-1021.');
  };

  const handleCopyCode = async (order: Order) => {
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      setCopiedOrderId(order.id);
      setTimeout(() => setCopiedOrderId(null), 1800);
    } catch (e) {}
  };

  const renderOrderCard = (order: Order) => {
    const meta = STATUS_META[order.status];
    const isSelected = selectedOrder?.id === order.id;
    const totalPieces = order.items.reduce((sum, it) => sum + it.quantity, 0);
    const firstItemName = order.items[0]?.productName || 'طلب منتجات';

    return (
      <button
        key={order.id}
        type="button"
        onClick={() => setActiveTrackingOrderId(order.id)}
        className={`w-full text-right p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
          isSelected
            ? 'bg-[#EEF3FA]/80 border-[#0D2B55] shadow-sm ring-1 ring-[#D4AF37]/40'
            : 'bg-white border-[#0D2B55]/10 hover:border-[#D4AF37]/70 hover:bg-[#FBF9F5]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Stacked product thumbnails */}
          <div className="flex -space-x-2 space-x-reverse shrink-0">
            {order.items.slice(0, 3).map((item, idx) => (
              <div
                key={`${order.id}-${item.productId}-${idx}`}
                className="w-11 h-11 rounded-xl overflow-hidden bg-[#F8F5EE] border-2 border-white shadow-sm shrink-0"
              >
                <img
                  src={item.image}
                  alt={item.productName}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span dir="ltr" className="text-xs sm:text-sm font-bold text-[#0D2B55] tabular-nums">
                #{order.orderNumber}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full border ${meta.badgeCls}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${meta.dotCls}`} />
                {meta.label}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-600 truncate">
              {firstItemName}
              {order.items.length > 1 ? ` + ${order.items.length - 1} منتجات أخرى` : ''} ({totalPieces} قطع)
            </p>
            <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-slate-400">
              <span>{order.createdAt}</span>
              <span>•</span>
              <span className="font-semibold text-[#0D2B55] tabular-nums">{order.total} ج.م</span>
            </div>
          </div>
        </div>

        <ChevronLeft
          className={`w-4 h-4 shrink-0 transition-transform ${
            isSelected ? 'text-[#0D2B55] -translate-x-0.5' : 'text-slate-300'
          }`}
        />
      </button>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-6 sm:py-10 text-right">
      <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white border border-[#0D2B55]/10 shadow-[0_12px_40px_rgba(13,43,85,0.06)] space-y-6 text-[#0D2B55]">
        {/* Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-2 justify-center">
            <span className="h-[1px] w-5 bg-[#D4AF37]" />
            <span
              dir="ltr"
              className="font-serif text-[13px] sm:text-sm tracking-[0.2em] text-[#0D2B55]/70 uppercase"
            >
              Order Tracking
            </span>
            <span className="h-[1px] w-5 bg-[#D4AF37]" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0D2B55]">طلباتك وتتبع الشحنة</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {myOrders.length > 0
              ? 'اضغط على أي طلب من طلباتك بالأسفل لمتابعة حالته لحظة بلحظة بدون الحاجة للكود.'
              : 'أي طلب هتطلبه من هذا الجهاز هيظهر هنا تلقائياً — أو ابحث برقم موبايلك أو الكود.'}
          </p>
        </div>

        {/* Section 1: Automatic Device Orders List (Zero-Code Needed!) */}
        {myOrders.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#0D2B55] flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
                <span>طلباتك على هذا الجهاز ({myOrders.length})</span>
              </span>
              <span className="text-[11px] text-slate-400">تحديث تلقائي مباشر</span>
            </div>
            <div className="space-y-2">
              {myOrders.map((order) => renderOrderCard(order))}
            </div>
          </div>
        )}

        {/* Section 2: Active Selected Order Details & Progress */}
        {selectedOrder && (
          <div className="p-4 sm:p-6 rounded-2xl bg-[#FBF9F5] border border-[#0D2B55]/12 space-y-5">
            {/* Order Top Summary */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#0D2B55]/10">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500">رقم الطلب:</span>
                  <span dir="ltr" className="text-base font-bold text-[#0D2B55] tabular-nums">
                    #{selectedOrder.orderNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(selectedOrder)}
                    className="p-1 rounded-lg bg-white border border-[#0D2B55]/10 text-[#0D2B55]/70 hover:text-[#0D2B55] hover:border-[#D4AF37] cursor-pointer transition-colors"
                    title="نسخ رقم الطلب"
                    aria-label="نسخ رقم الطلب"
                  >
                    {copiedOrderId === selectedOrder.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                  <span>{selectedOrder.createdAt}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#D4AF37]" />
                    {selectedOrder.governorate}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${
                    STATUS_META[selectedOrder.status].badgeCls
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${STATUS_META[selectedOrder.status].dotCls}`}
                  />
                  {STATUS_META[selectedOrder.status].label}
                </span>

                {!myOrderIdSet.has(selectedOrder.id) ? (
                  <button
                    type="button"
                    onClick={() => rememberMyOrder(selectedOrder.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-[#0D2B55]/15 text-[#0D2B55] hover:border-[#D4AF37] cursor-pointer transition-colors"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>حفظ في طلباتي</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-700">
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>محفوظ على جهازك</span>
                  </span>
                )}
              </div>
            </div>

            {/* Tracking Progress Steps */}
            {selectedOrder.status === 'cancelled' || selectedOrder.status === 'returned' ? (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center font-semibold">
                {selectedOrder.status === 'cancelled'
                  ? 'تم إلغاء هذا الطلب. لو عندك أي استفسار تواصل معانا عبر واتساب في أسفل الصفحة.'
                  : 'تم إرجاع هذا الطلب. لمزيد من التفاصيل تواصل معانا عبر واتساب في أسفل الصفحة.'}
              </div>
            ) : (
              <div className="py-2">
                {(() => {
                  const currentIdx = getStepIndex(selectedOrder.status);
                  const progressPct = (currentIdx / (TRACKING_STEPS.length - 1)) * 100;
                  return (
                    <div className="relative">
                      {/* Desktop connecting progress rail */}
                      <div className="hidden sm:block absolute top-5 right-10 left-10 h-[2px] bg-[#0D2B55]/10">
                        <div
                          className="h-full bg-[#D4AF37] transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 sm:gap-2 relative">
                        {TRACKING_STEPS.map((st, idx) => {
                          const isDone = idx <= currentIdx;
                          const isCurrent = idx === currentIdx;
                          const Icon = st.icon;

                          return (
                            <div
                              key={st.key}
                              className="flex sm:flex-col items-center gap-3 sm:gap-2 sm:text-center"
                            >
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                                  isDone
                                    ? 'bg-[#0D2B55] text-white shadow-sm'
                                    : 'bg-white text-slate-400 border border-[#0D2B55]/12'
                                } ${isCurrent ? 'ring-4 ring-[#D4AF37]/35' : ''}`}
                              >
                                <Icon className="w-4.5 h-4.5" />
                              </div>
                              <div className="flex items-center sm:flex-col gap-1.5 sm:gap-0.5">
                                <span
                                  className={`text-xs font-semibold ${
                                    isDone ? 'text-[#0D2B55]' : 'text-slate-400'
                                  }`}
                                >
                                  {st.label}
                                </span>
                                {isCurrent && (
                                  <span className="text-[10px] font-semibold text-[#9C7B16] bg-[#FBF3DC] px-2 py-0.5 rounded-full">
                                    الحالة الحالية
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Order Items & Breakdown */}
            <div className="p-4 rounded-xl bg-white border border-[#0D2B55]/10 text-xs space-y-2.5">
              <p className="text-[#0D2B55] font-bold">محتويات الطلب:</p>
              <div className="space-y-2">
                {selectedOrder.items.map((it, i) => (
                  <div
                    key={`${it.productId}-${i}`}
                    className="flex items-center justify-between gap-2 text-[#0D2B55]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={it.image}
                        alt={it.productName}
                        className="w-9 h-9 rounded-lg object-cover border border-[#0D2B55]/10 shrink-0"
                      />
                      <div className="min-w-0">
                        <p dir="auto" className="font-semibold truncate text-right">
                          {it.productName}
                        </p>
                        <p className="text-[10.5px] text-slate-400 tabular-nums">
                          {it.quantity} × {it.price} ج.م
                        </p>
                      </div>
                    </div>
                    <span className="font-bold tabular-nums shrink-0">
                      {it.price * it.quantity} ج.م
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2.5 border-t border-slate-100 space-y-1.5 text-[11.5px]">
                <div className="flex justify-between text-slate-500">
                  <span>العنوان:</span>
                  <span className="text-[#0D2B55] font-medium text-left max-w-[65%]">
                    {selectedOrder.governorate} — {selectedOrder.address}
                  </span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>الخصم{selectedOrder.promoCodeUsed ? ` (${selectedOrder.promoCodeUsed})` : ''}:</span>
                    <span className="tabular-nums">- {selectedOrder.discount} ج.م</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>الشحن:</span>
                  <span className="font-semibold text-[#0D2B55] tabular-nums">
                    {selectedOrder.shippingCost === 0 ? 'مجاني' : `${selectedOrder.shippingCost} ج.م`}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-[#0D2B55] text-sm">
                  <span>المبلغ عند الاستلام:</span>
                  <span className="tabular-nums">{selectedOrder.total} ج.م</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 3: Secondary Search (Other Device / Phone Number Lookup) */}
        <div
          className={
            myOrders.length > 0
              ? 'pt-4 border-t border-[#0D2B55]/8'
              : 'pt-1'
          }
        >
          {myOrders.length > 0 && !showLookupForm ? (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowLookupForm(true)}
                className="text-xs font-semibold text-[#0D2B55]/75 hover:text-[#0D2B55] underline underline-offset-4 decoration-[#D4AF37] cursor-pointer"
              >
                عندك طلب من جهاز تاني؟ ابحث برقم الموبايل أو الكود
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myOrders.length > 0 && (
                <p className="text-center text-xs font-semibold text-[#0D2B55]/80">
                  البحث عن طلب من جهاز آخر (برقم الموبايل أو كود الطلب)
                </p>
              )}

              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                <input
                  type="text"
                  required
                  placeholder="رقم الموبايل (11 رقم) أو الكود..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/18 text-[#0D2B55] placeholder-slate-400 text-sm focus:border-[#D4AF37] focus:outline-none text-right"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] border border-[#0D2B55] hover:border-[#D4AF37]/70 font-semibold text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Search className="w-4 h-4" />
                  <span>بحث</span>
                </button>
              </form>

              {searchError && (
                <div className="max-w-md mx-auto p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{searchError}</span>
                </div>
              )}

              {searchResults && searchResults.length > 1 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#0D2B55]">
                    تم العثور على {searchResults.length} طلبات — اضغط على أي طلب لعرض حالته:
                  </p>
                  {searchResults.map((order) => renderOrderCard(order))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Empty State if no device orders and haven't searched yet */}
        {myOrders.length === 0 && !selectedOrder && !searchError && (
          <div className="text-center py-6 px-4 rounded-2xl bg-[#FBF9F5] border border-dashed border-[#0D2B55]/15 space-y-2">
            <ShoppingBag className="w-7 h-7 mx-auto text-[#D4AF37]" />
            <p className="text-xs font-semibold text-[#0D2B55]">
              مفيش طلبات مسجلة على الجهاز ده لسه
            </p>
            <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
              أول ما تطلب أي منتج من المتجر، هيظهر هنا تلقائياً تقدر تتابع حالته بضغطة واحدة من غير كود.
            </p>
          </div>
        )}

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setCurrentView('store')}
            className="text-xs text-[#0D2B55] hover:text-[#D4AF37] font-semibold underline underline-offset-4 cursor-pointer"
          >
            العودة للمتجر
          </button>
        </div>
      </div>
    </div>
  );
}
