'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useStore } from '../context/StoreContext';
import { Product, PromoCode, Order, OrderStatus, SocialPlatform, PromoTargetType, MarketerProductRule } from '../types';
import {
  TrendingUp,
  Package,
  ShoppingBag,
  Tag,
  Truck,
  Phone,
  MessageSquare,
  CheckCircle,
  Clock,
  Plus,
  Trash2,
  Edit,
  Search,
  DollarSign,
  Users,
  ShieldCheck,
  X,
  Lock,
  LogOut,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  Upload,
  Share2,
  Globe,
  MessageCircle,
  ExternalLink,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  Database,
} from 'lucide-react';

export default function AdminDashboard() {
  const {
    orders,
    products,
    promoCodes,
    governorates,
    freeShippingThreshold,
    updateOrderStatus,
    deleteOrder,
    addProduct,
    updateProduct,
    deleteProduct,
    addPromoCode,
    updatePromoCode,
    deletePromoCode,
    updateGovernorateCost,
    setFreeShippingThreshold,
    generateWhatsAppLink,
    isAdminLoggedIn,
    loginAdmin,
    logoutAdmin,
    changeAdminPassword,
    clearAllOrders,
    setCurrentView,
    storeSettings,
    updateOfficialWhatsApp,
    addSocialLink,
    deleteSocialLink,
    isCloudConnected,
    saveSupabaseConfig,
    disconnectSupabase,
  } = useStore();

  // Supabase Cloud Config Form
  const [supabaseUrlInput, setSupabaseUrlInput] = useState('');
  const [supabaseKeyInput, setSupabaseKeyInput] = useState('');
  const [isTestingSupabase, setIsTestingSupabase] = useState(false);
  const [supabaseTestMsg, setSupabaseTestMsg] = useState<{ success: boolean; text: string } | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUrl = localStorage.getItem('blue_lotus_supabase_url') || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
      const storedKey = localStorage.getItem('blue_lotus_supabase_key') || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
      setSupabaseUrlInput(storedUrl);
      setSupabaseKeyInput(storedKey);
    }
  }, []);

  const handleConnectSupabase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseUrlInput.trim() || !supabaseKeyInput.trim()) {
      setSupabaseTestMsg({ success: false, text: 'من فضلك أدخل كل من رابط المشروع (Project URL) ومفتاح الـ Anon Key' });
      return;
    }
    setIsTestingSupabase(true);
    setSupabaseTestMsg(null);
    try {
      const ok = await saveSupabaseConfig(supabaseUrlInput, supabaseKeyInput);
      if (ok) {
        setSupabaseTestMsg({ success: true, text: '✓ تم الاتصال بقاعدة بيانات Supabase بنجاح! التحديث اللحظي مفعّل الآن بين كل الأجهزة.' });
      } else {
        setSupabaseTestMsg({
          success: false,
          text: 'تعذر الاتصال بـ Supabase. تأكد من صحة الرابط والمفتاح، وأنك قمت بتشغيل كود الـ SQL (supabase_schema.sql) في الـ SQL Editor لإنشاء الجداول.',
        });
      }
    } catch (err) {
      setSupabaseTestMsg({ success: false, text: 'حدث خطأ أثناء فحص الاتصال.' });
    } finally {
      setIsTestingSupabase(false);
    }
  };

  // Login form state
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Change Password Modal
  const [isChangePwdOpen, setIsChangePwdOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [pwdChangedSuccess, setPwdChangedSuccess] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'analytics' | 'products' | 'promos' | 'shipping' | 'settings'>('orders');

  // Orders Filter & Search
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState<string>('');

  // Modals state
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isAddPromoOpen, setIsAddPromoOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<PromoCode | null>(null);

  // New Product Form State
  const [newProdName, setNewProdName] = useState('');
  const [newProdNameEn, setNewProdNameEn] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('عطور ملكية');
  const [newProdPrice, setNewProdPrice] = useState<number>(500);
  const [newProdOriginalPrice, setNewProdOriginalPrice] = useState<string>('');
  const [newProdStock, setNewProdStock] = useState<number>(20);
  const [newProdImage, setNewProdImage] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');

  // New Promo Code Form State
  const [newCodeStr, setNewCodeStr] = useState('');
  const [newCodeMarketer, setNewCodeMarketer] = useState('');
  const [newCodePhone, setNewCodePhone] = useState('');
  const [newCodeType, setNewCodeType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCodeValue, setNewCodeValue] = useState<number>(10);
  const [newCodeTargetType, setNewCodeTargetType] = useState<PromoTargetType>('all');
  const [newCodeTargetProdId, setNewCodeTargetProdId] = useState<string>('');
  const [newCodeMaxUses, setNewCodeMaxUses] = useState<number>(50);
  const [newCodeExpiry, setNewCodeExpiry] = useState<string>('2027-12-31');
  const [newCodeCommType, setNewCodeCommType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCodeCommValue, setNewCodeCommValue] = useState<number>(15);

  // Marketer Product Rules & Quick Fill State
  const [newCodeProductRules, setNewCodeProductRules] = useState<MarketerProductRule[]>([]);
  const [quickCustomerDiscountType, setQuickCustomerDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [quickCustomerDiscountValue, setQuickCustomerDiscountValue] = useState<number>(10);
  const [quickMarketerCommissionType, setQuickMarketerCommissionType] = useState<'percentage' | 'fixed'>('percentage');
  const [quickMarketerCommissionValue, setQuickMarketerCommissionValue] = useState<number>(15);
  const [expandedPromoIds, setExpandedPromoIds] = useState<Record<string, boolean>>({});

  const toggleExpandPromo = (id: string) => {
    setExpandedPromoIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Store Settings State (WhatsApp & Social Links)
  const [tempWhatsApp, setTempWhatsApp] = useState<string>(storeSettings?.officialWhatsApp || '');
  const [whatsAppSavedSuccess, setWhatsAppSavedSuccess] = useState<boolean>(false);
  const [newSocialPlatform, setNewSocialPlatform] = useState<SocialPlatform>('instagram');
  const [newSocialUrl, setNewSocialUrl] = useState<string>('');
  const [socialError, setSocialError] = useState<string | null>(null);

  useEffect(() => {
    if (storeSettings?.officialWhatsApp) {
      setTempWhatsApp(storeSettings.officialWhatsApp);
    }
  }, [storeSettings?.officialWhatsApp]);

  const handleSaveWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempWhatsApp.trim()) return;
    updateOfficialWhatsApp(tempWhatsApp.trim());
    setWhatsAppSavedSuccess(true);
    setTimeout(() => {
      setWhatsAppSavedSuccess(false);
    }, 3500);
  };

  const handleAddSocial = (e: React.FormEvent) => {
    e.preventDefault();
    setSocialError(null);
    let trimmed = newSocialUrl.trim();
    if (!trimmed) {
      setSocialError('يرجى كتابة رابط الحساب أو القناة');
      return;
    }
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      trimmed = 'https://' + trimmed;
    }
    addSocialLink({ platform: newSocialPlatform, url: trimmed });
    setNewSocialUrl('');
  };

  const platformDisplayNames: Record<SocialPlatform, string> = {
    instagram: 'إنستغرام (Instagram)',
    facebook: 'فيسبوك (Facebook)',
    tiktok: 'تيك توك (TikTok)',
    whatsapp: 'واتساب (WhatsApp)',
    telegram: 'تيليجرام (Telegram)',
    youtube: 'يوتيوب (YouTube)',
    snapchat: 'سناب شات (Snapchat)',
    x: 'منصة X (تويتر)',
  };

  // Handle Login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const success = loginAdmin(passwordInput);
    if (!success) {
      setLoginError('كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى');
    } else {
      setPasswordInput('');
    }
  };

  // If NOT logged in, show Password Protected Screen
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[#040810]">
        <div className="w-full max-w-md p-8 rounded-3xl bg-gradient-to-b from-[#0c1a2e] to-[#060e1a] border border-amber-500/40 shadow-2xl space-y-6 text-center">
          
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-[0_0_20px_rgba(212,175,55,0.2)]">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-black text-white">لوحة تحكم الإدارة</h2>
            <p className="text-xs text-slate-400">
              هذه الصفحة مخصصة لمالك المتجر فقط، أدخل كلمة المرور للدخول
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-300 text-xs flex items-center gap-2 text-right">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="أدخل كلمة المرور..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#050b14] border border-amber-500/30 text-white placeholder-slate-500 text-sm text-center font-mono focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-3 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-sm shadow-md hover:brightness-110 transition-all cursor-pointer"
            >
              دخول لوحة الأدمن
            </button>
          </form>

          <div className="pt-2 border-t border-amber-500/15 flex items-center justify-center text-xs text-slate-500">
            <button
              onClick={() => setCurrentView('store')}
              className="text-slate-400 hover:text-amber-300 underline font-bold"
            >
              العودة للمتجر
            </button>
          </div>

        </div>
      </div>
    );
  }

  // Stats Calculations
  const totalSales = orders.reduce((sum, o) => (o.status !== 'cancelled' ? sum + o.total : sum), 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const deliveredOrdersCount = orders.filter((o) => o.status === 'delivered').length;
  const totalCommissionsOwed = orders.reduce((sum, o) => {
    if (o.status !== 'cancelled' && o.marketerCommission) {
      return sum + o.marketerCommission;
    }
    return sum;
  }, 0);

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
    const q = orderSearchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.includes(q) ||
      o.governorate.toLowerCase().includes(q) ||
      (o.promoCodeUsed && o.promoCodeUsed.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  // Handle Add Product Submit
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(newProdPrice);
    const parsedOrig = newProdOriginalPrice.trim() ? Number(newProdOriginalPrice) : 0;
    const validOriginalPrice = parsedOrig > parsedPrice ? parsedOrig : undefined;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: newProdName,
        nameEn: newProdNameEn,
        category: newProdCategory,
        price: parsedPrice,
        originalPrice: validOriginalPrice,
        stock: Number(newProdStock),
        image: newProdImage || editingProduct.image,
        description: newProdDesc,
      });
      setEditingProduct(null);
    } else {
      addProduct({
        name: newProdName,
        nameEn: newProdNameEn,
        category: newProdCategory,
        price: parsedPrice,
        originalPrice: validOriginalPrice,
        stock: Number(newProdStock),
        image: newProdImage || 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80',
        description: newProdDesc,
        rating: 5.0,
        reviewsCount: 1,
        isFeatured: true,
      });
    }
    setIsAddProductOpen(false);
    resetProductForm();
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setNewProdImage(compressedDataUrl);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setNewProdName(prod.name);
    setNewProdNameEn(prod.nameEn);
    setNewProdCategory(prod.category);
    setNewProdPrice(prod.price);
    setNewProdOriginalPrice(
      prod.originalPrice && prod.originalPrice > prod.price ? String(prod.originalPrice) : ''
    );
    setNewProdStock(prod.stock);
    setNewProdImage(prod.image);
    setNewProdDesc(prod.description);
    setIsAddProductOpen(true);
  };

  const resetProductForm = () => {
    setNewProdName('');
    setNewProdNameEn('');
    setNewProdCategory('عطور ملكية');
    setNewProdPrice(500);
    setNewProdOriginalPrice('');
    setNewProdStock(20);
    setNewProdImage('');
    setNewProdDesc('');
    setEditingProduct(null);
  };

  // Handle Add / Edit Promo Code Submit
  const handleSavePromoCode = (e: React.FormEvent) => {
    e.preventDefault();
    const targetProd = products.find((p) => p.id === newCodeTargetProdId);
    const targetData = {
      targetType: newCodeTargetType,
      targetProductId: newCodeTargetType === 'specific_product' ? newCodeTargetProdId : undefined,
      targetProductName: newCodeTargetType === 'specific_product' && targetProd ? targetProd.name : undefined,
    };

    if (editingPromo) {
      updatePromoCode(editingPromo.id, {
        code: newCodeStr,
        marketerName: newCodeMarketer,
        marketerPhone: newCodePhone,
        discountType: newCodeType,
        discountValue: Number(newCodeValue),
        ...targetData,
        productRules: newCodeProductRules,
        maxUses: Number(newCodeMaxUses),
        expiryDate: newCodeExpiry,
        commissionType: newCodeCommType,
        commissionValue: Number(newCodeCommValue),
      });
      setEditingPromo(null);
    } else {
      addPromoCode({
        code: newCodeStr,
        marketerName: newCodeMarketer,
        marketerPhone: newCodePhone,
        discountType: newCodeType,
        discountValue: Number(newCodeValue),
        ...targetData,
        productRules: newCodeProductRules,
        maxUses: Number(newCodeMaxUses),
        expiryDate: newCodeExpiry,
        commissionType: newCodeCommType,
        commissionValue: Number(newCodeCommValue),
        isActive: true,
      });
    }
    setIsAddPromoOpen(false);
    resetPromoForm();
  };

  const openEditPromo = (promo: PromoCode) => {
    setEditingPromo(promo);
    setNewCodeStr(promo.code);
    setNewCodeMarketer(promo.marketerName);
    setNewCodePhone(promo.marketerPhone);
    setNewCodeType(promo.discountType);
    setNewCodeValue(promo.discountValue);
    setNewCodeTargetType(promo.targetType || 'all');
    setNewCodeTargetProdId(promo.targetProductId || (products[0]?.id || ''));
    setNewCodeMaxUses(promo.maxUses);
    setNewCodeExpiry(promo.expiryDate);
    setNewCodeCommType(promo.commissionType);
    setNewCodeCommValue(promo.commissionValue);

    // Merge existing product rules with all current products
    const existingRules = promo.productRules || [];
    const mergedRules: MarketerProductRule[] = products.map((p) => {
      const match = existingRules.find((r) => r.productId === p.id);
      if (match) {
        return {
          ...match,
          productName: p.name,
          productPrice: p.price,
        };
      }
      return {
        productId: p.id,
        productName: p.name,
        productPrice: p.price,
        discountType: promo.discountType || 'percentage',
        discountValue: promo.discountValue || 10,
        commissionType: promo.commissionType || 'percentage',
        commissionValue: promo.commissionValue || 15,
        isEnabled: true,
      };
    });
    setNewCodeProductRules(mergedRules);
    setIsAddPromoOpen(true);
  };

  const resetPromoForm = () => {
    setNewCodeStr('');
    setNewCodeMarketer('');
    setNewCodePhone('');
    setNewCodeType('percentage');
    setNewCodeValue(10);
    setNewCodeTargetType('all');
    setNewCodeTargetProdId(products[0]?.id || '');
    setNewCodeMaxUses(50);
    setNewCodeExpiry('2027-12-31');
    setNewCodeCommType('percentage');
    setNewCodeCommValue(15);
    setEditingPromo(null);

    const initialRules: MarketerProductRule[] = products.map((p) => ({
      productId: p.id,
      productName: p.name,
      productPrice: p.price,
      discountType: 'percentage',
      discountValue: 10,
      commissionType: 'percentage',
      commissionValue: 15,
      isEnabled: true,
    }));
    setNewCodeProductRules(initialRules);
  };

  const handleApplyQuickRulesToAll = () => {
    setNewCodeProductRules((prev) =>
      prev.map((r) => ({
        ...r,
        discountType: quickCustomerDiscountType,
        discountValue: Number(quickCustomerDiscountValue) || 0,
        commissionType: quickMarketerCommissionType,
        commissionValue: Number(quickMarketerCommissionValue) || 0,
        isEnabled: true,
      }))
    );
  };

  const handleUpdateProductRule = (
    productId: string,
    updates: Partial<MarketerProductRule>
  ) => {
    setNewCodeProductRules((prev) =>
      prev.map((r) => (r.productId === productId ? { ...r, ...updates } : r))
    );
  };

  // Status Badge Helper
  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1">
            <Clock className="w-3 h-3" />
            جديد (بانتظار التأكيد)
          </span>
        );
      case 'confirmed':
        return (
          <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40 text-xs font-bold flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            تم التأكيد
          </span>
        );
      case 'preparing':
        return (
          <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1">
            <Package className="w-3 h-3" />
            قيد التجهيز
          </span>
        );
      case 'shipping':
        return (
          <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center gap-1">
            <Truck className="w-3 h-3" />
            في الطريق مع المندوب
          </span>
        );
      case 'delivered':
        return (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            تم التسليم بنجاح
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-bold">
            ملغي
          </span>
        );
      case 'returned':
        return (
          <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold">
            مرتجع
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#040810] text-slate-100 pb-20">
      
      {/* Top Banner */}
      <div className="bg-[#091526] border-b border-amber-500/20 py-4 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
              لوحة تحكم المتجر (الأدمن)
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              متابعة الطلبات، تأكيد الواتساب، إدارة المنتجات والمسوقين
            </p>
          </div>

          {/* Quick Metrics Bar & Controls */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs">
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center gap-2">
              <span className="font-bold">أوردرات جديدة:</span>
              <span className="font-mono font-black text-amber-400 px-1.5 py-0.5 rounded-full bg-amber-500/20">
                {pendingOrdersCount}
              </span>
            </div>

            <button
              onClick={() => setIsChangePwdOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 flex items-center gap-1 font-bold"
              title="تغيير كلمة المرور"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>الباسورد</span>
            </button>

            <button
              onClick={logoutAdmin}
              className="px-3 py-1.5 rounded-xl bg-red-950/80 text-red-300 hover:bg-red-900 border border-red-500/40 flex items-center gap-1 font-bold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-amber-500/20">
          
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'bg-[#0a182b] text-slate-300 hover:text-white border border-amber-500/20'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>الطلبات ({orders.length})</span>
            {pendingOrdersCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[10px] font-black animate-pulse">
                {pendingOrdersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'bg-[#0a182b] text-slate-300 hover:text-white border border-amber-500/20'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>الإحصائيات والأرباح</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'products'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'bg-[#0a182b] text-slate-300 hover:text-white border border-amber-500/20'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>المنتجات والمخزون ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('promos')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'promos'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'bg-[#0a182b] text-slate-300 hover:text-white border border-amber-500/20'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>البرومو كود والمسوقين ({promoCodes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('shipping')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'shipping'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'bg-[#0a182b] text-slate-300 hover:text-white border border-amber-500/20'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>أسعار الشحن للمحافظات</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                : 'bg-[#0a182b] text-slate-300 hover:text-white border border-amber-500/20'
            }`}
          >
            <Share2 className="w-4 h-4" />
            <span>التواصل والسوشيال ميديا</span>
          </button>

        </div>
      </div>

      {/* Main Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
        
        {/* TAB 1: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            
            {/* Filter & Search Bar */}
            <div className="p-4 rounded-2xl bg-[#091526]/80 border border-amber-500/20 flex flex-col md:flex-row items-center justify-between gap-4">
              
              {/* Search */}
              <div className="relative w-full md:w-80">
                <input
                  type="text"
                  placeholder="بحث برقم الطلب، اسم العميل، الهاتف، المحافظة..."
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-[#050b14] border border-amber-500/30 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                />
                <Search className="w-4 h-4 text-amber-400/60 absolute right-3 top-3" />
              </div>

              {/* Status Filter Buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'pending', label: 'قيد الانتظار' },
                  { id: 'confirmed', label: 'تم التأكيد' },
                  { id: 'preparing', label: 'قيد التجهيز' },
                  { id: 'shipping', label: 'في الطريق' },
                  { id: 'delivered', label: 'تم التسليم' },
                  { id: 'cancelled', label: 'ملغي' },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setOrderStatusFilter(st.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      orderStatusFilter === st.id
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/80'
                        : 'bg-slate-800/40 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="text-center py-16 bg-[#091526]/40 rounded-2xl border border-amber-500/10 space-y-2">
                <ShoppingBag className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-slate-300 text-sm font-bold">لا توجد طلبات مسجلة حالياً</p>
                <p className="text-xs text-slate-500">
                  بمجرد أن يقوم العميل بطلب منتج من المتجر، سيظهر هنا فوراً مع بياناته ورقم هاتفه وزر الواتساب.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className={`p-5 rounded-2xl bg-gradient-to-b from-[#0a182b] to-[#060e1a] border transition-all ${
                      order.status === 'pending'
                        ? 'border-amber-500/60 shadow-[0_0_20px_rgba(212,175,55,0.15)]'
                        : 'border-amber-500/20'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-amber-500/15">
                      
                      {/* Left Header info */}
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-base font-black text-amber-300 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/30">
                          #{order.orderNumber}
                        </span>
                        {getStatusBadge(order.status)}
                        <span className="text-xs text-slate-400">
                          {order.createdAt}
                        </span>
                      </div>

                      {/* Right Quick Actions: Call + WhatsApp */}
                      <div className="flex items-center gap-2 w-full lg:w-auto">
                        
                        {/* Direct Call Button */}
                        <a
                          href={`tel:${order.customerPhone}`}
                          className="flex-1 lg:flex-none px-3.5 py-2 rounded-xl bg-blue-950/80 text-blue-300 border border-blue-500/40 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-blue-900 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>اتصال ({order.customerPhone})</span>
                        </a>

                        {/* Instant Pre-formatted WhatsApp Button */}
                        <a
                          href={generateWhatsAppLink(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 lg:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 text-white text-xs font-black shadow-md flex items-center justify-center gap-1.5 hover:brightness-110 transition-all cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5 fill-white" />
                          <span>تأكيد واتساب 💬</span>
                        </a>

                        {/* Delete Order */}
                        <button
                          onClick={() => {
                            if (confirm('هل أنت متأكد من حذف هذا الأوردر؟')) {
                              deleteOrder(order.id);
                            }
                          }}
                          className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                          title="حذف الأوردر"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>

                    {/* Order Body Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-xs">
                      
                      {/* Customer Details */}
                      <div className="space-y-1.5 text-right">
                        <p className="text-slate-400 font-bold">بيانات العميل:</p>
                        <p className="text-white text-sm font-black">{order.customerName}</p>
                        <p className="text-amber-300 font-bold">المحافظة: {order.governorate}</p>
                        <p className="text-slate-300">العنوان: {order.address}</p>
                        {order.notes && (
                          <p className="text-amber-200/70 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                            ملاحظة: {order.notes}
                          </p>
                        )}
                      </div>

                      {/* Items Ordered */}
                      <div className="space-y-2 text-right">
                        <p className="text-slate-400 font-bold">المنتجات المطلوبة ({order.items.length}):</p>
                        <div className="space-y-1.5">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-[#07111e] border border-amber-500/15">
                              <span className="text-white font-semibold line-clamp-1">{item.productName}</span>
                              <span className="text-amber-300 font-mono font-bold shrink-0">
                                × {item.quantity} ({item.price * item.quantity} ج.م)
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Accounting, Promo & Status Controller */}
                      <div className="space-y-2 text-right bg-[#07111e] p-3.5 rounded-xl border border-amber-500/20">
                        <div className="flex justify-between">
                          <span className="text-slate-400">الشحن:</span>
                          <span className="text-white font-bold">
                            {order.shippingCost === 0 ? 'مجاني' : `${order.shippingCost} ج.م`}
                          </span>
                        </div>

                        {order.promoCodeUsed && (
                          <div className="flex justify-between text-emerald-400 font-bold">
                            <span>كود ({order.promoCodeUsed}):</span>
                            <span>- {order.discount} ج.م</span>
                          </div>
                        )}

                        {order.marketerName && (
                          <div className="flex justify-between text-amber-300 text-[11px] bg-amber-500/10 p-1.5 rounded">
                            <span>عمولة المسوق ({order.marketerName}):</span>
                            <span className="font-bold">{order.marketerCommission || 0} ج.م</span>
                          </div>
                        )}

                        <div className="flex justify-between text-sm font-black text-amber-400 pt-1 border-t border-amber-500/20">
                          <span>المطلوب تحصيله:</span>
                          <span className="text-base">{order.total} ج.م</span>
                        </div>

                        {/* Status Change Dropdown */}
                        <div className="pt-2">
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            تحديث حالة الأوردر:
                          </label>
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                            className="w-full px-3 py-2 rounded-lg bg-[#050b14] border border-amber-500/30 text-white text-xs font-bold focus:border-amber-400 focus:outline-none"
                          >
                            <option value="pending">جديد (قيد الانتظار)</option>
                            <option value="confirmed">تم التأكيد هاتفياً</option>
                            <option value="preparing">قيد التجهيز والتغليف</option>
                            <option value="shipping">في الطريق مع المندوب</option>
                            <option value="delivered">تم التسليم بنجاح</option>
                            <option value="cancelled">ملغي</option>
                            <option value="returned">مرتجع</option>
                          </select>
                        </div>
                      </div>

                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            
            {/* 4 Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1e36] to-[#07111e] border border-amber-500/30">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                  <span>إجمالي المبيعات</span>
                  <DollarSign className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-amber-300 mt-2">
                  {totalSales} <span className="text-sm font-normal text-amber-200/80">ج.م</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1">من الطلبات المؤكدة والناجحة</p>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1e36] to-[#07111e] border border-amber-500/30">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                  <span>إجمالي الطلبات</span>
                  <ShoppingBag className="w-4 h-4 text-blue-400" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-white mt-2">
                  {orders.length}
                </p>
                <p className="text-[11px] text-emerald-400 mt-1">{deliveredOrdersCount} طلب تم تسليمه بنجاح</p>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1e36] to-[#07111e] border border-amber-500/30">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                  <span>أوردرات تنتظر الاتصال</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-amber-400 mt-2">
                  {pendingOrdersCount}
                </p>
                <p className="text-[11px] text-amber-200/80 mt-1">تتطلب اتصال أو رسالة واتساب</p>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1e36] to-[#07111e] border border-amber-500/30">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                  <span>عمولات المسوقين المستحقة</span>
                  <Users className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-emerald-300 mt-2">
                  {totalCommissionsOwed} <span className="text-sm font-normal text-emerald-200/80">ج.م</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1">أرباح أصحاب الأكواد</p>
              </div>

            </div>

            {/* Marketers Performance Table */}
            <div className="p-6 rounded-2xl bg-[#091526]/80 border border-amber-500/25 space-y-4">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" />
                <span>أداء المسوقين والعمولات المكتسبة (Affiliate Marketers)</span>
              </h3>

              {promoCodes.length === 0 ? (
                <p className="text-slate-400 text-xs text-center py-6">
                  لم تقم بإنشاء أي برومو كود لمسوقين بعد. يمكنك إضافة كود جديد من تبويب "البرومو كود والمسوقين".
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="border-b border-amber-500/20 text-slate-400">
                        <th className="py-2.5 px-3">اسم المسوق</th>
                        <th className="py-2.5 px-3">الكود</th>
                        <th className="py-2.5 px-3">مرات الاستخدام</th>
                        <th className="py-2.5 px-3">الحد الأقصى</th>
                        <th className="py-2.5 px-3">نسبة أو قيمة الخصم</th>
                        <th className="py-2.5 px-3">العمولة لكل أوردر</th>
                        <th className="py-2.5 px-3">إجمالي أرباحه</th>
                        <th className="py-2.5 px-3">تواصل</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-500/10">
                      {promoCodes.map((code) => {
                        const totalEarnings =
                          code.commissionType === 'fixed'
                            ? code.currentUses * code.commissionValue
                            : 'متغير حسب السعر';

                        return (
                          <tr key={code.id} className="hover:bg-white/5">
                            <td className="py-3 px-3 font-bold text-white">{code.marketerName}</td>
                            <td className="py-3 px-3 font-mono text-amber-300 font-bold">{code.code}</td>
                            <td className="py-3 px-3 font-mono font-bold">{code.currentUses}</td>
                            <td className="py-3 px-3 text-slate-400">{code.maxUses}</td>
                            <td className="py-3 px-3 text-emerald-400 font-bold">
                              {code.discountValue} {code.discountType === 'percentage' ? '%' : 'ج.م'}
                            </td>
                            <td className="py-3 px-3 text-amber-300 font-bold">
                              {code.commissionValue} {code.commissionType === 'percentage' ? '%' : 'ج.م'}
                            </td>
                            <td className="py-3 px-3 text-emerald-300 font-black font-mono">
                              {totalEarnings} ج.م
                            </td>
                            <td className="py-3 px-3">
                              <a
                                href={`https://wa.me/2${code.marketerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                                  `أهلاً يا ${code.marketerName}، تقرير مبيعات كودك (${code.code}): تم استخدام كودك ${code.currentUses} مرة بإجمالي عمولة ${totalEarnings} ج.م!`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold hover:bg-emerald-500/30 flex items-center gap-1 w-max"
                              >
                                <MessageSquare className="w-3 h-3" />
                                <span>واتساب</span>
                              </a>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 3: PRODUCTS & STOCK */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            
            {/* Add Product Button */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white">إدارة المنتجات والمخزون</h3>
                <p className="text-xs text-slate-400">أضف منتجات جديدة، عدّل الأسعار والمخزون، أو احذف منتجات في أي وقت</p>
              </div>

              <button
                onClick={() => {
                  resetProductForm();
                  setIsAddProductOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-md hover:brightness-110 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة منتج جديد</span>
              </button>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((prod) => {
                const isOutOfStock = prod.stock <= 0;

                return (
                  <div
                    key={prod.id}
                    className={`p-4 rounded-2xl bg-[#0a182b] border ${
                      isOutOfStock ? 'border-red-500/40 bg-red-950/10' : 'border-amber-500/20'
                    } flex flex-col justify-between space-y-3`}
                  >
                    <div className="flex gap-3">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-amber-500/30 bg-slate-900">
                        <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                      </div>

                      <div className="flex-1 text-right">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-bold">
                          {prod.category}
                        </span>
                        <h4 className="text-sm font-bold text-white mt-1 line-clamp-1">{prod.name}</h4>
                        <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                          <span className="text-base font-black text-amber-400">{prod.price} ج.م</span>
                          {prod.originalPrice && prod.originalPrice > prod.price && (
                            <>
                              <span className="text-xs text-slate-500 line-through">{prod.originalPrice} ج.م</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                                خصم {Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)}%
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Stock Controller */}
                    <div className="p-3 rounded-xl bg-[#050b14] border border-amber-500/20 flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-bold">الكمية بالمخزن:</span>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateProduct(prod.id, { stock: Math.max(0, prod.stock - 1) })}
                          className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-black cursor-pointer"
                        >
                          -
                        </button>
                        
                        <span className={`font-mono font-black text-sm px-2 ${isOutOfStock ? 'text-red-400' : 'text-emerald-400'}`}>
                          {prod.stock}
                        </span>

                        <button
                          onClick={() => updateProduct(prod.id, { stock: prod.stock + 1 })}
                          className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-black cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {isOutOfStock && (
                      <div className="p-2 rounded-lg bg-red-950/80 border border-red-500/40 text-red-300 text-[11px] font-bold text-center">
                        ⚠️ المنتج مغلق أوتوماتيكياً أمام الزبائن لنفاد المخزون
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2 border-t border-amber-500/15">
                      <button
                        onClick={() => openEditProduct(prod)}
                        className="flex-1 py-2 rounded-lg bg-[#0f2542] hover:bg-[#163864] text-amber-200 text-xs font-bold border border-amber-500/30 flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>تعديل</span>
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`هل أنت متأكد من حذف المنتج "${prod.name}"؟`)) {
                            deleteProduct(prod.id);
                          }
                        }}
                        className="p-2 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-500/30 cursor-pointer"
                        title="حذف المنتج"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* TAB 4: PROMO CODES & AFFILIATES */}
        {activeTab === 'promos' && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-400" />
                  <span>بروفايل السيلز والتجار المسوقين</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  إدارة شاملة لبيانات التاجر (الاسم، الهاتف، الكود)، وجدول المنتجات بنسبة الخصم للعميل وعمولة التاجر لكل منتج
                </p>
              </div>

              <button
                onClick={() => {
                  resetPromoForm();
                  setIsAddPromoOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-md hover:brightness-110 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة تاجر / كود جديد</span>
              </button>
            </div>

            {promoCodes.length === 0 ? (
              <div className="text-center py-16 bg-[#091526]/40 rounded-2xl border border-amber-500/10 space-y-2">
                <Tag className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                <p className="text-slate-300 text-sm font-bold">لا يوجد أي بروفايل تاجر أو كود خصم حالياً</p>
                <p className="text-xs text-slate-500">
                  اضغط على زر "إضافة تاجر / كود جديد" لإنشاء بروفايل خاص بتاجر مع تحديد جدول المنتجات والنسب.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {promoCodes.map((code) => {
                  const isExpired = new Date(code.expiryDate) < new Date();
                  const isLimitReached = code.currentUses >= code.maxUses;
                  const isExpanded = !!expandedPromoIds[code.id];

                  // Performance calculations
                  const marketerOrders = orders.filter(
                    (o) => o.promoCodeUsed?.toUpperCase() === code.code.toUpperCase()
                  );
                  const totalSales = marketerOrders.reduce((sum, o) => sum + o.total, 0);
                  const totalCommissions = marketerOrders.reduce(
                    (sum, o) => sum + (o.marketerCommission || 0),
                    0
                  );

                  // Clean phone for whatsapp
                  const cleanPhone = code.marketerPhone.replace(/\s+/g, '').replace(/^0+/, '');
                  const waReportText = encodeURIComponent(
                    `مرحباً ${code.marketerName} 🌸\nتقرير مبيعاتك في Blue Lotus Skincare:\n• كود الخصم: ${code.code}\n• عدد الطلبات الناجحة: ${code.currentUses}\n• إجمالي مبيعاتك: ${totalSales} ج.م\n• إجمالي أرباحك المستحقة: ${totalCommissions} ج.م`
                  );

                  const rules = code.productRules && code.productRules.length > 0 ? code.productRules : [];

                  return (
                    <div
                      key={code.id}
                      className={`p-5 rounded-2xl bg-[#0a182b] border ${
                        !code.isActive || isExpired || isLimitReached
                          ? 'border-slate-700 opacity-80'
                          : 'border-amber-500/35 shadow-[0_0_20px_rgba(212,175,55,0.08)]'
                      } space-y-4 text-right transition-all`}
                    >
                      {/* Top Bar: Code & Active Toggle */}
                      <div className="flex items-center justify-between pb-3 border-b border-amber-500/15">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xl font-black text-amber-300 px-3.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 shadow-inner">
                            {code.code}
                          </span>
                          {isExpired && (
                            <span className="px-2 py-0.5 rounded-md bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] font-bold">
                              منتهي الصلاحية
                            </span>
                          )}
                          {isLimitReached && (
                            <span className="px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-300 border border-orange-500/30 text-[10px] font-bold">
                              اكتمل الحد الأقصى
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => updatePromoCode(code.id, { isActive: !code.isActive })}
                          className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-all ${
                            code.isActive
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}
                        >
                          {code.isActive ? '✓ مفعّل' : 'معطّل'}
                        </button>
                      </div>

                      {/* Marketer Personal Info */}
                      <div className="bg-[#060e1a] p-3.5 rounded-xl border border-amber-500/20 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-sm border border-amber-500/30">
                              {code.marketerName ? code.marketerName.charAt(0) : 'ت'}
                            </div>
                            <div>
                              <div className="text-sm font-bold text-white">{code.marketerName}</div>
                              <div className="text-xs text-slate-400 font-mono flex items-center gap-1">
                                <Phone className="w-3 h-3 text-amber-400 inline" />
                                <span>{code.marketerPhone}</span>
                              </div>
                            </div>
                          </div>

                          {code.marketerPhone && (
                            <a
                              href={`https://wa.me/20${cleanPhone}?text=${waReportText}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1 transition-all"
                              title="إرسال تقرير الأرباح للتاجر على واتساب"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">تقرير واتساب</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Marketer Performance Stats */}
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2.5 rounded-xl bg-[#091526] border border-slate-800">
                          <div className="text-[11px] text-slate-400">عدد الطلبات</div>
                          <div className="text-sm font-black text-amber-300 font-mono mt-0.5">
                            {code.currentUses} / {code.maxUses}
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-[#091526] border border-slate-800">
                          <div className="text-[11px] text-slate-400">إجمالي المبيعات</div>
                          <div className="text-sm font-black text-emerald-400 font-mono mt-0.5">
                            {totalSales} ج.م
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-[#091526] border border-slate-800">
                          <div className="text-[11px] text-slate-400">أرباح التاجر المستحقة</div>
                          <div className="text-sm font-black text-amber-400 font-mono mt-0.5">
                            {totalCommissions} ج.م
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-yellow-400"
                            style={{
                              width: `${Math.min(100, (code.currentUses / (code.maxUses || 1)) * 100)}%`,
                            }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>صلاحية الكود حتى:</span>
                          <span className="font-mono text-slate-300">{code.expiryDate}</span>
                        </div>
                      </div>

                      {/* Accordion Toggle: Product Rules Matrix */}
                      <button
                        onClick={() => toggleExpandPromo(code.id)}
                        className="w-full py-2.5 px-3 rounded-xl bg-[#081322] hover:bg-[#0c1c33] border border-amber-500/25 text-amber-300 text-xs font-bold flex items-center justify-between cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-amber-400" />
                          <span>
                            جدول المنتجات والنسب ({rules.length > 0 ? rules.length : products.length} منتج)
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400">
                          <span>{isExpanded ? 'إخفاء' : 'عرض التفاصيل'}</span>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </button>

                      {/* Expanded Product Rules Matrix Table */}
                      {isExpanded && (
                        <div className="space-y-2 pt-2 border-t border-amber-500/15">
                          <div className="text-xs font-bold text-slate-300 mb-1">
                            تفاصيل خصم العميل وعمولة التاجر لكل منتج:
                          </div>

                          {rules.length > 0 ? (
                            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                              {rules.map((rule) => {
                                const customerDiscountAmount =
                                  rule.discountType === 'percentage'
                                    ? Math.round((rule.productPrice * (rule.discountValue || 0)) / 100)
                                    : rule.discountValue || 0;
                                const finalCustomerPrice = Math.max(0, rule.productPrice - customerDiscountAmount);

                                const marketerCommissionAmount =
                                  rule.commissionType === 'percentage'
                                    ? Math.round((rule.productPrice * (rule.commissionValue || 0)) / 100)
                                    : rule.commissionValue || 0;

                                return (
                                  <div
                                    key={rule.productId}
                                    className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                                      rule.isEnabled
                                        ? 'bg-[#060d17] border-amber-500/20'
                                        : 'bg-[#040810] border-slate-800 opacity-50'
                                    }`}
                                  >
                                    <div className="flex-1 min-w-0">
                                      <div className="font-bold text-white truncate">{rule.productName}</div>
                                      <div className="text-[11px] text-slate-400">
                                        السعر الأصلي: <span className="font-mono text-slate-300">{rule.productPrice} ج.م</span>
                                      </div>
                                    </div>

                                    {rule.isEnabled ? (
                                      <div className="flex items-center gap-4 text-left">
                                        <div>
                                          <div className="text-[10px] text-slate-400">خصم العميل:</div>
                                          <div className="font-bold text-emerald-400 font-mono">
                                            {rule.discountValue} {rule.discountType === 'percentage' ? '%' : 'ج.م'}
                                            <span className="text-[10px] text-slate-400 mr-1">({finalCustomerPrice} ج.م)</span>
                                          </div>
                                        </div>

                                        <div>
                                          <div className="text-[10px] text-slate-400">عمولة التاجر:</div>
                                          <div className="font-bold text-amber-300 font-mono">
                                            {rule.commissionValue} {rule.commissionType === 'percentage' ? '%' : 'ج.م'}
                                            <span className="text-[10px] text-slate-400 mr-1">({marketerCommissionAmount} ج.م)</span>
                                          </div>
                                        </div>
                                      </div>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-500 text-[11px]">
                                        غير مشمول
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="p-3 rounded-xl bg-[#060d17] border border-amber-500/20 text-xs space-y-1 text-slate-300">
                              <div className="flex justify-between">
                                <span className="text-slate-400">نظام الخصم الافتراضي:</span>
                                <span className="font-bold text-emerald-400">
                                  {code.discountValue} {code.discountType === 'percentage' ? '%' : 'ج.م'}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">عمولة التاجر الافتراضية:</span>
                                <span className="font-bold text-amber-300">
                                  {code.commissionValue} {code.commissionType === 'percentage' ? '%' : 'ج.م'}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 pt-1">
                                يمكنك الضغط على "تعديل" لتخصيص جدول المنتجات والنسب لكل منتج على حدة.
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-2 border-t border-amber-500/15">
                        <button
                          onClick={() => openEditPromo(code)}
                          className="flex-1 py-2 rounded-xl bg-[#0f2542] hover:bg-[#163864] text-amber-200 text-xs font-bold border border-amber-500/30 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>تعديل البروفايل والنسب</span>
                        </button>

                        <button
                          onClick={() => {
                            if (confirm(`حذف كود وبروفايل التاجر "${code.marketerName} (${code.code})"?`)) {
                              deletePromoCode(code.id);
                            }
                          }}
                          className="p-2 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-500/30 cursor-pointer transition-all"
                          title="حذف البروفايل"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* TAB 5: SHIPPING RATES */}
        {activeTab === 'shipping' && (
          <div className="space-y-6">
            
            {/* Free Shipping Threshold Setting */}
            <div className="p-5 rounded-2xl bg-[#091526]/80 border border-amber-500/25 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">حد الشحن المجاني</h3>
                <p className="text-xs text-slate-400">لو إجمالي مشتريات العميل وصلت لهذا الرقم، يحصل تلقائياً على شحن مجاني لكافة المحافظات</p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={freeShippingThreshold}
                  onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
                  className="w-28 px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-amber-300 font-mono font-black text-center text-base focus:border-amber-400 focus:outline-none"
                />
                <span className="text-xs font-bold text-slate-300">ج.م</span>
              </div>
            </div>

            {/* Governorates Table */}
            <div className="p-5 rounded-2xl bg-[#091526]/80 border border-amber-500/25 space-y-4">
              <h3 className="text-sm font-black text-white">تسعيرة الشحن لكل محافظة من محافظات مصر (27 محافظة):</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {governorates.map((gov) => (
                  <div key={gov.id} className="p-3 rounded-xl bg-[#07111e] border border-amber-500/20 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">{gov.nameAr}</p>
                      <p className="text-[10px] text-slate-500">{gov.nameEn}</p>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={gov.cost}
                        onChange={(e) => updateGovernorateCost(gov.id, Number(e.target.value))}
                        className="w-16 px-2 py-1 rounded bg-[#050b14] border border-amber-500/30 text-amber-300 text-xs font-mono font-bold text-center focus:border-amber-400 focus:outline-none"
                      />
                      <span className="text-[10px] text-slate-400 font-bold">ج.م</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 6: SETTINGS (WHATSAPP & SOCIAL MEDIA) */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            
            {/* Header info */}
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">إعدادات التواصل وحسابات السوشيال ميديا</h3>
              <p className="text-xs text-slate-400">
                تحكم برقم الواتساب الرسمي لخدمة العملاء وروابط صفحاتك على مواقع التواصل الاجتماعي لتظهر لجميع عملائك
              </p>
            </div>

            {/* SECTION 1: OFFICIAL WHATSAPP */}
            <div className="p-6 rounded-2xl bg-[#091526]/90 border border-amber-500/30 space-y-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-black text-white">رقم الواتساب الرسمي لخدمة العملاء</h4>
                  <p className="text-xs text-slate-400">
                    هذا الرقم يظهر في الزر العائم، أسفل الموقع (Footer)، ورسائل تأكيد الطلب للعملاء
                  </p>
                </div>
              </div>

              {whatsAppSavedSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>تم حفظ وتحديث رقم الواتساب الرسمي بنجاح! تم ربطه مع كافة صفحات المتجر.</span>
                </div>
              )}

              <form onSubmit={handleSaveWhatsApp} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <div className="relative flex-1">
                  <input
                    type="tel"
                    required
                    value={tempWhatsApp}
                    onChange={(e) => setTempWhatsApp(e.target.value)}
                    placeholder="مثال: 01012345678"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050b14] border border-amber-500/30 text-white font-mono text-base font-bold text-left focus:border-amber-400 focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono">
                    🇪🇬 مصر (+20)
                  </span>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-black text-xs sm:text-sm hover:brightness-110 shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ رقم الواتساب</span>
                </button>
              </form>

              {tempWhatsApp && (
                <div className="pt-2 flex items-center gap-2 text-xs">
                  <span className="text-slate-400">معاينة رابط الدردشة:</span>
                  <a
                    href={`https://wa.me/2${tempWhatsApp.replace(/\D/g, '')}?text=${encodeURIComponent('مرحباً، أود الاستفسار عن عطور بلو لوتس الملكية')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 hover:text-emerald-300 font-mono underline flex items-center gap-1"
                  >
                    <span>فتح محادثة تجريبية على هذا الرقم</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            {/* SECTION 2: SOCIAL MEDIA PLATFORMS */}
            <div className="p-6 rounded-2xl bg-[#091526]/90 border border-amber-500/30 space-y-6 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-black text-white">منصات ومواقع التواصل الاجتماعي</h4>
                  <p className="text-xs text-slate-400">
                    أضف روابط حساباتك الرسمية لتظهر كأيقونات تفاعلية في أسفل المتجر (Footer)
                  </p>
                </div>
              </div>

              {/* Add New Social Link Form */}
              <form onSubmit={handleAddSocial} className="p-4 rounded-xl bg-[#050b14] border border-amber-500/20 space-y-3">
                <div className="text-xs font-bold text-amber-300">إضافة رابط منصة جديدة:</div>
                
                {socialError && (
                  <div className="p-2.5 rounded-lg bg-red-950/80 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                    <span>{socialError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 text-xs mb-1 font-bold">اختر المنصة:</label>
                    <select
                      value={newSocialPlatform}
                      onChange={(e) => setNewSocialPlatform(e.target.value as SocialPlatform)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0a182b] border border-amber-500/30 text-white text-xs font-bold focus:border-amber-400 focus:outline-none"
                    >
                      <option value="instagram">إنستغرام (Instagram)</option>
                      <option value="facebook">فيسبوك (Facebook)</option>
                      <option value="tiktok">تيك توك (TikTok)</option>
                      <option value="whatsapp">واتساب (WhatsApp)</option>
                      <option value="telegram">تيليجرام (Telegram)</option>
                      <option value="youtube">يوتيوب (YouTube)</option>
                      <option value="snapchat">سناب شات (Snapchat)</option>
                      <option value="x">منصة X (تويتر سابقاً)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 text-xs mb-1 font-bold">رابط الصفحة أو الحساب:</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newSocialUrl}
                        onChange={(e) => setNewSocialUrl(e.target.value)}
                        placeholder="https://instagram.com/yourpage"
                        className="flex-1 px-3 py-2 rounded-xl bg-[#0a182b] border border-amber-500/30 text-white font-mono text-xs text-left focus:border-amber-400 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-xs hover:brightness-110 shrink-0 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة الرابط</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Active Social Media Links List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold text-slate-300">الروابط المضافة حالياً وتظهر لعملائك:</h5>
                  <span className="text-[11px] text-amber-400 font-mono">
                    {storeSettings?.socialLinks?.length || 0} منصات مضافة
                  </span>
                </div>

                {(!storeSettings?.socialLinks || storeSettings.socialLinks.length === 0) ? (
                  <div className="text-center py-8 bg-[#050b14] rounded-xl border border-dashed border-slate-700 space-y-1">
                    <Share2 className="w-8 h-8 mx-auto text-slate-600 mb-1" />
                    <p className="text-slate-400 text-xs">لا يوجد روابط سوشيال ميديا مضافة بعد</p>
                    <p className="text-[11px] text-slate-600">أضف حساباتك أعلاه لتظهر للعملاء في الفوتر</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {storeSettings.socialLinks.map((link) => (
                      <div
                        key={link.id}
                        className="p-3.5 rounded-xl bg-[#07111e] border border-amber-500/20 flex items-center justify-between gap-3 hover:border-amber-500/40 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
                            <Globe className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white">
                              {platformDisplayNames[link.platform] || link.platform}
                            </div>
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-slate-400 hover:text-amber-300 font-mono truncate block text-left"
                              dir="ltr"
                            >
                              {link.url}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-[#0f2542] hover:bg-[#163864] text-amber-300 border border-amber-500/20"
                            title="فتح الرابط"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`هل أنت متأكد من حذف رابط ${platformDisplayNames[link.platform]}؟`)) {
                                deleteSocialLink(link.id);
                              }
                            }}
                            className="p-2 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-500/30 cursor-pointer"
                            title="حذف الرابط"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* SECTION 3: SUPABASE CLOUD DATABASE SYNC */}
            <div className="p-6 rounded-2xl bg-[#091526]/90 border border-amber-500/30 space-y-5 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                      <span>ربط قاعدة بيانات سوبابيز السحابية (Supabase Cloud Sync)</span>
                    </h4>
                    <p className="text-xs text-slate-400">
                      لربط المتجر مركزياً ومزامنة المنتجات والأوردرات والمسوقين لحظياً بين كافة الأجهزة وتليفونات العملاء
                    </p>
                  </div>
                </div>

                <div>
                  {isCloudConnected ? (
                    <span className="px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>متصل سحابياً (Real-time Sync مفعّل)</span>
                    </span>
                  ) : (
                    <span className="px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      <span>تخزين محلي (غير مربوط بسوبابيز بعد)</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Instructions Callout */}
              <div className="p-4 rounded-xl bg-[#050b14] border border-amber-500/20 space-y-2 text-xs">
                <div className="font-bold text-amber-300">📌 خطوات الربط السريع المجاني (دقيقة واحدة):</div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                  <li>افتح موقع <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-bold">Supabase.com</a> وسجل بحساب GitHub الخاص بك، ثم أنشئ مشروعاً جديداً (New Project).</li>
                  <li>من القائمة الجانبية في Supabase اضغط على <b>SQL Editor</b>، وافتح ملف <code className="text-amber-300">supabase_schema.sql</code> الموجود في مشروعك، وانسخ كل محتواه والصقه هناك ثم اضغط <b>Run</b> (يقوم بإنشاء الجداول فوراً).</li>
                  <li>من <b>Project Settings → Data API</b>، انسخ <b>Project URL</b> ومفتاح <b>anon public key</b> وضعهما في الخانات التالية واضغط <b>ربط واختبار الاتصال</b>.</li>
                </ol>
              </div>

              {supabaseTestMsg && (
                <div
                  className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                    supabaseTestMsg.success
                      ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                      : 'bg-red-950/80 border-red-500/40 text-red-300'
                  }`}
                >
                  {supabaseTestMsg.success ? (
                    <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  )}
                  <span>{supabaseTestMsg.text}</span>
                </div>
              )}

              {/* Credentials Form */}
              <form onSubmit={handleConnectSupabase} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-200 font-bold mb-1">
                      Project URL (رابط المشروع):
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://xyzproject.supabase.co"
                      value={supabaseUrlInput}
                      onChange={(e) => setSupabaseUrlInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#050b14] border border-amber-500/30 text-white font-mono text-xs focus:border-amber-400 focus:outline-none text-left"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-200 font-bold mb-1">
                      Anon Public API Key (مفتاح الـ Anon):
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                      value={supabaseKeyInput}
                      onChange={(e) => setSupabaseKeyInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#050b14] border border-amber-500/30 text-white font-mono text-xs focus:border-amber-400 focus:outline-none text-left"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isTestingSupabase}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                  >
                    <Database className="w-4 h-4" />
                    <span>{isTestingSupabase ? 'جاري فحص الاتصال...' : 'ربط واختبار الاتصال السحابي'}</span>
                  </button>

                  {isCloudConnected && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('هل ترغب في فصل الاتصال السحابي والعودة للتخزين المحلي؟')) {
                          disconnectSupabase();
                          setSupabaseTestMsg({ success: false, text: 'تم فصل الربط السحابي والعودة للوضع المحلي.' });
                        }
                      }}
                      className="px-4 py-2.5 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-500/30 font-bold text-xs cursor-pointer transition-all"
                    >
                      فصل الربط السحابي
                    </button>
                  )}
                </div>
              </form>
            </div>

          </div>
        )}

      </div>

      {/* MODAL: CHANGE ADMIN PASSWORD */}
      {isChangePwdOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm bg-[#0c1a2e] border border-amber-500/40 rounded-3xl p-6 shadow-2xl space-y-4 text-center">
            <h3 className="text-base font-black text-white">تغيير كلمة مرور لوحة الأدمن</h3>
            
            {pwdChangedSuccess ? (
              <div className="p-4 bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl font-bold">
                تم تغيير كلمة المرور بنجاح!
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="password"
                  placeholder="أدخل كلمة المرور الجديدة..."
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#050b14] border border-amber-500/30 text-white text-center font-mono text-sm focus:border-amber-400 focus:outline-none"
                />

                <div className="flex gap-2">
                  <button
                    onClick={() => setIsChangePwdOpen(false)}
                    className="w-1/3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={() => {
                      if (newPassword.trim().length >= 4) {
                        changeAdminPassword(newPassword);
                        setPwdChangedSuccess(true);
                        setTimeout(() => {
                          setPwdChangedSuccess(false);
                          setIsChangePwdOpen(false);
                          setNewPassword('');
                        }, 1500);
                      } else {
                        alert('يرجى إدخال كلمة مرور مكونة من 4 خانات على الأقل');
                      }
                    }}
                    className="flex-1 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black hover:brightness-110 cursor-pointer"
                  >
                    حفظ الكلمة الجديدة
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT PRODUCT */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-[#0c1a2e] border border-amber-500/40 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl my-2 sm:my-8">
            <div className="flex items-center justify-between pb-4 border-b border-amber-500/20 mb-4">
              <h3 className="text-lg font-black text-white">
                {editingProduct ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد'}
              </h3>
              <button
                onClick={() => setIsAddProductOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-right text-xs">
              <div>
                <label className="block text-slate-200 font-bold mb-1">اسم المنتج *</label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="مثال: عطر لوتس آمون 100ml"
                  className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-200 font-bold mb-1">الاسم بالإنجليزية (اختياري)</label>
                <input
                  type="text"
                  value={newProdNameEn}
                  onChange={(e) => setNewProdNameEn(e.target.value)}
                  placeholder="Royal Amun Lotus Extrait"
                  className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-white focus:border-amber-400 focus:outline-none text-left"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-200 font-bold mb-1">التصنيف</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value="عطور ملكية">عطور ملكية</option>
                    <option value="عناية فاخرة">عناية فاخرة</option>
                    <option value="عناية بالبشرة">عناية بالبشرة</option>
                    <option value="أجواء منزلية">أجواء منزلية</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-200 font-bold mb-1">الكمية بالمخزن (Stock) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#050b14] border border-amber-500/25 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-200 font-bold mb-1">سعر البيع النهائي للعميل (ج.م) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#091526] border border-amber-500/30 text-amber-300 font-bold focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-slate-200 font-bold">السعر قبل الخصم (اختياري)</label>
                      {newProdOriginalPrice && (
                        <button
                          type="button"
                          onClick={() => setNewProdOriginalPrice('')}
                          className="text-[11px] text-red-400 hover:text-red-300 font-bold underline cursor-pointer"
                        >
                          إزالة الخصم
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      min="0"
                      placeholder="اتركه فارغاً بدون خصم"
                      value={newProdOriginalPrice}
                      onChange={(e) => setNewProdOriginalPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#091526] border border-amber-500/30 text-slate-200 focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Live Discount Status Preview */}
                {(() => {
                  const orig = newProdOriginalPrice.trim() ? Number(newProdOriginalPrice) : 0;
                  const sell = Number(newProdPrice);
                  if (orig > sell && sell > 0) {
                    const pct = Math.round(((orig - sell) / orig) * 100);
                    return (
                      <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold flex items-center justify-between">
                        <span>✓ خصم المنصة مُفعّل: خصم {pct}% (توفير {orig - sell} ج.م للعميل)</span>
                        <button
                          type="button"
                          onClick={() => setNewProdOriginalPrice('')}
                          className="px-2 py-0.5 rounded bg-red-950/80 text-red-300 border border-red-500/30 hover:bg-red-900 cursor-pointer"
                        >
                          شيل الخصم
                        </button>
                      </div>
                    );
                  }
                  if (orig > 0 && orig <= sell) {
                    return (
                      <div className="p-2 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[11px] font-bold">
                        ⚠️ لتفعيل الخصم، اجعل &quot;السعر قبل الخصم&quot; أكبر من &quot;سعر البيع&quot; (حالياً لن يظهر خصم).
                      </div>
                    );
                  }
                  return (
                    <div className="text-[11px] text-slate-400">
                      بدون خصم مباشر على المنتج — العميل سيدفع {sell || 0} ج.م (ويظل البرومو كود شغالاً عند الطلب).
                    </div>
                  );
                })()}
              </div>

              <div>
                <label className="block text-slate-200 font-bold mb-1">صورة المنتج *</label>
                
                <div className="space-y-2">
                  {/* Image Preview */}
                  {newProdImage && (
                    <div className="relative w-28 h-28 rounded-xl overflow-hidden border-2 border-amber-400/80 bg-slate-900 mx-auto group shadow-md">
                      <img
                        src={newProdImage}
                        alt="Product preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setNewProdImage('')}
                        className="absolute inset-0 bg-red-950/80 text-red-300 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-bold transition-opacity cursor-pointer"
                      >
                        إزالة الصورة
                      </button>
                    </div>
                  )}

                  {/* Device File Upload Picker */}
                  <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-amber-500/40 hover:border-amber-400 rounded-xl bg-[#050b14] cursor-pointer transition-colors group">
                    <Upload className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform mb-1" />
                    <span className="text-xs font-bold text-amber-300">
                      اضغط لاختيار صورة من جهازك / موبايلك
                    </span>
                    <span className="text-[10px] text-slate-500 mt-0.5">
                      يتم ضغط الصورة تلقائياً لتناسب التخزين وسرعة التصفح
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>

                  {/* Or Direct Image Link Input */}
                  <div>
                    <input
                      type="url"
                      value={newProdImage.startsWith('data:') ? '' : newProdImage}
                      onChange={(e) => setNewProdImage(e.target.value)}
                      placeholder="أو ضع رابط صورة خارجي اختياري (URL)..."
                      className="w-full px-3 py-1.5 rounded-lg bg-[#050b14] border border-amber-500/20 text-slate-300 text-[11px] focus:border-amber-400 focus:outline-none text-left"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-200 font-bold mb-1">وصف المنتج ومكوناته *</label>
                <textarea
                  rows={3}
                  required
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="مزيج فاخر من مستخلصات اللوتس وعنبر الملوك..."
                  className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="w-1/3 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black shadow-md hover:brightness-110 cursor-pointer"
                >
                  حفظ المنتج
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT PROMO CODE & MARKETER PROFILE MATRIX */}
      {isAddPromoOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-[#0c1a2e] border border-amber-500/40 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-2xl my-2 sm:my-6 max-h-[94vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-amber-500/20 mb-4 shrink-0">
              <div>
                <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-400" />
                  <span>{editingPromo ? 'تعديل بروفايل التاجر وجدول المنتجات' : 'إنشاء بروفايل تاجر / سيلز جديد'}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  حدد كود التاجر وبياناته، ثم حدد لكل منتج الخصم للعميل وعمولة التاجر
                </p>
              </div>
              <button
                onClick={() => setIsAddPromoOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer bg-slate-800/50 hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Scrollable Area */}
            <form onSubmit={handleSavePromoCode} className="space-y-5 text-right text-xs overflow-y-auto pr-1">
              
              {/* SECTION 1: Marketer & Code Basic Info */}
              <div className="bg-[#07111e] p-4 rounded-2xl border border-amber-500/20 space-y-3">
                <div className="text-xs font-black text-amber-300 pb-1 border-b border-amber-500/15">
                  1. البيانات الأساسية للتاجر / السيلز
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-200 font-bold mb-1">كود الخصم (Promo Code) *</label>
                    <input
                      type="text"
                      required
                      value={newCodeStr}
                      onChange={(e) => setNewCodeStr(e.target.value.toUpperCase())}
                      placeholder="مثال: AHMED10"
                      className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-amber-300 font-mono font-bold uppercase focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-200 font-bold mb-1">اسم التاجر / السيلز *</label>
                    <input
                      type="text"
                      required
                      value={newCodeMarketer}
                      onChange={(e) => setNewCodeMarketer(e.target.value)}
                      placeholder="مثال: أحمد عبد الله"
                      className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-200 font-bold mb-1">رقم هاتف التاجر (كداتا واتساب) *</label>
                    <input
                      type="tel"
                      required
                      value={newCodePhone}
                      onChange={(e) => setNewCodePhone(e.target.value)}
                      placeholder="010xxxxxxxx"
                      className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-white font-mono text-left focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-slate-200 font-bold mb-1">الحد الأقصى لعدد مرات استخدام الكود *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newCodeMaxUses}
                      onChange={(e) => setNewCodeMaxUses(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-200 font-bold mb-1">تاريخ انتهاء صلاحية الكود *</label>
                    <input
                      type="date"
                      required
                      value={newCodeExpiry}
                      onChange={(e) => setNewCodeExpiry(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#050b14] border border-amber-500/30 text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: PRODUCT MATRIX (Per-Product Discount & Commission) */}
              <div className="bg-[#07111e] p-4 rounded-2xl border border-amber-500/25 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-amber-500/20">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-amber-300 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-amber-400" />
                      <span>2. جدول المنتجات والنسب (خصم العميل وعمولة السيلز لكل منتج)</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      يمكنك تحديد الخصم والعمولة لكل منتج على حدة أو استخدام التطبيق السريع لجميع المنتجات
                    </div>
                  </div>
                </div>

                {/* Quick-Fill Toolbar */}
                <div className="p-3 rounded-xl bg-[#0a182b] border border-amber-500/30 space-y-2">
                  <div className="text-[11px] font-bold text-amber-300">
                    ⚡ تطبيق سريع لنسبة موحدة على كافة المنتجات:
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                    {/* Customer Discount Input */}
                    <div className="sm:col-span-2 flex gap-1">
                      <input
                        type="number"
                        min={0}
                        placeholder="خصم العميل"
                        value={quickCustomerDiscountValue}
                        onChange={(e) => setQuickCustomerDiscountValue(Number(e.target.value))}
                        className="w-1/2 px-2.5 py-1.5 rounded-lg bg-[#050b14] border border-amber-500/30 text-emerald-300 font-bold text-center focus:outline-none"
                      />
                      <select
                        value={quickCustomerDiscountType}
                        onChange={(e) => setQuickCustomerDiscountType(e.target.value as 'percentage' | 'fixed')}
                        className="w-1/2 px-2 py-1.5 rounded-lg bg-[#050b14] border border-amber-500/30 text-white font-bold text-center focus:outline-none"
                      >
                        <option value="percentage">نسبة مئوية (%)</option>
                        <option value="fixed">مبلغ ثابت (ج.م)</option>
                      </select>
                    </div>

                    {/* Marketer Commission Input */}
                    <div className="sm:col-span-2 flex gap-1">
                      <input
                        type="number"
                        min={0}
                        placeholder="عمولة التاجر"
                        value={quickMarketerCommissionValue}
                        onChange={(e) => setQuickMarketerCommissionValue(Number(e.target.value))}
                        className="w-1/2 px-2.5 py-1.5 rounded-lg bg-[#050b14] border border-amber-500/30 text-amber-300 font-bold text-center focus:outline-none"
                      />
                      <select
                        value={quickMarketerCommissionType}
                        onChange={(e) => setQuickMarketerCommissionType(e.target.value as 'percentage' | 'fixed')}
                        className="w-1/2 px-2 py-1.5 rounded-lg bg-[#050b14] border border-amber-500/30 text-white font-bold text-center focus:outline-none"
                      >
                        <option value="percentage">نسبة مئوية (%)</option>
                        <option value="fixed">مبلغ ثابت (ج.م)</option>
                      </select>
                    </div>

                    {/* Apply Button */}
                    <button
                      type="button"
                      onClick={handleApplyQuickRulesToAll}
                      className="sm:col-span-1 py-1.5 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer shadow transition-all text-center"
                    >
                      تطبيق على الكل
                    </button>
                  </div>
                </div>

                {/* Product Rules List */}
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {(newCodeProductRules.length > 0
                    ? newCodeProductRules
                    : products.map((p) => ({
                        productId: p.id,
                        productName: p.name,
                        productPrice: p.price,
                        discountType: 'percentage' as const,
                        discountValue: 10,
                        commissionType: 'percentage' as const,
                        commissionValue: 15,
                        isEnabled: true,
                      }))
                  ).map((rule) => {
                    const matchedProduct = products.find((p) => p.id === rule.productId);
                    const prodPrice = matchedProduct?.price || rule.productPrice;

                    const customerDiscountAmount =
                      rule.discountType === 'percentage'
                        ? Math.round((prodPrice * (rule.discountValue || 0)) / 100)
                        : rule.discountValue || 0;
                    const finalCustomerPrice = Math.max(0, prodPrice - customerDiscountAmount);

                    const marketerCommissionAmount =
                      rule.commissionType === 'percentage'
                        ? Math.round((prodPrice * (rule.commissionValue || 0)) / 100)
                        : rule.commissionValue || 0;

                    return (
                      <div
                        key={rule.productId}
                        className={`p-3 rounded-xl border transition-all ${
                          rule.isEnabled
                            ? 'bg-[#091526] border-amber-500/30'
                            : 'bg-[#050a12] border-slate-800 opacity-60'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          
                          {/* Product Info & Checkbox */}
                          <div className="flex items-center gap-3 sm:w-2/5">
                            <input
                              type="checkbox"
                              checked={rule.isEnabled}
                              onChange={(e) =>
                                handleUpdateProductRule(rule.productId, {
                                  isEnabled: e.target.checked,
                                })
                              }
                              className="w-4 h-4 rounded text-amber-500 focus:ring-0 cursor-pointer"
                              title="تضمين هذا المنتج في العرض"
                            />

                            {matchedProduct?.image && (
                              <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-amber-500/20 shrink-0">
                                <Image
                                  src={matchedProduct.image}
                                  alt={rule.productName}
                                  fill
                                  sizes="40px"
                                  className="object-cover"
                                />
                              </div>
                            )}

                            <div className="min-w-0">
                              <div className="font-bold text-white truncate text-xs">{rule.productName}</div>
                              <div className="text-[11px] text-slate-400 font-mono">
                                السعر: <span className="text-amber-300 font-bold">{prodPrice} ج.م</span>
                              </div>
                            </div>
                          </div>

                          {/* Customer Discount & Marketer Commission Controls */}
                          {rule.isEnabled ? (
                            <div className="grid grid-cols-2 gap-2 sm:w-3/5">
                              {/* Customer Discount */}
                              <div className="p-2 rounded-lg bg-[#050b14] border border-emerald-500/25 space-y-1">
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="text-emerald-300 font-bold">خصم العميل:</span>
                                  <span className="text-slate-400 font-mono">سعر: {finalCustomerPrice} ج.م</span>
                                </div>
                                <div className="flex gap-1">
                                  <input
                                    type="number"
                                    min={0}
                                    value={rule.discountValue}
                                    onChange={(e) =>
                                      handleUpdateProductRule(rule.productId, {
                                        discountValue: Number(e.target.value),
                                      })
                                    }
                                    className="w-1/2 px-2 py-1 rounded bg-[#091526] border border-emerald-500/30 text-emerald-300 font-bold text-center text-xs focus:outline-none"
                                  />
                                  <select
                                    value={rule.discountType}
                                    onChange={(e) =>
                                      handleUpdateProductRule(rule.productId, {
                                        discountType: e.target.value as 'percentage' | 'fixed',
                                      })
                                    }
                                    className="w-1/2 px-1 py-1 rounded bg-[#091526] border border-emerald-500/30 text-slate-200 text-xs text-center focus:outline-none"
                                  >
                                    <option value="percentage">%</option>
                                    <option value="fixed">ج.م</option>
                                  </select>
                                </div>
                              </div>

                              {/* Marketer Commission */}
                              <div className="p-2 rounded-lg bg-[#050b14] border border-amber-500/25 space-y-1">
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="text-amber-300 font-bold">عمولة السيلز:</span>
                                  <span className="text-slate-400 font-mono">ربح: {marketerCommissionAmount} ج.م</span>
                                </div>
                                <div className="flex gap-1">
                                  <input
                                    type="number"
                                    min={0}
                                    value={rule.commissionValue}
                                    onChange={(e) =>
                                      handleUpdateProductRule(rule.productId, {
                                        commissionValue: Number(e.target.value),
                                      })
                                    }
                                    className="w-1/2 px-2 py-1 rounded bg-[#091526] border border-amber-500/30 text-amber-300 font-bold text-center text-xs focus:outline-none"
                                  />
                                  <select
                                    value={rule.commissionType}
                                    onChange={(e) =>
                                      handleUpdateProductRule(rule.productId, {
                                        commissionType: e.target.value as 'percentage' | 'fixed',
                                      })
                                    }
                                    className="w-1/2 px-1 py-1 rounded bg-[#091526] border border-amber-500/30 text-slate-200 text-xs text-center focus:outline-none"
                                  >
                                    <option value="percentage">%</option>
                                    <option value="fixed">ج.م</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="sm:w-3/5 text-center text-slate-500 text-xs italic py-2">
                              هذا المنتج مستبعد من كود التاجر (لن يتم احتساب خصم أو عمولة عليه)
                            </div>
                          )}

                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="flex gap-2 pt-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddPromoOpen(false)}
                  className="w-1/3 py-3 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-bold cursor-pointer transition-all"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-sm shadow-md hover:brightness-110 cursor-pointer transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4 text-slate-950" />
                  <span>حفظ بروفايل التاجر وجدول المنتجات</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
