'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import {
  Product,
  PromoCode,
  OrderStatus,
  SocialPlatform,
  MarketerProductRule,
} from '../types';
import {
  STORE_CATEGORIES,
  ADMIN_PRODUCT_CATEGORIES,
  productMatchesCategory,
  getDisplayCategory,
  hasActiveDiscount,
  getDiscountPercent,
} from '../lib/categories';
import { compressImageFile } from '../lib/imageUtils';
import HeroBannersTab from './admin/HeroBannersTab';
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
  Copy,
  Image as ImageIcon,
  Star,
  FileText,
  Leaf,
  Droplets,
  AlertTriangle,
  Sparkles,
  ClipboardCopy,
} from 'lucide-react';

type AdminTab =
  | 'orders'
  | 'products'
  | 'banners'
  | 'promos'
  | 'analytics'
  | 'shipping'
  | 'settings';

export default function AdminDashboard() {
  const {
    orders,
    products,
    promoCodes,
    heroBanners,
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
    setCurrentView,
    storeSettings,
    updateOfficialWhatsApp,
    addSocialLink,
    deleteSocialLink,
    isCloudConnected,
    saveSupabaseConfig,
    disconnectSupabase,
  } = useStore();

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  // Supabase Cloud Config Form
  const [supabaseUrlInput, setSupabaseUrlInput] = useState('');
  const [supabaseKeyInput, setSupabaseKeyInput] = useState('');
  const [isTestingSupabase, setIsTestingSupabase] = useState(false);
  const [supabaseTestMsg, setSupabaseTestMsg] = useState<{ success: boolean; text: string } | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUrl =
        localStorage.getItem('blue_lotus_supabase_url') ||
        process.env.NEXT_PUBLIC_SUPABASE_URL ||
        '';
      const storedKey =
        localStorage.getItem('blue_lotus_supabase_key') ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        '';
      setSupabaseUrlInput(storedUrl);
      setSupabaseKeyInput(storedKey);
    }
  }, []);

  const handleConnectSupabase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseUrlInput.trim() || !supabaseKeyInput.trim()) {
      setSupabaseTestMsg({
        success: false,
        text: 'من فضلك أدخل كل من رابط المشروع (Project URL) ومفتاح الـ Anon Key',
      });
      return;
    }
    setIsTestingSupabase(true);
    setSupabaseTestMsg(null);
    try {
      const ok = await saveSupabaseConfig(supabaseUrlInput, supabaseKeyInput);
      if (ok) {
        setSupabaseTestMsg({
          success: true,
          text: '✓ تم الاتصال بقاعدة بيانات Supabase بنجاح! التحديث اللحظي مفعّل الآن بين كل الأجهزة.',
        });
      } else {
        setSupabaseTestMsg({
          success: false,
          text: 'تعذر الاتصال بـ Supabase. تأكد من صحة الرابط والمفتاح وتشغيل schema.sql.',
        });
      }
    } catch {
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

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');

  // Orders Filter & Search
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState<string>('');

  // Admin Products Filter & Search
  const [prodCategoryFilter, setProdCategoryFilter] = useState<string>('الكل');
  const [prodSearchQuery, setProdSearchQuery] = useState<string>('');

  // Modals state
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalTab, setProductModalTab] = useState<'basic' | 'profile'>('basic');

  const [isAddPromoOpen, setIsAddPromoOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<PromoCode | null>(null);
  const [copiedFromLabel, setCopiedFromLabel] = useState<string | null>(null);

  // Product Form State
  const [newProdName, setNewProdName] = useState('');
  const [newProdNameEn, setNewProdNameEn] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Skin Care');
  const [newProdPrice, setNewProdPrice] = useState<number>(150);
  const [newProdOriginalPrice, setNewProdOriginalPrice] = useState<string>('');
  const [newProdStock, setNewProdStock] = useState<number>(20);
  const [newProdImages, setNewProdImages] = useState<string[]>([]); // gallery[0] = primary cover
  const [newImageUrlInput, setNewImageUrlInput] = useState('');
  const [isUploadingProdImg, setIsUploadingProdImg] = useState(false);
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdIngredients, setNewProdIngredients] = useState('');
  const [newProdUses, setNewProdUses] = useState('');
  const [newProdHowToUse, setNewProdHowToUse] = useState('');
  const [newProdWarnings, setNewProdWarnings] = useState('');

  // Promo Code / Marketer Form State
  const [newCodeStr, setNewCodeStr] = useState('');
  const [newCodeMarketer, setNewCodeMarketer] = useState('');
  const [newCodePhone, setNewCodePhone] = useState('');
  const [newCodeMaxUses, setNewCodeMaxUses] = useState<number>(50);
  const [newCodeExpiry, setNewCodeExpiry] = useState<string>('2027-12-31');
  const [newCodeProductRules, setNewCodeProductRules] = useState<MarketerProductRule[]>([]);
  const [quickCustomerDiscountType, setQuickCustomerDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [quickCustomerDiscountValue, setQuickCustomerDiscountValue] = useState<number>(10);
  const [quickMarketerCommissionType, setQuickMarketerCommissionType] = useState<'percentage' | 'fixed'>('percentage');
  const [quickMarketerCommissionValue, setQuickMarketerCommissionValue] = useState<number>(15);
  const [expandedPromoIds, setExpandedPromoIds] = useState<Record<string, boolean>>({});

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
    showToast('✓ تم حفظ رقم الواتساب الرسمي');
    setTimeout(() => setWhatsAppSavedSuccess(false), 3500);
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
    showToast('✓ تم إضافة رابط المنصة');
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

  // ==================== PASSWORD PROTECTED LOGIN ====================
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14 bg-[#FBF9F5]">
        <div className="w-full max-w-md p-7 sm:p-8 rounded-3xl bg-white border border-[#0D2B55]/12 shadow-[0_20px_50px_rgba(13,43,85,0.08)] space-y-6 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#0D2B55] flex items-center justify-center text-[#D4AF37] shadow-lg ring-4 ring-[#D4AF37]/20">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <span dir="ltr" className="font-serif text-sm tracking-[0.2em] text-[#0D2B55]/60 uppercase inline-block">
              Blue Lotus Admin
            </span>
            <h2 className="text-xl font-bold text-[#0D2B55]">لوحة تحكم الإدارة</h2>
            <p className="text-xs text-slate-500">
              مخصصة لمالك المتجر فقط — أدخل كلمة المرور للدخول
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 text-right font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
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
                className="w-full px-4 py-3 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] placeholder-slate-400 text-sm text-center font-mono focus:border-[#D4AF37] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0D2B55] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              دخول لوحة الإدارة
            </button>
          </form>

          <div className="pt-3 border-t border-[#0D2B55]/8">
            <button
              type="button"
              onClick={() => setCurrentView('store')}
              className="text-xs text-[#0D2B55]/70 hover:text-[#0D2B55] underline font-semibold cursor-pointer"
            >
              العودة للمتجر
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== STATS & FILTERS ====================
  // Product net sales strictly EXCLUDING shipping fees paid to the courier company
  const getOrderNetSales = (o: { subtotal: number; discount: number }) =>
    Math.max(0, (o.subtotal || 0) - (o.discount || 0));

  const totalSales = orders.reduce(
    (sum, o) => (o.status !== 'cancelled' ? sum + getOrderNetSales(o) : sum),
    0
  );
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const deliveredOrdersCount = orders.filter((o) => o.status === 'delivered').length;
  const totalCommissionsOwed = orders.reduce(
    (sum, o) => (o.status !== 'cancelled' && o.marketerCommission ? sum + o.marketerCommission : sum),
    0
  );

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

  const filteredAdminProducts = products.filter((p) => {
    const matchesCat = productMatchesCategory(p, prodCategoryFilter);
    const q = prodSearchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.nameEn && p.nameEn.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  // ==================== PRODUCT HANDLERS ====================
  const resetProductForm = () => {
    setNewProdName('');
    setNewProdNameEn('');
    setNewProdCategory('Skin Care');
    setNewProdPrice(150);
    setNewProdOriginalPrice('');
    setNewProdStock(20);
    setNewProdImages([]);
    setNewImageUrlInput('');
    setNewProdDesc('');
    setNewProdIngredients('');
    setNewProdUses('');
    setNewProdHowToUse('');
    setNewProdWarnings('');
    setEditingProduct(null);
    setProductModalTab('basic');
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setNewProdName(prod.name);
    setNewProdNameEn(prod.nameEn || '');
    const normalizedCat = getDisplayCategory(prod);
    setNewProdCategory(
      ADMIN_PRODUCT_CATEGORIES.some((c) => c.value === normalizedCat)
        ? normalizedCat
        : 'Skin Care'
    );
    setNewProdPrice(prod.price);
    setNewProdOriginalPrice(
      prod.originalPrice && prod.originalPrice > prod.price ? String(prod.originalPrice) : ''
    );
    setNewProdStock(prod.stock);
    const mergedGallery = Array.from(
      new Set(
        [prod.image, ...(Array.isArray(prod.images) ? prod.images : [])].filter((u) =>
          Boolean(u && u.trim())
        )
      )
    );
    setNewProdImages(mergedGallery);
    setNewImageUrlInput('');
    setNewProdDesc(prod.description || '');
    setNewProdIngredients(prod.ingredients || '');
    setNewProdUses(prod.uses || '');
    setNewProdHowToUse(prod.howToUse || '');
    setNewProdWarnings(prod.warnings || '');
    setProductModalTab('basic');
    setIsAddProductOpen(true);
  };

  const handleProductImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsUploadingProdImg(true);
    try {
      const compressed = await Promise.all(
        files.map((file) => compressImageFile(file, 850, 0.82))
      );
      setNewProdImages((prev) => [...prev, ...compressed]);
      showToast(`✓ تمت إضافة ${compressed.length} صورة للمنتج`);
    } catch {
      showToast('تعذر قراءة إحدى الصور');
    } finally {
      setIsUploadingProdImg(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const url = newImageUrlInput.trim();
    if (!url) return;
    setNewProdImages((prev) => [...prev, url]);
    setNewImageUrlInput('');
  };

  const handleMakeCoverImage = (idx: number) => {
    setNewProdImages((prev) => {
      if (idx <= 0 || idx >= prev.length) return prev;
      const picked = prev[idx];
      return [picked, ...prev.filter((_, i) => i !== idx)];
    });
  };

  const handleRemoveProductImage = (idx: number) => {
    setNewProdImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(newProdPrice);
    const parsedOrig = newProdOriginalPrice.trim() ? Number(newProdOriginalPrice) : 0;
    const validOriginalPrice = parsedOrig > parsedPrice ? parsedOrig : undefined;
    const primaryImage =
      newProdImages[0] ||
      editingProduct?.image ||
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80';
    const allImages = newProdImages.length > 0 ? newProdImages : [primaryImage];

    const payload = {
      name: newProdName.trim(),
      nameEn: newProdNameEn.trim(),
      category: newProdCategory,
      price: parsedPrice,
      originalPrice: validOriginalPrice,
      stock: Number(newProdStock),
      image: primaryImage,
      images: allImages,
      description: newProdDesc.trim(),
      ingredients: newProdIngredients.trim(),
      uses: newProdUses.trim(),
      howToUse: newProdHowToUse.trim(),
      warnings: newProdWarnings.trim(),
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
      showToast('✓ تم تحديث المنتج وبروفايله سحابياً');
    } else {
      addProduct({
        ...payload,
        rating: 5.0,
        reviewsCount: 1,
        isFeatured: true,
      });
      showToast('✓ تم إضافة المنتج الجديد للمتجر');
    }
    setIsAddProductOpen(false);
    resetProductForm();
  };

  // ==================== PROMO / SALES PROFILE HANDLERS ====================
  const buildMergedRulesFromSource = (source?: PromoCode): MarketerProductRule[] => {
    const existingRules = source?.productRules || [];
    return products.map((p) => {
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
        discountType: source?.discountType || 'percentage',
        discountValue: source?.discountValue ?? 10,
        commissionType: source?.commissionType || 'percentage',
        commissionValue: source?.commissionValue ?? 15,
        isEnabled: true,
      };
    });
  };

  const resetPromoForm = () => {
    setNewCodeStr('');
    setNewCodeMarketer('');
    setNewCodePhone('');
    setNewCodeMaxUses(50);
    setNewCodeExpiry('2027-12-31');
    setEditingPromo(null);
    setCopiedFromLabel(null);
    setNewCodeProductRules(buildMergedRulesFromSource());
  };

  const openEditPromo = (promo: PromoCode) => {
    setEditingPromo(promo);
    setCopiedFromLabel(null);
    setNewCodeStr(promo.code);
    setNewCodeMarketer(promo.marketerName);
    setNewCodePhone(promo.marketerPhone);
    setNewCodeMaxUses(promo.maxUses);
    setNewCodeExpiry(promo.expiryDate);
    setNewCodeProductRules(buildMergedRulesFromSource(promo));
    setIsAddPromoOpen(true);
  };

  // COPY ENTIRE SALES PROFILE (discounts + commissions matrix) for a new rep!
  const openCopyPromoToNewRep = (sourcePromo: PromoCode) => {
    setEditingPromo(null);
    setNewCodeStr('');
    setNewCodeMarketer('');
    setNewCodePhone('');
    setNewCodeMaxUses(sourcePromo.maxUses || 50);
    setNewCodeExpiry(sourcePromo.expiryDate || '2027-12-31');
    setNewCodeProductRules(buildMergedRulesFromSource(sourcePromo));
    setCopiedFromLabel(`${sourcePromo.marketerName} (${sourcePromo.code})`);
    setIsAddPromoOpen(true);
  };

  const handleCopyRulesFromDropdown = (sourceId: string) => {
    const src = promoCodes.find((c) => c.id === sourceId);
    if (!src) return;
    setNewCodeProductRules(buildMergedRulesFromSource(src));
    setNewCodeMaxUses(src.maxUses || 50);
    setNewCodeExpiry(src.expiryDate || '2027-12-31');
    setCopiedFromLabel(`${src.marketerName} (${src.code})`);
    showToast(`✓ تم نسخ جدول الخصومات والعمولات من ${src.marketerName}`);
  };

  const handleCopyMarketerSheetText = async (code: PromoCode) => {
    const rules =
      code.productRules && code.productRules.length > 0
        ? code.productRules
        : buildMergedRulesFromSource(code);

    const lines = rules
      .filter((r) => r.isEnabled)
      .map((r) => {
        const discText = `${r.discountValue}${r.discountType === 'percentage' ? '%' : ' ج.م'}`;
        const commText = `${r.commissionValue}${r.commissionType === 'percentage' ? '%' : ' ج.م'}`;
        const discAmount =
          r.discountType === 'percentage'
            ? Math.round((r.productPrice * r.discountValue) / 100)
            : r.discountValue;
        const finalPrice = Math.max(0, r.productPrice - discAmount);
        return `• ${r.productName}\n  السعر: ${r.productPrice} ج.م | خصم العميل: ${discText} (بعد الخصم: ${finalPrice} ج.م) | عمولتك: ${commText}`;
      })
      .join('\n\n');

    const text = `قائمة أسعار وعمولات Blue Lotus Skincare\nالكود: ${code.code}\nالاسم: ${code.marketerName}\nصالح حتى: ${code.expiryDate}\n\n${lines}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('✓ تم نسخ كشف الخصومات والعمولات للحافظة!');
    } catch {
      showToast('تعذر النسخ التلقائي — تأكد من صلاحية المتصفح');
    }
  };

  const handleSavePromoCode = (e: React.FormEvent) => {
    e.preventDefault();
    const firstEnabled = newCodeProductRules.find((r) => r.isEnabled);
    const defaultDiscType = firstEnabled?.discountType || 'percentage';
    const defaultDiscVal = firstEnabled?.discountValue ?? 10;
    const defaultCommType = firstEnabled?.commissionType || 'percentage';
    const defaultCommVal = firstEnabled?.commissionValue ?? 15;

    if (editingPromo) {
      updatePromoCode(editingPromo.id, {
        code: newCodeStr,
        marketerName: newCodeMarketer,
        marketerPhone: newCodePhone,
        discountType: defaultDiscType,
        discountValue: defaultDiscVal,
        targetType: 'all',
        productRules: newCodeProductRules,
        maxUses: Number(newCodeMaxUses),
        expiryDate: newCodeExpiry,
        commissionType: defaultCommType,
        commissionValue: defaultCommVal,
      });
      showToast('✓ تم تحديث بروفايل المندوب وجدول المنتجات');
    } else {
      addPromoCode({
        code: newCodeStr,
        marketerName: newCodeMarketer,
        marketerPhone: newCodePhone,
        discountType: defaultDiscType,
        discountValue: defaultDiscVal,
        targetType: 'all',
        productRules: newCodeProductRules,
        maxUses: Number(newCodeMaxUses),
        expiryDate: newCodeExpiry,
        commissionType: defaultCommType,
        commissionValue: defaultCommVal,
        isActive: true,
      });
      showToast('✓ تم إضافة المندوب الجديد بالكود وجدول النسب');
    }
    setIsAddPromoOpen(false);
    resetPromoForm();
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
    showToast('✓ تم تطبيق النسب الموحدة على كل المنتجات');
  };

  const handleUpdateProductRule = (
    productId: string,
    updates: Partial<MarketerProductRule>
  ) => {
    setNewCodeProductRules((prev) =>
      prev.map((r) => (r.productId === productId ? { ...r, ...updates } : r))
    );
  };

  const toggleExpandPromo = (id: string) => {
    setExpandedPromoIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getStatusBadge = (status: OrderStatus) => {
    const map: Record<OrderStatus, { label: string; cls: string }> = {
      pending: { label: 'جديد (انتظار التأكيد)', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
      confirmed: { label: 'تم التأكيد', cls: 'bg-blue-50 text-blue-800 border-blue-200' },
      preparing: { label: 'قيد التجهيز', cls: 'bg-purple-50 text-purple-800 border-purple-200' },
      shipping: { label: 'في الطريق', cls: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
      delivered: { label: 'تم التسليم', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
      cancelled: { label: 'ملغي', cls: 'bg-red-50 text-red-700 border-red-200' },
      returned: { label: 'مرتجع', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    };
    const item = map[status];
    return (
      <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold inline-flex items-center gap-1 ${item.cls}`}>
        {item.label}
      </span>
    );
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number; alert?: boolean }[] = [
    { id: 'orders', label: 'الطلبات', icon: <ShoppingBag className="w-4 h-4" />, badge: orders.length, alert: pendingOrdersCount > 0 },
    { id: 'products', label: 'المنتجات', icon: <Package className="w-4 h-4" />, badge: products.length },
    { id: 'banners', label: 'صور الهيرو', icon: <ImageIcon className="w-4 h-4" />, badge: heroBanners.length },
    { id: 'promos', label: 'السيلز والأكواد', icon: <Tag className="w-4 h-4" />, badge: promoCodes.length },
    { id: 'analytics', label: 'الإحصائيات', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'shipping', label: 'الشحن', icon: <Truck className="w-4 h-4" /> },
    { id: 'settings', label: 'الإعدادات', icon: <Share2 className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#0D2B55] pb-20">
      {/* Floating Toast */}
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] px-5 py-2.5 rounded-full bg-[#0D2B55] text-[#D4AF37] text-xs font-bold shadow-2xl border border-[#D4AF37]/40 whitespace-nowrap animate-modal-in">
          {toastMsg}
        </div>
      )}

      {/* Top Admin Header Bar */}
      <div className="bg-white border-b border-[#0D2B55]/10 py-3.5 sm:py-5 px-3 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-semibold text-emerald-700">
                {isCloudConnected ? 'متصل سحابياً بـ Supabase' : 'تخزين محلي'}
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-bold text-[#0D2B55] mt-0.5">
              لوحة تحكم Blue Lotus
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs flex-wrap">
            <div className="px-3 py-1.5 rounded-full bg-[#EEF3FA] border border-[#0D2B55]/10 text-[#0D2B55] flex items-center gap-1.5 font-semibold">
              <span>أوردرات جديدة:</span>
              <span className="font-bold bg-[#0D2B55] text-[#D4AF37] px-2 py-0.5 rounded-full text-[11px]">
                {pendingOrdersCount}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsChangePwdOpen(true)}
              className="px-3 py-1.5 rounded-full bg-[#F8F5EE] hover:bg-[#E6F0FF] text-[#0D2B55] border border-[#0D2B55]/12 flex items-center gap-1 font-semibold cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>الباسورد</span>
            </button>

            <button
              type="button"
              onClick={logoutAdmin}
              className="px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 flex items-center gap-1 font-semibold cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="sticky top-[88px] sm:top-[102px] z-30 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#0D2B55]/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar md:flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 sm:px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#0D2B55] text-white shadow-sm'
                  : 'bg-white text-[#0D2B55]/75 hover:text-[#0D2B55] border border-[#0D2B55]/10 hover:border-[#D4AF37]/60'
              }`}
            >
              <span className={activeTab === tab.id ? 'text-[#D4AF37]' : ''}>{tab.icon}</span>
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                    tab.alert
                      ? 'bg-red-500 text-white animate-pulse'
                      : activeTab === tab.id
                      ? 'bg-white/15 text-[#D4AF37]'
                      : 'bg-[#EEF3FA] text-[#0D2B55]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-3 sm:px-8 mt-5 sm:mt-7">
        {/* ==================== TAB 1: ORDERS ==================== */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#0D2B55]/10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-sm">
              <div className="relative w-full md:w-80">
                <input
                  type="text"
                  placeholder="بحث برقم الطلب، الاسم، الموبايل، المحافظة..."
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-xs text-[#0D2B55] placeholder-slate-400 focus:border-[#D4AF37] focus:outline-none"
                />
                <Search className="w-4 h-4 text-[#0D2B55]/50 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'pending', label: 'انتظار' },
                  { id: 'confirmed', label: 'مؤكد' },
                  { id: 'preparing', label: 'تجهيز' },
                  { id: 'shipping', label: 'شحن' },
                  { id: 'delivered', label: 'تم التسليم' },
                  { id: 'cancelled', label: 'ملغي' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setOrderStatusFilter(st.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                      orderStatusFilter === st.id
                        ? 'bg-[#0D2B55] text-[#D4AF37]'
                        : 'bg-[#F8F5EE] text-[#0D2B55]/75 hover:bg-[#E6F0FF]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-[#0D2B55]/10 space-y-2">
                <ShoppingBag className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-[#0D2B55] text-sm font-bold">لا توجد طلبات مسجلة حالياً</p>
                <p className="text-xs text-slate-500">ستظهر طلبات العملاء هنا لحظياً فور تسجيلها</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className={`p-4 sm:p-5 rounded-2xl bg-white border transition-all shadow-sm ${
                      order.status === 'pending'
                        ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/30'
                        : 'border-[#0D2B55]/10'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-[#0D2B55]/8">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#0D2B55] bg-[#EEF3FA] px-2.5 py-1 rounded-lg">
                          #{order.orderNumber}
                        </span>
                        {getStatusBadge(order.status)}
                        <span className="text-[11px] text-slate-400">{order.createdAt}</span>
                      </div>

                      <div className="flex items-center gap-2 w-full lg:w-auto">
                        <a
                          href={`tel:${order.customerPhone}`}
                          className="flex-1 lg:flex-none px-3 py-2 rounded-xl bg-[#EEF3FA] text-[#0D2B55] border border-[#0D2B55]/12 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#E6F0FF]"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span className="font-mono">{order.customerPhone}</span>
                        </a>

                        <a
                          href={generateWhatsAppLink(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 lg:flex-none px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>تأكيد واتساب</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('هل أنت متأكد من حذف هذا الأوردر؟')) {
                              deleteOrder(order.id);
                              showToast('تم حذف الطلب');
                            }
                          }}
                          className="p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-600 hover:text-white border border-red-200 cursor-pointer transition-colors"
                          title="حذف الأوردر"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3.5 text-xs text-right">
                      <div className="space-y-1">
                        <p className="text-slate-400 font-semibold">بيانات العميل:</p>
                        <p className="text-[#0D2B55] text-sm font-bold">{order.customerName}</p>
                        <p className="text-[#0D2B55]/85 font-semibold">المحافظة: {order.governorate}</p>
                        <p className="text-slate-600">العنوان: {order.address}</p>
                        {order.notes && (
                          <p className="text-amber-900 bg-amber-50 p-2 rounded-lg border border-amber-200 mt-1">
                            ملاحظة: {order.notes}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-slate-400 font-semibold">
                          المنتجات المطلوبة ({order.items.length}):
                        </p>
                        <div className="space-y-1.5">
                          {order.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/8"
                            >
                              <span className="text-[#0D2B55] font-semibold line-clamp-1">
                                {item.productName}
                              </span>
                              <span className="text-[#0D2B55] font-bold shrink-0 tabular-nums">
                                ×{item.quantity} ({item.price * item.quantity} ج.م)
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2 bg-[#F8F5EE] p-3.5 rounded-xl border border-[#0D2B55]/10">
                        <div className="flex justify-between">
                          <span className="text-slate-500">الشحن:</span>
                          <span className="text-[#0D2B55] font-semibold">
                            {order.shippingCost === 0 ? 'مجاني' : `${order.shippingCost} ج.م`}
                          </span>
                        </div>
                        {order.promoCodeUsed && (
                          <div className="flex justify-between text-emerald-700 font-bold">
                            <span>كود ({order.promoCodeUsed}):</span>
                            <span>- {order.discount} ج.م</span>
                          </div>
                        )}
                        {order.marketerName && (
                          <div className="flex justify-between text-[#0D2B55] text-[11px] bg-white px-2 py-1 rounded border border-[#D4AF37]/40">
                            <span>عمولة ({order.marketerName}):</span>
                            <span className="font-bold">{order.marketerCommission || 0} ج.م</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm font-bold text-[#0D2B55] pt-1.5 border-t border-[#0D2B55]/10">
                          <span>الإجمالي للتحصيل:</span>
                          <span className="text-base tabular-nums">{order.total} ج.م</span>
                        </div>

                        <div className="pt-1">
                          <select
                            value={order.status}
                            onChange={(e) => {
                              updateOrderStatus(order.id, e.target.value as OrderStatus);
                              showToast('✓ تم تحديث حالة الطلب');
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-white border border-[#0D2B55]/20 text-[#0D2B55] text-xs font-bold focus:border-[#D4AF37] focus:outline-none"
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

        {/* ==================== TAB 2: PRODUCTS (2-Col on Mobile!) ==================== */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#0D2B55]/10 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0D2B55]">
                    إدارة المنتجات وبروفايل كل منتج
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500">
                    أضف أكثر من صورة، وصف، مكونات، استخدامات، طريقة استخدام، وتحذيرات لكل منتج
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    resetProductForm();
                    setIsAddProductOpen(true);
                  }}
                  className="px-3.5 sm:px-5 py-2.5 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] font-bold text-xs sm:text-sm shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة منتج</span>
                </button>
              </div>

              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 pt-2 border-t border-[#0D2B55]/8">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {STORE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setProdCategoryFilter(cat.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer transition-all ${
                        prodCategoryFilter === cat.id
                          ? 'bg-[#0D2B55] text-[#D4AF37]'
                          : 'bg-[#F8F5EE] text-[#0D2B55]/80 hover:bg-[#E6F0FF]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-64">
                  <input
                    type="text"
                    placeholder="بحث عن منتج..."
                    value={prodSearchQuery}
                    onChange={(e) => setProdSearchQuery(e.target.value)}
                    className="w-full pl-3 pr-9 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-xs text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <Search className="w-3.5 h-3.5 text-[#0D2B55]/50 absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* 2-Column Mobile Grid Matching Storefront! */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {filteredAdminProducts.map((prod) => {
                const isOutOfStock = prod.stock <= 0;
                const discountActive = hasActiveDiscount(prod);
                const discountPct = getDiscountPercent(prod);
                const displayCat = getDisplayCategory(prod);
                const galleryCount = Array.from(
                  new Set([prod.image, ...(prod.images || [])].filter(Boolean))
                ).length;
                const hasProfileMeta = Boolean(
                  prod.ingredients || prod.uses || prod.howToUse || prod.warnings
                );

                return (
                  <div
                    key={prod.id}
                    className={`rounded-2xl bg-white border p-2.5 sm:p-3.5 flex flex-col justify-between space-y-2.5 shadow-sm transition-all ${
                      isOutOfStock ? 'border-red-300 bg-red-50/30' : 'border-[#0D2B55]/10 hover:border-[#D4AF37]/60'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="relative aspect-square rounded-xl overflow-hidden bg-[#F8F5EE] border border-[#0D2B55]/8">
                        <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                        {discountActive && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-[#0D2B55] text-[#D4AF37] text-[9px] sm:text-[10px] font-bold">
                            -{discountPct}%
                          </span>
                        )}
                        {galleryCount > 1 && (
                          <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-black/55 text-white text-[9px] font-medium">
                            {galleryCount} صور
                          </span>
                        )}
                      </div>

                      <div className="text-right space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded bg-[#EEF3FA] text-[#0D2B55] font-semibold truncate">
                            {displayCat}
                          </span>
                          {hasProfileMeta && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#A7C4A0]/25 text-[#3F5D3A] font-semibold shrink-0">
                              بروفايل ✓
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#0D2B55] line-clamp-2 min-h-[2.4em]">
                          {prod.name}
                        </h4>
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          <span className="text-sm sm:text-base font-bold text-[#0D2B55] tabular-nums">
                            {prod.price} ج.م
                          </span>
                          {discountActive && prod.originalPrice && (
                            <span className="text-[10px] sm:text-xs text-slate-400 line-through tabular-nums">
                              {prod.originalPrice}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Stock Stepper */}
                    <div className="p-1.5 sm:p-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/8 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-semibold hidden sm:inline">المخزن:</span>
                      <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() =>
                            updateProduct(prod.id, { stock: Math.max(0, prod.stock - 1) })
                          }
                          className="w-6 h-6 rounded-lg bg-white border border-[#0D2B55]/15 text-[#0D2B55] flex items-center justify-center font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span
                          className={`font-mono font-bold text-xs ${
                            isOutOfStock ? 'text-red-600' : 'text-emerald-700'
                          }`}
                        >
                          {prod.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateProduct(prod.id, { stock: prod.stock + 1 })}
                          className="w-6 h-6 rounded-lg bg-white border border-[#0D2B55]/15 text-[#0D2B55] flex items-center justify-center font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditProduct(prod)}
                        className="flex-1 py-2 rounded-xl bg-[#EEF3FA] hover:bg-[#0D2B55] text-[#0D2B55] hover:text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>تعديل</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`حذف المنتج "${prod.name}"؟`)) {
                            deleteProduct(prod.id);
                            showToast('تم حذف المنتج');
                          }
                        }}
                        className="p-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-500 hover:text-white border border-red-200 cursor-pointer transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: HERO AD BANNERS ==================== */}
        {activeTab === 'banners' && <HeroBannersTab onNotify={showToast} />}

        {/* ==================== TAB 4: SALES / MARKETERS (With Copy!) ==================== */}
        {activeTab === 'promos' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-[#0D2B55]/10 shadow-sm">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0D2B55] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#D4AF37]" />
                  <span>قائمة السيلز والتجار والأكواد</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  اضغط &quot;نسخ لمندوب جديد&quot; على أي بروفايل لنسخ كل الخصومات والعمولات في ثانية واحدة!
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetPromoForm();
                  setIsAddPromoOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] font-bold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة مندوب / كود جديد</span>
              </button>
            </div>

            {promoCodes.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-[#0D2B55]/10 space-y-2">
                <Tag className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-[#0D2B55] text-sm font-bold">لا يوجد مندوبون أو أكواد خصم حالياً</p>
                <p className="text-xs text-slate-500">أضف أول بروفايل مندوب لتحديد نسبه وعمولاته</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {promoCodes.map((code) => {
                  const now = new Date();
                  const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                  const isExpired = Boolean(code.expiryDate && code.expiryDate < localToday);
                  const isLimitReached = code.currentUses >= code.maxUses;
                  const isExpanded = !!expandedPromoIds[code.id];

                  const marketerOrders = orders.filter(
                    (o) =>
                      o.status !== 'cancelled' &&
                      o.promoCodeUsed?.toUpperCase() === code.code.toUpperCase()
                  );
                  const totalSalesByRep = marketerOrders.reduce(
                    (sum, o) => sum + getOrderNetSales(o),
                    0
                  );
                  const totalCommissionsByRep = marketerOrders.reduce(
                    (sum, o) => sum + (o.marketerCommission || 0),
                    0
                  );

                  const cleanPhone = code.marketerPhone.replace(/\s+/g, '').replace(/^0+/, '');
                  const waReportText = encodeURIComponent(
                    `مرحباً ${code.marketerName} 🌸\nتقرير مبيعاتك في Blue Lotus Skincare:\n• كود الخصم: ${code.code}\n• عدد الطلبات: ${code.currentUses}\n• إجمالي المبيعات (بدون الشحن): ${totalSalesByRep} ج.م\n• أرباحك المستحقة: ${totalCommissionsByRep} ج.م`
                  );

                  const rules = code.productRules || [];

                  return (
                    <div
                      key={code.id}
                      className={`p-4 sm:p-5 rounded-2xl bg-white border shadow-sm space-y-3.5 text-right transition-all ${
                        !code.isActive || isExpired || isLimitReached
                          ? 'border-slate-200 opacity-80'
                          : 'border-[#0D2B55]/12 hover:border-[#D4AF37]/60'
                      }`}
                    >
                      {/* Top Row */}
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#0D2B55]/8">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-base sm:text-lg font-bold text-[#0D2B55] px-3 py-1 rounded-xl bg-[#FBF3DC] border border-[#D4AF37]/50">
                            {code.code}
                          </span>
                          {isExpired && (
                            <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200 text-[10px] font-bold">
                              منتهي
                            </span>
                          )}
                          {isLimitReached && (
                            <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-bold">
                              مكتمل
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => updatePromoCode(code.id, { isActive: !code.isActive })}
                          className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                            code.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {code.isActive ? '✓ مفعّل' : 'معطّل'}
                        </button>
                      </div>

                      {/* Marketer Identity */}
                      <div className="flex items-center justify-between gap-2 bg-[#FBF9F5] p-3 rounded-xl border border-[#0D2B55]/8">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-[#0D2B55] text-[#D4AF37] flex items-center justify-center font-bold text-sm shrink-0">
                            {code.marketerName ? code.marketerName.charAt(0) : 'م'}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#0D2B55] truncate">
                              {code.marketerName}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[#D4AF37]" />
                              <span>{code.marketerPhone}</span>
                            </div>
                          </div>
                        </div>

                        {code.marketerPhone && (
                          <a
                            href={`https://wa.me/20${cleanPhone}?text=${waReportText}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 shrink-0"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>تقرير واتساب</span>
                          </a>
                        )}
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 rounded-xl bg-[#EEF3FA]/70">
                          <div className="text-[10px] text-slate-500">الطلبات</div>
                          <div className="text-xs sm:text-sm font-bold text-[#0D2B55] font-mono">
                            {code.currentUses} / {code.maxUses}
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-[#EEF3FA]/70">
                          <div className="text-[10px] text-slate-500">المبيعات (بدون شحن)</div>
                          <div className="text-xs sm:text-sm font-bold text-emerald-700 font-mono">
                            {totalSalesByRep} ج.م
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-[#FBF3DC]/70">
                          <div className="text-[10px] text-slate-500">العمولة</div>
                          <div className="text-xs sm:text-sm font-bold text-[#0D2B55] font-mono">
                            {totalCommissionsByRep} ج.م
                          </div>
                        </div>
                      </div>

                      {/* COPY ACTIONS — The Exact Feature Requested! */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => openCopyPromoToNewRep(code)}
                          className="py-2 px-3 rounded-xl bg-[#FBF3DC] hover:bg-[#D4AF37]/30 text-[#0D2B55] border border-[#D4AF37]/60 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                        >
                          <Copy className="w-3.5 h-3.5 text-[#0D2B55]" />
                          <span>نسخ لمندوب جديد</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyMarketerSheetText(code)}
                          className="py-2 px-3 rounded-xl bg-[#EEF3FA] hover:bg-[#E6F0FF] text-[#0D2B55] border border-[#0D2B55]/15 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                        >
                          <ClipboardCopy className="w-3.5 h-3.5" />
                          <span>نسخ كشف الأسعار</span>
                        </button>
                      </div>

                      {/* Expandable Matrix */}
                      <button
                        type="button"
                        onClick={() => toggleExpandPromo(code.id)}
                        className="w-full py-2 px-3 rounded-xl bg-[#F8F5EE] hover:bg-[#EEF3FA] border border-[#0D2B55]/10 text-[#0D2B55] text-xs font-semibold flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>
                            جدول المنتجات والنسب ({rules.length > 0 ? rules.length : products.length} منتج)
                          </span>
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      {isExpanded && (
                        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                          {rules.length > 0 ? (
                            rules.map((rule) => {
                              const disc =
                                rule.discountType === 'percentage'
                                  ? Math.round((rule.productPrice * (rule.discountValue || 0)) / 100)
                                  : rule.discountValue || 0;
                              const comm =
                                rule.commissionType === 'percentage'
                                  ? Math.round((rule.productPrice * (rule.commissionValue || 0)) / 100)
                                  : rule.commissionValue || 0;

                              return (
                                <div
                                  key={rule.productId}
                                  className={`p-2 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${
                                    rule.isEnabled
                                      ? 'bg-[#FBF9F5] border-[#0D2B55]/10'
                                      : 'bg-slate-50 border-slate-200 opacity-55'
                                  }`}
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="font-semibold text-[#0D2B55] truncate">
                                      {rule.productName}
                                    </div>
                                    <div className="text-[10px] text-slate-400">
                                      السعر: {rule.productPrice} ج.م
                                    </div>
                                  </div>
                                  {rule.isEnabled ? (
                                    <div className="flex items-center gap-3 shrink-0">
                                      <div className="text-left">
                                        <span className="block text-[9px] text-slate-400">خصم</span>
                                        <span className="font-bold text-emerald-700 font-mono">
                                          {rule.discountValue}
                                          {rule.discountType === 'percentage' ? '%' : 'ج'} ({Math.max(0, rule.productPrice - disc)})
                                        </span>
                                      </div>
                                      <div className="text-left">
                                        <span className="block text-[9px] text-slate-400">عمولة</span>
                                        <span className="font-bold text-[#0D2B55] font-mono">
                                          {rule.commissionValue}
                                          {rule.commissionType === 'percentage' ? '%' : 'ج'} ({comm})
                                        </span>
                                      </div>
                                    </div>
                                  ) : (
                                    <span className="text-[10px] text-slate-400">غير مشمول</span>
                                  )}
                                </div>
                              );
                            })
                          ) : (
                            <p className="text-xs text-slate-500 p-2">
                              اضغط &quot;تعديل&quot; لتخصيص جدول المنتجات لهذا المندوب.
                            </p>
                          )}
                        </div>
                      )}

                      {/* Footer Actions */}
                      <div className="flex items-center gap-2 pt-2 border-t border-[#0D2B55]/8">
                        <button
                          type="button"
                          onClick={() => openEditPromo(code)}
                          className="flex-1 py-2 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>تعديل البروفايل والنسب</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`حذف كود "${code.marketerName} (${code.code})"؟`)) {
                              deletePromoCode(code.id);
                              showToast('تم حذف البروفايل');
                            }
                          }}
                          className="p-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-500 hover:text-white border border-red-200 cursor-pointer transition-colors"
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

        {/* ==================== TAB 5: ANALYTICS ==================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                  <span>إجمالي المبيعات</span>
                  <DollarSign className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <p className="text-xl sm:text-3xl font-bold text-[#0D2B55] mt-2 tabular-nums">
                  {totalSales} <span className="text-xs font-medium text-slate-400">ج.م</span>
                </p>
                <p className="text-[10.5px] text-slate-400 mt-1">بدون مصاريف الشحن</p>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                  <span>إجمالي الطلبات</span>
                  <ShoppingBag className="w-4 h-4 text-[#0D2B55]" />
                </div>
                <p className="text-xl sm:text-3xl font-bold text-[#0D2B55] mt-2 tabular-nums">
                  {orders.length}
                </p>
                <p className="text-[11px] text-emerald-700 mt-1 font-medium">
                  {deliveredOrdersCount} تم تسليمها
                </p>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                  <span>بانتظار التأكيد</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-xl sm:text-3xl font-bold text-amber-700 mt-2 tabular-nums">
                  {pendingOrdersCount}
                </p>
              </div>
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                  <span>عمولات مستحقة</span>
                  <Users className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-xl sm:text-3xl font-bold text-emerald-700 mt-2 tabular-nums">
                  {totalCommissionsOwed} <span className="text-xs font-medium text-slate-400">ج.م</span>
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-6 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm space-y-4">
              <h3 className="text-sm sm:text-base font-bold text-[#0D2B55] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#D4AF37]" />
                <span>أداء السيلز والمسوقين</span>
              </h3>
              {promoCodes.length === 0 ? (
                <p className="text-slate-400 text-xs text-center py-6">لا يوجد مندوبون حالياً</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="border-b border-[#0D2B55]/10 text-slate-500">
                        <th className="py-2.5 px-3">الاسم</th>
                        <th className="py-2.5 px-3">الكود</th>
                        <th className="py-2.5 px-3">الاستخدامات</th>
                        <th className="py-2.5 px-3">إجمالي المبيعات (بدون الشحن)</th>
                        <th className="py-2.5 px-3">العمولة المكتسبة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0D2B55]/6">
                      {promoCodes.map((code) => {
                        const repOrders = orders.filter(
                          (o) =>
                            o.status !== 'cancelled' &&
                            o.promoCodeUsed?.toUpperCase() === code.code.toUpperCase()
                        );
                        const repSales = repOrders.reduce((s, o) => s + getOrderNetSales(o), 0);
                        const repComm = repOrders.reduce((s, o) => s + (o.marketerCommission || 0), 0);
                        return (
                          <tr key={code.id} className="hover:bg-[#FBF9F5]">
                            <td className="py-3 px-3 font-bold text-[#0D2B55]">{code.marketerName}</td>
                            <td className="py-3 px-3 font-mono font-bold text-[#0D2B55]">{code.code}</td>
                            <td className="py-3 px-3 font-mono">
                              {code.currentUses} / {code.maxUses}
                            </td>
                            <td className="py-3 px-3 font-bold text-[#0D2B55] font-mono">
                              {repSales} ج.م
                            </td>
                            <td className="py-3 px-3 font-bold text-emerald-700 font-mono">
                              {repComm} ج.م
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

        {/* ==================== TAB 6: SHIPPING ==================== */}
        {activeTab === 'shipping' && (
          <div className="space-y-5">
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#0D2B55]">حد الشحن المجاني</h3>
                <p className="text-xs text-slate-500">
                  عند تجاوز مشتريات العميل هذا المبلغ يحصل على شحن مجاني تلقائياً
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={freeShippingThreshold}
                  onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
                  className="w-28 px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] font-mono font-bold text-center text-base focus:border-[#D4AF37] focus:outline-none"
                />
                <span className="text-xs font-bold text-slate-500">ج.م</span>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-[#0D2B55]">
                تسعيرة الشحن لـ 27 محافظة:
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {governorates.map((gov) => (
                  <div
                    key={gov.id}
                    className="p-2.5 sm:p-3 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/10 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0D2B55] truncate">{gov.nameAr}</p>
                      <p className="text-[10px] text-slate-400 truncate">{gov.nameEn}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        value={gov.cost}
                        onChange={(e) => updateGovernorateCost(gov.id, Number(e.target.value))}
                        className="w-14 px-1.5 py-1 rounded-lg bg-white border border-[#0D2B55]/20 text-[#0D2B55] text-xs font-mono font-bold text-center focus:border-[#D4AF37] focus:outline-none"
                      />
                      <span className="text-[10px] text-slate-500">ج</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 7: SETTINGS ==================== */}
        {activeTab === 'settings' && (
          <div className="space-y-5">
            {/* WhatsApp */}
            <div className="p-4 sm:p-6 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-[#0D2B55]">
                    رقم الواتساب الرسمي لخدمة العملاء
                  </h4>
                  <p className="text-xs text-slate-500">
                    يظهر في الزر العائم وأسفل الموقع (Footer)
                  </p>
                </div>
              </div>

              {whatsAppSavedSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>تم حفظ وتحديث رقم الواتساب الرسمي بنجاح!</span>
                </div>
              )}

              <form onSubmit={handleSaveWhatsApp} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="tel"
                  required
                  value={tempWhatsApp}
                  onChange={(e) => setTempWhatsApp(e.target.value)}
                  placeholder="01012345678"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] font-mono font-bold text-left focus:border-[#D4AF37] focus:outline-none"
                  dir="ltr"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ الرقم</span>
                </button>
              </form>
            </div>

            {/* Social Media Links */}
            <div className="p-4 sm:p-6 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FBF3DC] text-[#0D2B55] border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-[#0D2B55]">
                    حسابات السوشيال ميديا
                  </h4>
                  <p className="text-xs text-slate-500">تظهر كأيقونات في أسفل المتجر</p>
                </div>
              </div>

              <form onSubmit={handleAddSocial} className="p-3.5 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/10 space-y-2.5">
                {socialError && (
                  <p className="text-xs text-red-600 font-semibold">{socialError}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={newSocialPlatform}
                    onChange={(e) => setNewSocialPlatform(e.target.value as SocialPlatform)}
                    className="px-3 py-2 rounded-xl bg-white border border-[#0D2B55]/20 text-[#0D2B55] text-xs font-semibold focus:border-[#D4AF37] focus:outline-none"
                  >
                    {Object.entries(platformDisplayNames).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newSocialUrl}
                    onChange={(e) => setNewSocialUrl(e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="px-3 py-2 rounded-xl bg-white border border-[#0D2B55]/20 text-[#0D2B55] text-xs text-left focus:border-[#D4AF37] focus:outline-none"
                    dir="ltr"
                  />
                  <button
                    type="submit"
                    className="py-2 rounded-xl bg-[#0D2B55] text-white hover:text-[#D4AF37] text-xs font-bold cursor-pointer"
                  >
                    + إضافة الرابط
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {storeSettings.socialLinks.map((link) => (
                  <div
                    key={link.id}
                    className="p-3 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/10 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Globe className="w-4 h-4 text-[#D4AF37] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0D2B55]">
                          {platformDisplayNames[link.platform] || link.platform}
                        </div>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-slate-500 hover:text-[#0D2B55] truncate block text-left"
                          dir="ltr"
                        >
                          {link.url}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-white border border-[#0D2B55]/15 text-[#0D2B55]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('حذف الرابط؟')) {
                            deleteSocialLink(link.id);
                            showToast('تم حذف الرابط');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-red-50 text-red-500 border border-red-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Supabase Cloud Settings */}
            <div className="p-4 sm:p-6 rounded-2xl bg-white border border-[#0D2B55]/10 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF3FA] text-[#0D2B55] flex items-center justify-center shrink-0">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-[#0D2B55]">
                      ربط قاعدة بيانات Supabase السحابية
                    </h4>
                    <p className="text-xs text-slate-500">
                      مزامنة لحظية للمنتجات والصور والأوردرات والبنرات بين كل الأجهزة
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto ${
                    isCloudConnected
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {isCloudConnected ? '● متصل سحابياً' : 'تخزين محلي'}
                </span>
              </div>

              {supabaseTestMsg && (
                <div
                  className={`p-3 rounded-xl border text-xs font-semibold ${
                    supabaseTestMsg.success
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {supabaseTestMsg.text}
                </div>
              )}

              <form onSubmit={handleConnectSupabase} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="url"
                    required
                    placeholder="https://xyz.supabase.co"
                    value={supabaseUrlInput}
                    onChange={(e) => setSupabaseUrlInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] font-mono text-left focus:border-[#D4AF37] focus:outline-none"
                    dir="ltr"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Supabase Publishable / Anon Key"
                    value={supabaseKeyInput}
                    onChange={(e) => setSupabaseKeyInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] font-mono text-left focus:border-[#D4AF37] focus:outline-none"
                    dir="ltr"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={isTestingSupabase}
                    className="px-5 py-2.5 rounded-xl bg-[#0D2B55] text-white hover:text-[#D4AF37] font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isTestingSupabase ? 'جاري الفحص...' : 'اختبار وحفظ الاتصال'}
                  </button>
                  {isCloudConnected && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('فصل الربط السحابي؟')) {
                          disconnectSupabase();
                          setSupabaseTestMsg({ success: false, text: 'تم الفصل.' });
                        }
                      }}
                      className="px-4 py-2.5 rounded-xl bg-red-50 text-red-600 border border-red-200 font-semibold cursor-pointer"
                    >
                      فصل الربط
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* ==================== MODAL: CHANGE PASSWORD ==================== */}
      {isChangePwdOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsChangePwdOpen(false);
          }}
          className="fixed inset-0 z-50 bg-[#0D2B55]/55 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="animate-modal-in w-full max-w-sm bg-white border border-[#0D2B55]/15 rounded-3xl p-6 shadow-2xl space-y-4 text-center">
            <h3 className="text-base font-bold text-[#0D2B55]">تغيير كلمة مرور الإدارة</h3>
            {pwdChangedSuccess ? (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                ✓ تم تحديث كلمة المرور بنجاح!
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newPassword.trim()) return;
                  changeAdminPassword(newPassword);
                  setPwdChangedSuccess(true);
                  setTimeout(() => {
                    setPwdChangedSuccess(false);
                    setIsChangePwdOpen(false);
                    setNewPassword('');
                  }, 1500);
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="كلمة المرور الجديدة"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-center font-mono text-sm text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsChangePwdOpen(false)}
                    className="w-1/3 py-2.5 rounded-xl bg-slate-100 text-[#0D2B55] text-xs font-semibold cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-[#0D2B55] text-white hover:text-[#D4AF37] text-xs font-bold cursor-pointer"
                  >
                    حفظ
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT PRODUCT (With Gallery & Full Profile!) ==================== */}
      {isAddProductOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddProductOpen(false);
          }}
          className="fixed inset-0 z-50 bg-[#0D2B55]/55 backdrop-blur-md flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
        >
          <div className="animate-modal-in relative w-full max-w-2xl bg-[#FBF9F5] border border-[#0D2B55]/15 rounded-2xl sm:rounded-3xl shadow-2xl my-2 sm:my-6 max-h-[94vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-4 bg-white border-b border-[#0D2B55]/10 shrink-0 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0D2B55]">
                    {editingProduct ? 'تعديل المنتج وبروفايله الكامل' : 'إضافة منتج جديد'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    يمكنك رفع أكثر من صورة وإضافة المكونات والاستخدامات وطريقة الاستخدام والتحذيرات
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-[#0D2B55] hover:bg-[#F8F5EE] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Section Tabs */}
              <div className="grid grid-cols-2 gap-1.5 bg-[#F8F5EE] p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setProductModalTab('basic')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    productModalTab === 'basic'
                      ? 'bg-[#0D2B55] text-white shadow-sm'
                      : 'text-[#0D2B55]/75 hover:bg-white'
                  }`}
                >
                  1. البيانات، الصور، والسعر
                </button>
                <button
                  type="button"
                  onClick={() => setProductModalTab('profile')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    productModalTab === 'profile'
                      ? 'bg-[#0D2B55] text-white shadow-sm'
                      : 'text-[#0D2B55]/75 hover:bg-white'
                  }`}
                >
                  2. الوصف، الاستخدامات، والتحذير
                </button>
              </div>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-right text-xs"
            >
              {productModalTab === 'basic' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#0D2B55] font-bold mb-1">اسم المنتج *</label>
                      <input
                        type="text"
                        required
                        value={newProdName}
                        onChange={(e) => setNewProdName(e.target.value)}
                        placeholder="مثال: Moisturizing Cream 30ml"
                        className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[#0D2B55] font-bold mb-1">
                        الاسم الفرعي / الإنجليزي (اختياري)
                      </label>
                      <input
                        type="text"
                        value={newProdNameEn}
                        onChange={(e) => setNewProdNameEn(e.target.value)}
                        placeholder="With Cica & Panthenol"
                        className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#0D2B55]/15 text-[#0D2B55] text-left focus:border-[#D4AF37] focus:outline-none"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#0D2B55] font-bold mb-1">التصنيف *</label>
                      <select
                        value={newProdCategory}
                        onChange={(e) => setNewProdCategory(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#0D2B55]/15 text-[#0D2B55] font-semibold focus:border-[#D4AF37] focus:outline-none"
                      >
                        {ADMIN_PRODUCT_CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[#0D2B55] font-bold mb-1">الكمية بالمخزن *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={newProdStock}
                        onChange={(e) => setNewProdStock(Number(e.target.value))}
                        className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#0D2B55]/15 text-[#0D2B55] font-bold focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Price & Optional Discount */}
                  <div className="p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10 space-y-2.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[#0D2B55] font-bold mb-1">
                          سعر البيع النهائي (ج.م) *
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={newProdPrice}
                          onChange={(e) => setNewProdPrice(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] font-bold focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-[#0D2B55] font-bold">
                            السعر قبل الخصم
                          </label>
                          {newProdOriginalPrice && (
                            <button
                              type="button"
                              onClick={() => setNewProdOriginalPrice('')}
                              className="text-[11px] text-red-600 hover:underline font-bold cursor-pointer"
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
                          className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>

                    {(() => {
                      const orig = newProdOriginalPrice.trim() ? Number(newProdOriginalPrice) : 0;
                      const sell = Number(newProdPrice);
                      if (orig > sell && sell > 0) {
                        const pct = Math.round(((orig - sell) / orig) * 100);
                        return (
                          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center justify-between">
                            <span>
                              ✓ خصم المنصة مُفعّل: خصم {pct}% (توفير {orig - sell} ج.م)
                            </span>
                            <button
                              type="button"
                              onClick={() => setNewProdOriginalPrice('')}
                              className="px-2 py-0.5 rounded bg-red-100 text-red-700 cursor-pointer"
                            >
                              شيل الخصم
                            </button>
                          </div>
                        );
                      }
                      if (orig > 0 && orig <= sell) {
                        return (
                          <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold">
                            ⚠️ اجعل &quot;السعر قبل الخصم&quot; أكبر من &quot;سعر البيع&quot; لتفعيل الخصم.
                          </div>
                        );
                      }
                      return (
                        <p className="text-[11px] text-slate-400">
                          بدون خصم مباشر — ويظل خصم البرومو كود شغالاً عند إتمام الطلب.
                        </p>
                      );
                    })()}
                  </div>

                  {/* MULTI-IMAGE GALLERY MANAGER */}
                  <div className="p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0D2B55] flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
                        <span>صور المنتج ({newProdImages.length}) — يمكنك إضافة أكثر من صورة</span>
                      </span>
                    </div>

                    {newProdImages.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {newProdImages.map((imgUrl, idx) => (
                          <div
                            key={`${imgUrl.slice(0, 30)}-${idx}`}
                            className={`relative aspect-square rounded-xl overflow-hidden border-2 bg-[#F8F5EE] group ${
                              idx === 0 ? 'border-[#D4AF37]' : 'border-[#0D2B55]/10'
                            }`}
                          >
                            <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                            {idx === 0 && (
                              <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-[#0D2B55] text-[#D4AF37] text-[9px] font-bold flex items-center gap-0.5">
                                <Star className="w-2.5 h-2.5 fill-[#D4AF37]" />
                                رئيسية
                              </span>
                            )}
                            <div className="absolute inset-x-0 bottom-0 p-1 bg-black/55 flex items-center justify-between gap-1">
                              {idx > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => handleMakeCoverImage(idx)}
                                  className="text-[9px] text-white font-bold px-1.5 py-0.5 rounded bg-[#0D2B55]/90 cursor-pointer"
                                >
                                  اجعلها رئيسية
                                </button>
                              ) : (
                                <span />
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveProductImage(idx)}
                                className="p-0.5 rounded bg-red-600 text-white cursor-pointer"
                                title="حذف الصورة"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <label className="flex flex-col items-center justify-center p-3.5 border-2 border-dashed border-[#0D2B55]/20 hover:border-[#D4AF37] rounded-xl bg-[#FBF9F5] cursor-pointer transition-colors">
                      <Upload className="w-5 h-5 text-[#0D2B55] mb-1" />
                      <span className="font-bold text-[#0D2B55]">
                        {isUploadingProdImg
                          ? 'جاري ضغط وإضافة الصور...'
                          : 'اضغط لاختيار صورة أو عدة صور معاً'}
                      </span>
                      <span className="text-[10px] text-slate-400 mt-0.5">
                        يتم ضغط الصور تلقائياً للسرعة والمزامنة السحابية
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleProductImagesUpload}
                        className="hidden"
                      />
                    </label>

                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={newImageUrlInput}
                        onChange={(e) => setNewImageUrlInput(e.target.value)}
                        placeholder="أو أضف رابط صورة (URL)..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] text-left focus:border-[#D4AF37] focus:outline-none"
                        dir="ltr"
                      />
                      <button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="px-3.5 py-2 rounded-xl bg-[#EEF3FA] hover:bg-[#0D2B55] text-[#0D2B55] hover:text-white font-bold cursor-pointer transition-colors"
                      >
                        + إضافة
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10 space-y-1.5">
                    <label className="font-bold text-[#0D2B55] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>وصف المنتج *</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={newProdDesc}
                      onChange={(e) => setNewProdDesc(e.target.value)}
                      placeholder="وصف واضح ومختصر لمميزات المنتج..."
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#A7C4A0]/50 space-y-1.5">
                    <label className="font-bold text-[#3F5D3A] flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5 text-[#5F7D59]" />
                      <span>المكونات الفعالة (Ingredients)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={newProdIngredients}
                      onChange={(e) => setNewProdIngredients(e.target.value)}
                      placeholder="مثال: Alpha Arbutin 2%, Niacinamide 5%, Cica, Panthenol, خلاصة زهرة اللوتس..."
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#A7C4A0]/40 text-[#0D2B55] focus:border-[#5F7D59] focus:outline-none"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10 space-y-1.5">
                    <label className="font-bold text-[#0D2B55] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>الاستخدامات والفوائد (المستخدمات)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={newProdUses}
                      onChange={(e) => setNewProdUses(e.target.value)}
                      placeholder="مثال: ترطيب عميق للبشرة الجافة، تهدئة الاحمرار، تهيئة البشرة قبل الميكب..."
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#0D2B55]/10 space-y-1.5">
                    <label className="font-bold text-[#0D2B55] flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5 text-[#0D2B55]" />
                      <span>طريقة الاستخدام</span>
                    </label>
                    <textarea
                      rows={2}
                      value={newProdHowToUse}
                      onChange={(e) => setNewProdHowToUse(e.target.value)}
                      placeholder="مثال: يُوضع صباحاً ومساءً على بشرة نظيفة وجافة مع تدليك لطيف..."
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/15 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                    <label className="font-bold text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>تحذيرات وإرشادات الأمان</span>
                    </label>
                    <textarea
                      rows={2}
                      value={newProdWarnings}
                      onChange={(e) => setNewProdWarnings(e.target.value)}
                      placeholder="مثال: للاستخدام الخارجي فقط. يُتجنب ملامسة العينين..."
                      className="w-full px-3 py-2 rounded-xl bg-white border border-amber-200 text-[#0D2B55] focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Sticky Footer */}
              <div className="flex gap-2 pt-3 border-t border-[#0D2B55]/10">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="w-1/3 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0D2B55] font-semibold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isUploadingProdImg}
                  className="flex-1 py-3 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] font-bold shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ المنتج</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT / COPY PROMO & SALES PROFILE ==================== */}
      {isAddPromoOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddPromoOpen(false);
          }}
          className="fixed inset-0 z-50 bg-[#0D2B55]/55 backdrop-blur-md flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
        >
          <div className="animate-modal-in relative w-full max-w-3xl bg-[#FBF9F5] border border-[#0D2B55]/15 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl my-2 sm:my-6 max-h-[94vh] flex flex-col">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#0D2B55]/10 mb-4 shrink-0">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0D2B55] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#D4AF37]" />
                  <span>
                    {editingPromo
                      ? 'تعديل بروفايل المندوب وجدول المنتجات'
                      : 'إنشاء بروفايل مندوب / سيلز جديد'}
                  </span>
                </h3>
                {copiedFromLabel && (
                  <p className="text-[11px] text-emerald-700 font-bold mt-0.5">
                    ✓ تم نسخ جدول الخصومات والعمولات من: {copiedFromLabel} — أدخل فقط بيانات المندوب الجديد!
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsAddPromoOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-[#0D2B55] hover:bg-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSavePromoCode}
              className="space-y-4 text-right text-xs overflow-y-auto pr-0.5"
            >
              {/* 1-Click Copy Rules Selector */}
              {!editingPromo && promoCodes.length > 0 && (
                <div className="p-3 rounded-2xl bg-[#FBF3DC]/70 border border-[#D4AF37]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="font-bold text-[#0D2B55] flex items-center gap-1.5">
                    <Copy className="w-4 h-4 text-[#0D2B55]" />
                    <span>انسخ الخصومات والعمولات من مندوب حالي:</span>
                  </span>
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) handleCopyRulesFromDropdown(e.target.value);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#D4AF37]/60 text-[#0D2B55] font-semibold focus:outline-none"
                  >
                    <option value="">اختر مندوباً للنسخ منه...</option>
                    {promoCodes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.marketerName} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Basic Rep Data */}
              <div className="bg-white p-4 rounded-2xl border border-[#0D2B55]/10 space-y-3">
                <div className="text-xs font-bold text-[#0D2B55] pb-1.5 border-b border-[#0D2B55]/8">
                  1. بيانات المندوب / الكود
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[#0D2B55] font-bold mb-1">كود الخصم *</label>
                    <input
                      type="text"
                      required
                      value={newCodeStr}
                      onChange={(e) => setNewCodeStr(e.target.value.toUpperCase())}
                      placeholder="مثال: SARA15"
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] font-mono font-bold uppercase focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#0D2B55] font-bold mb-1">اسم المندوب *</label>
                    <input
                      type="text"
                      required
                      value={newCodeMarketer}
                      onChange={(e) => setNewCodeMarketer(e.target.value)}
                      placeholder="مثال: سارة أحمد"
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#0D2B55] font-bold mb-1">رقم الهاتف *</label>
                    <input
                      type="tel"
                      required
                      value={newCodePhone}
                      onChange={(e) => setNewCodePhone(e.target.value)}
                      placeholder="010xxxxxxxx"
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] font-mono text-left focus:border-[#D4AF37] focus:outline-none"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#0D2B55] font-bold mb-1">الحد الأقصى للاستخدام *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newCodeMaxUses}
                      onChange={(e) => setNewCodeMaxUses(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#0D2B55] font-bold mb-1">تاريخ الانتهاء *</label>
                    <input
                      type="date"
                      required
                      value={newCodeExpiry}
                      onChange={(e) => setNewCodeExpiry(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#0D2B55]/20 text-[#0D2B55] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Matrix Section */}
              <div className="bg-white p-4 rounded-2xl border border-[#0D2B55]/10 space-y-3">
                <div className="text-xs font-bold text-[#0D2B55] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#D4AF37]" />
                  <span>2. جدول المنتجات والنسب (خصم العميل وعمولة المندوب لكل منتج)</span>
                </div>

                {/* Quick Fill */}
                <div className="p-3 rounded-xl bg-[#EEF3FA]/70 border border-[#0D2B55]/10 space-y-2">
                  <div className="text-[11px] font-bold text-[#0D2B55]">
                    تطبيق سريع لنسبة موحدة على الكل:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    <div className="sm:col-span-2 flex gap-1">
                      <input
                        type="number"
                        min={0}
                        value={quickCustomerDiscountValue}
                        onChange={(e) => setQuickCustomerDiscountValue(Number(e.target.value))}
                        className="w-1/2 px-2 py-1.5 rounded-lg bg-white border border-[#0D2B55]/15 text-emerald-700 font-bold text-center"
                      />
                      <select
                        value={quickCustomerDiscountType}
                        onChange={(e) =>
                          setQuickCustomerDiscountType(e.target.value as 'percentage' | 'fixed')
                        }
                        className="w-1/2 px-1 py-1.5 rounded-lg bg-white border border-[#0D2B55]/15 text-[#0D2B55] text-center"
                      >
                        <option value="percentage">خصم %</option>
                        <option value="fixed">خصم ج.م</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex gap-1">
                      <input
                        type="number"
                        min={0}
                        value={quickMarketerCommissionValue}
                        onChange={(e) => setQuickMarketerCommissionValue(Number(e.target.value))}
                        className="w-1/2 px-2 py-1.5 rounded-lg bg-white border border-[#0D2B55]/15 text-[#0D2B55] font-bold text-center"
                      />
                      <select
                        value={quickMarketerCommissionType}
                        onChange={(e) =>
                          setQuickMarketerCommissionType(e.target.value as 'percentage' | 'fixed')
                        }
                        className="w-1/2 px-1 py-1.5 rounded-lg bg-white border border-[#0D2B55]/15 text-[#0D2B55] text-center"
                      >
                        <option value="percentage">عمولة %</option>
                        <option value="fixed">عمولة ج.م</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyQuickRulesToAll}
                      className="sm:col-span-1 py-1.5 px-2 rounded-lg bg-[#0D2B55] text-[#D4AF37] font-bold cursor-pointer"
                    >
                      تطبيق
                    </button>
                  </div>
                </div>

                {/* Product Rules List */}
                <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                  {newCodeProductRules.map((rule) => {
                    const matched = products.find((p) => p.id === rule.productId);
                    const prodPrice = matched?.price || rule.productPrice;
                    const discAmt =
                      rule.discountType === 'percentage'
                        ? Math.round((prodPrice * (rule.discountValue || 0)) / 100)
                        : rule.discountValue || 0;
                    const commAmt =
                      rule.commissionType === 'percentage'
                        ? Math.round((prodPrice * (rule.commissionValue || 0)) / 100)
                        : rule.commissionValue || 0;

                    return (
                      <div
                        key={rule.productId}
                        className={`p-2.5 rounded-xl border transition-all ${
                          rule.isEnabled
                            ? 'bg-[#FBF9F5] border-[#0D2B55]/12'
                            : 'bg-slate-50 border-slate-200 opacity-55'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 sm:w-2/5 min-w-0">
                            <input
                              type="checkbox"
                              checked={rule.isEnabled}
                              onChange={(e) =>
                                handleUpdateProductRule(rule.productId, {
                                  isEnabled: e.target.checked,
                                })
                              }
                              className="w-4 h-4 accent-[#0D2B55] shrink-0 cursor-pointer"
                            />
                            {matched?.image && (
                              <img
                                src={matched.image}
                                alt=""
                                className="w-9 h-9 rounded-lg object-cover border border-[#0D2B55]/10 shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="font-bold text-[#0D2B55] truncate text-xs">
                                {rule.productName}
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono">
                                {prodPrice} ج.م
                              </div>
                            </div>
                          </div>

                          {rule.isEnabled ? (
                            <div className="grid grid-cols-2 gap-2 sm:w-3/5">
                              <div className="p-2 rounded-lg bg-white border border-emerald-200 space-y-1">
                                <div className="flex justify-between text-[10px]">
                                  <span className="text-emerald-700 font-bold">خصم العميل</span>
                                  <span className="text-slate-400 font-mono">
                                    {Math.max(0, prodPrice - discAmt)}ج
                                  </span>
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
                                    className="w-1/2 px-1 py-1 rounded bg-[#FBF9F5] border border-emerald-200 text-emerald-700 font-bold text-center text-xs"
                                  />
                                  <select
                                    value={rule.discountType}
                                    onChange={(e) =>
                                      handleUpdateProductRule(rule.productId, {
                                        discountType: e.target.value as 'percentage' | 'fixed',
                                      })
                                    }
                                    className="w-1/2 px-1 py-1 rounded bg-[#FBF9F5] border border-emerald-200 text-[#0D2B55] text-xs text-center"
                                  >
                                    <option value="percentage">%</option>
                                    <option value="fixed">ج.م</option>
                                  </select>
                                </div>
                              </div>

                              <div className="p-2 rounded-lg bg-white border border-[#D4AF37]/40 space-y-1">
                                <div className="flex justify-between text-[10px]">
                                  <span className="text-[#0D2B55] font-bold">عمولة المندوب</span>
                                  <span className="text-slate-400 font-mono">{commAmt}ج</span>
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
                                    className="w-1/2 px-1 py-1 rounded bg-[#FBF9F5] border border-[#D4AF37]/40 text-[#0D2B55] font-bold text-center text-xs"
                                  />
                                  <select
                                    value={rule.commissionType}
                                    onChange={(e) =>
                                      handleUpdateProductRule(rule.productId, {
                                        commissionType: e.target.value as 'percentage' | 'fixed',
                                      })
                                    }
                                    className="w-1/2 px-1 py-1 rounded bg-[#FBF9F5] border border-[#D4AF37]/40 text-[#0D2B55] text-xs text-center"
                                  >
                                    <option value="percentage">%</option>
                                    <option value="fixed">ج.م</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 sm:w-3/5 text-center">
                              غير مشمول في هذا الكود
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddPromoOpen(false)}
                  className="w-1/3 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0D2B55] font-semibold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-[#0D2B55] hover:bg-[#091F3D] text-white hover:text-[#D4AF37] font-bold shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ بروفايل المندوب</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
