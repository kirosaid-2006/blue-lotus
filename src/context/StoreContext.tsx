'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  Product,
  ProductProfileMeta,
  HeroBanner,
  PromoCode,
  Order,
  OrderStatus,
  GovernorateShipping,
  StoreSettings,
  SocialLink,
  SocialPlatform,
  PromoTargetType,
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_PROMO_CODES,
  INITIAL_ORDERS,
  INITIAL_GOVERNORATES,
  INITIAL_SETTINGS,
  INITIAL_HERO_BANNERS,
} from '../data/initialData';
import { getSupabaseClient, isSupabaseConfigured, resetSupabaseClient } from '../lib/supabase';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface ValidationResult {
  valid: boolean;
  discountAmount: number;
  commissionAmount?: number;
  promoCode?: PromoCode;
  message?: string;
}

interface StoreContextType {
  products: Product[];
  promoCodes: PromoCode[];
  orders: Order[];
  myOrders: Order[];
  rememberMyOrder: (orderId: string) => void;
  activeTrackingOrderId: string | null;
  setActiveTrackingOrderId: (id: string | null) => void;
  governorates: GovernorateShipping[];
  freeShippingThreshold: number;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  currentView: 'store' | 'admin' | 'tracking';
  setCurrentView: (view: 'store' | 'admin' | 'tracking') => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedProduct: Product | null;

  // Hero Banners (Ads Carousel)
  heroBanners: HeroBanner[];
  addHeroBanner: (banner: Omit<HeroBanner, 'id' | 'order'>) => void;
  updateHeroBanner: (id: string, updates: Partial<HeroBanner>) => void;
  deleteHeroBanner: (id: string) => void;
  moveHeroBanner: (id: string, direction: 'up' | 'down') => void;
  resetHeroBanners: () => void;
  
  // Cloud Database (Supabase) Sync
  isCloudConnected: boolean;
  saveSupabaseConfig: (url: string, key: string) => Promise<boolean>;
  disconnectSupabase: () => void;

  // Store Settings (WhatsApp & Social Links)
  storeSettings: StoreSettings;
  updateOfficialWhatsApp: (newNumber: string) => void;
  addSocialLink: (link: Omit<SocialLink, 'id'>) => void;
  updateSocialLink: (id: string, updates: Partial<SocialLink>) => void;
  deleteSocialLink: (id: string) => void;

  // Admin Auth
  isAdminLoggedIn: boolean;
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;
  changeAdminPassword: (newPassword: string) => void;
  clearAllOrders: () => void;

  // Cart Actions
  addToCart: (product: Product, quantity?: number) => boolean;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartSubtotal: () => number;

  // Products CRUD
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Promo Codes CRUD & Validation
  addPromoCode: (code: Omit<PromoCode, 'id' | 'currentUses' | 'createdAt'>) => void;
  updatePromoCode: (id: string, updates: Partial<PromoCode>) => void;
  deletePromoCode: (id: string) => void;
  refreshPromoCodes: () => Promise<PromoCode[]>;
  validatePromoCode: (
    codeStr: string,
    subtotal: number,
    items?: CartItem[],
    overridePromoCodes?: PromoCode[]
  ) => ValidationResult;

  // Orders CRUD
  createOrder: (orderData: {
    customerName: string;
    customerPhone: string;
    customerWhatsapp?: string;
    governorate: string;
    address: string;
    notes?: string;
    promoCodeUsed?: string;
  }) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  deleteOrder: (orderId: string) => void;

  // Shipping
  updateGovernorateCost: (id: string, newCost: number) => void;
  setFreeShippingThreshold: (val: number) => void;

  // WhatsApp generator
  generateWhatsAppLink: (order: Order) => string;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PRODUCTS: 'blue_lotus_products_v4',
  PRODUCT_PROFILES: 'blue_lotus_product_profiles_v1',
  HERO_BANNERS: 'blue_lotus_hero_banners_v1',
  PROMO_CODES: 'blue_lotus_promo_codes_v4',
  ORDERS: 'blue_lotus_orders_v4',
  MY_ORDER_IDS: 'blue_lotus_my_order_ids_v1',
  GOVERNORATES: 'blue_lotus_governorates_v4',
  CART: 'blue_lotus_cart_v4',
  SETTINGS: 'blue_lotus_settings_v4',
  ADMIN_PASSWORD: 'blue_lotus_admin_pwd_v4',
  ADMIN_LOGGED_IN: 'blue_lotus_admin_auth_v4',
};

const normalizePromoCode = (raw: string): string => {
  if (!raw) return '';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  return raw
    .replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)))
    .replace(/[\s\u200B-\u200D\uFEFF]/g, '')
    .toUpperCase();
};

const getLocalTodayDate = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const safeLocalStorageSet = (key: string, value: string) => {
  try {
    // Never blow up iOS Safari's 5MB UTF-16 quota with huge base64 image payloads
    if (value.length > 400_000) {
      localStorage.removeItem(key);
      return;
    }
    localStorage.setItem(key, value);
  } catch {
    try {
      localStorage.removeItem(STORAGE_KEYS.PRODUCT_PROFILES);
      localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
      if (value.length <= 400_000) {
        localStorage.setItem(key, value);
      }
    } catch {
      // Ignore quota/privacy errors in restricted mobile browsers
    }
  }
};

const mergeProfileIntoProduct = (
  prod: Product,
  profiles: Record<string, ProductProfileMeta>
): Product => {
  const meta = profiles[prod.id];
  if (!meta) return prod;
  return {
    ...prod,
    images: Array.isArray(meta.images) ? meta.images : prod.images,
    ingredients: meta.ingredients ?? prod.ingredients,
    uses: meta.uses ?? prod.uses,
    howToUse: meta.howToUse ?? prod.howToUse,
    warnings: meta.warnings ?? prod.warnings,
  };
};

const profilesArrayToMap = (arr: any): Record<string, ProductProfileMeta> => {
  const map: Record<string, ProductProfileMeta> = {};
  if (Array.isArray(arr)) {
    for (const item of arr) {
      if (item && typeof item === 'object' && item.productId) {
        map[item.productId] = {
          productId: item.productId,
          images: Array.isArray(item.images) ? item.images : [],
          ingredients: typeof item.ingredients === 'string' ? item.ingredients : '',
          uses: typeof item.uses === 'string' ? item.uses : '',
          howToUse: typeof item.howToUse === 'string' ? item.howToUse : '',
          warnings: typeof item.warnings === 'string' ? item.warnings : '',
        };
      }
    }
  }
  return map;
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [productProfiles, setProductProfiles] = useState<Record<string, ProductProfileMeta>>({});
  const productProfilesRef = useRef<Record<string, ProductProfileMeta>>({});
  const [heroBanners, setHeroBanners] = useState<HeroBanner[]>(INITIAL_HERO_BANNERS);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(INITIAL_PROMO_CODES);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [myOrderIds, setMyOrderIds] = useState<string[]>([]);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<string | null>(null);
  const [governorates, setGovernorates] = useState<GovernorateShipping[]>(INITIAL_GOVERNORATES);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(1200);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'store' | 'admin' | 'tracking'>('store');
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const selectedProduct = selectedProductId
    ? products.find((p) => p.id === selectedProductId) || null
    : null;

  useEffect(() => {
    productProfilesRef.current = productProfiles;
  }, [productProfiles]);

  // Supabase Cloud State
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(false);

  // Admin Auth State - Default password set to 'andro-abdo'
  const [adminPassword, setAdminPassword] = useState<string>('andro-abdo');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);

  // Database mappers
  const mapDbProductToApp = useCallback((db: any): Product => {
    const parsedPrice = Number(db.price);
    const parsedOriginal = db.original_price ? Number(db.original_price) : undefined;
    return {
      id: db.id,
      name: db.name,
      nameEn: db.name_en || '',
      category: db.category || 'عام',
      price: parsedPrice,
      originalPrice: parsedOriginal && parsedOriginal > parsedPrice ? parsedOriginal : undefined,
      stock: Number(db.stock ?? 20),
      description: db.description || '',
      image: db.image || '',
      rating: Number(db.rating ?? 5),
      reviewsCount: Number(db.reviews_count ?? 10),
      isFeatured: Boolean(db.is_featured),
    };
  }, []);

  const mapDbPromoToApp = useCallback((db: any): PromoCode => ({
    id: db.id,
    code: db.code,
    marketerName: db.marketer_name,
    marketerPhone: db.marketer_phone || '',
    discountType: db.discount_type || 'percentage',
    discountValue: Number(db.discount_value ?? 10),
    targetType: db.target_type || 'all',
    targetProductId: db.target_product_id || undefined,
    targetProductName: db.target_product_name || undefined,
    productRules: Array.isArray(db.product_rules) ? db.product_rules : [],
    maxUses: Number(db.max_uses ?? 50),
    currentUses: Number(db.current_uses ?? 0),
    expiryDate: db.expiry_date || '2027-12-31',
    commissionType: db.commission_type || 'percentage',
    commissionValue: Number(db.commission_value ?? 15),
    isActive: Boolean(db.is_active ?? true),
    createdAt: db.created_at ? new Date(db.created_at).toISOString().split('T')[0] : '2026-01-01',
  }), []);

  const mapDbOrderToApp = useCallback((db: any): Order => ({
    id: db.id,
    orderNumber: db.order_number,
    customerName: db.customer_name,
    customerPhone: db.customer_phone,
    customerWhatsapp: db.customer_whatsapp || undefined,
    governorate: db.governorate,
    address: db.address,
    notes: db.notes || undefined,
    items: Array.isArray(db.items) ? db.items : [],
    subtotal: Number(db.subtotal ?? 0),
    discount: Number(db.discount ?? 0),
    shippingCost: Number(db.shipping_cost ?? 0),
    total: Number(db.total ?? 0),
    promoCodeUsed: db.promo_code_used || undefined,
    marketerName: db.marketer_name || undefined,
    marketerCommission: db.marketer_commission ? Number(db.marketer_commission) : 0,
    status: (db.status as OrderStatus) || 'pending',
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  }), []);

  const applySettingsRows = useCallback((rows: any[]) => {
    const singleton = rows.find((r) => r.id === 'singleton');
    if (singleton) {
      const updatedSettings: StoreSettings = {
        officialWhatsApp: singleton.official_whatsapp || '01012345678',
        socialLinks: Array.isArray(singleton.social_links) ? singleton.social_links : INITIAL_SETTINGS.socialLinks,
      };
      setStoreSettings(updatedSettings);
      try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updatedSettings));
      } catch (e) {}
      if (singleton.admin_password) {
        setAdminPassword(singleton.admin_password);
        try {
          localStorage.setItem(STORAGE_KEYS.ADMIN_PASSWORD, singleton.admin_password);
        } catch (e) {}
      }
      if (singleton.free_shipping_threshold) {
        setFreeShippingThreshold(Number(singleton.free_shipping_threshold));
      }
    }

    const bannersRow = rows.find((r) => r.id === 'hero_banners');
    if (bannersRow && Array.isArray(bannersRow.social_links)) {
      const sorted = [...(bannersRow.social_links as HeroBanner[])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0)
      );
      setHeroBanners(sorted);
      try {
        localStorage.setItem(STORAGE_KEYS.HERO_BANNERS, JSON.stringify(sorted));
      } catch (e) {}
    }

    const profilesRow = rows.find((r) => r.id === 'product_profiles');
    if (profilesRow && Array.isArray(profilesRow.social_links)) {
      const nextProfiles = profilesArrayToMap(profilesRow.social_links);
      productProfilesRef.current = nextProfiles;
      setProductProfiles(nextProfiles);
      // Do NOT duplicate huge base64 product_profiles blobs inside iOS localStorage (5MB UTF-16 limit)
      try {
        localStorage.removeItem(STORAGE_KEYS.PRODUCT_PROFILES);
      } catch (e) {}
      setProducts((prev) => {
        const merged = prev.map((p) => mergeProfileIntoProduct(p, nextProfiles));
        safeLocalStorageSet(STORAGE_KEYS.PRODUCTS, JSON.stringify(merged));
        return merged;
      });
    }
  }, []);

  const refreshPromoCodes = useCallback(async (): Promise<PromoCode[]> => {
    const client = getSupabaseClient();
    if (!client) return promoCodes;
    try {
      const { data: codes, error } = await client
        .from('promo_codes')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(codes)) {
        const mapped = codes.map(mapDbPromoToApp);
        setPromoCodes(mapped);
        safeLocalStorageSet(STORAGE_KEYS.PROMO_CODES, JSON.stringify(mapped));
        return mapped;
      }
    } catch (err) {
      console.warn('Promo codes refresh error:', err);
    }
    return promoCodes;
  }, [mapDbPromoToApp, promoCodes]);

  const loadFromSupabase = useCallback(async (client: any) => {
    if (!client) return;

    // Run each table fetch independently so a failure or storage quota issue in one NEVER blocks promo_codes / orders!
    let latestProfiles = productProfilesRef.current;

    // 1. Settings, Hero Banners & Product Profiles
    try {
      const { data: settingRows, error: sErr } = await client
        .from('store_settings')
        .select('*')
        .in('id', ['singleton', 'hero_banners', 'product_profiles']);
      if (!sErr && Array.isArray(settingRows)) {
        const profilesRow = settingRows.find((r: any) => r.id === 'product_profiles');
        if (profilesRow && Array.isArray(profilesRow.social_links)) {
          latestProfiles = profilesArrayToMap(profilesRow.social_links);
          productProfilesRef.current = latestProfiles;
        }
        applySettingsRows(settingRows);
      }
    } catch (err) {
      console.warn('Supabase settings fetch error:', err);
    }

    // 2. Promo Codes (fetch right away so checkout discount codes are always fresh on iPhone!)
    try {
      const { data: codes, error: cErr } = await client
        .from('promo_codes')
        .select('*')
        .order('created_at', { ascending: false });
      if (!cErr && codes) {
        const mapped = codes.map(mapDbPromoToApp);
        setPromoCodes(mapped);
        safeLocalStorageSet(STORAGE_KEYS.PROMO_CODES, JSON.stringify(mapped));
      }
    } catch (err) {
      console.warn('Supabase promo_codes fetch error:', err);
    }

    // 3. Products (merged with latest profiles — safeLocalStorageSet protects iOS quota)
    try {
      const { data: prods, error: pErr } = await client
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      if (!pErr && prods && prods.length > 0) {
        const mapped = prods.map((db: any) =>
          mergeProfileIntoProduct(mapDbProductToApp(db), latestProfiles)
        );
        setProducts(mapped);
        safeLocalStorageSet(STORAGE_KEYS.PRODUCTS, JSON.stringify(mapped));
      }
    } catch (err) {
      console.warn('Supabase products fetch error:', err);
    }

    // 4. Orders
    try {
      const { data: ords, error: oErr } = await client
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (!oErr && ords) {
        const mapped = ords.map(mapDbOrderToApp);
        setOrders(mapped);
        safeLocalStorageSet(STORAGE_KEYS.ORDERS, JSON.stringify(mapped));
      }
    } catch (err) {
      console.warn('Supabase orders fetch error:', err);
    }

    // 5. Governorates
    try {
      const { data: govs, error: gErr } = await client
        .from('governorates')
        .select('*')
        .order('cost', { ascending: true });
      if (!gErr && govs && govs.length > 0) {
        const mapped: GovernorateShipping[] = govs.map((g: any) => ({
          id: g.id,
          nameAr: g.name_ar,
          nameEn: g.name_en,
          cost: Number(g.cost),
        }));
        setGovernorates(mapped);
        safeLocalStorageSet(STORAGE_KEYS.GOVERNORATES, JSON.stringify(mapped));
      }
    } catch (err) {
      console.warn('Supabase governorates fetch error:', err);
    }
  }, [applySettingsRows, mapDbProductToApp, mapDbPromoToApp, mapDbOrderToApp]);

  // Connect & Realtime Sync with Supabase on mount
  useEffect(() => {
    if (isSupabaseConfigured()) {
      const client = getSupabaseClient();
      if (client) {
        setIsCloudConnected(true);
        loadFromSupabase(client);

        // Realtime Subscription across tables
        const channel = client
          .channel('public_store_realtime')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
            client.from('products').select('*').order('created_at', { ascending: false }).then(({ data }: any) => {
              if (data) {
                const mapped = data.map((db: any) =>
                  mergeProfileIntoProduct(mapDbProductToApp(db), productProfilesRef.current)
                );
                setProducts(mapped);
                safeLocalStorageSet(STORAGE_KEYS.PRODUCTS, JSON.stringify(mapped));
              }
            });
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'promo_codes' }, () => {
            client.from('promo_codes').select('*').order('created_at', { ascending: false }).then(({ data }: any) => {
              if (data) {
                const mapped = data.map(mapDbPromoToApp);
                setPromoCodes(mapped);
                safeLocalStorageSet(STORAGE_KEYS.PROMO_CODES, JSON.stringify(mapped));
              }
            });
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
            client.from('orders').select('*').order('created_at', { ascending: false }).then(({ data }: any) => {
              if (data) {
                const mapped = data.map(mapDbOrderToApp);
                setOrders(mapped);
                safeLocalStorageSet(STORAGE_KEYS.ORDERS, JSON.stringify(mapped));
              }
            });
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'store_settings' }, () => {
            client
              .from('store_settings')
              .select('*')
              .in('id', ['singleton', 'hero_banners', 'product_profiles'])
              .then(({ data }: any) => {
                if (Array.isArray(data)) {
                  applySettingsRows(data);
                }
              });
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'governorates' }, () => {
            client.from('governorates').select('*').order('cost', { ascending: true }).then(({ data }: any) => {
              if (data) {
                const mapped = data.map((g: any) => ({ id: g.id, nameAr: g.name_ar, nameEn: g.name_en, cost: Number(g.cost) }));
                setGovernorates(mapped);
                safeLocalStorageSet(STORAGE_KEYS.GOVERNORATES, JSON.stringify(mapped));
              }
            });
          })
          .subscribe();

        return () => {
          client.removeChannel(channel);
        };
      }
    }
  }, [applySettingsRows, loadFromSupabase, mapDbProductToApp, mapDbPromoToApp, mapDbOrderToApp]);

  const saveSupabaseConfig = async (url: string, key: string): Promise<boolean> => {
    try {
      localStorage.setItem('blue_lotus_supabase_url', url.trim());
      localStorage.setItem('blue_lotus_supabase_key', key.trim());
      const client = resetSupabaseClient();
      if (!client) return false;
      const { error } = await client.from('products').select('id').limit(1);
      if (!error) {
        setIsCloudConnected(true);
        loadFromSupabase(client);
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const disconnectSupabase = () => {
    localStorage.removeItem('blue_lotus_supabase_url');
    localStorage.removeItem('blue_lotus_supabase_key');
    resetSupabaseClient();
    setIsCloudConnected(false);
  };

  // Initialize from LocalStorage
  useEffect(() => {
    try {
      // Proactively purge bloated old base64 caches from iOS Safari's 5MB UTF-16 quota
      if (isSupabaseConfigured()) {
        try {
          localStorage.removeItem(STORAGE_KEYS.PRODUCT_PROFILES);
          const rawProdsCheck = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
          if (rawProdsCheck && rawProdsCheck.length > 400_000) {
            localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
          }
        } catch (e) {}
      }

      let loadedProfiles: Record<string, ProductProfileMeta> = {};
      const storedProfiles = localStorage.getItem(STORAGE_KEYS.PRODUCT_PROFILES);
      if (storedProfiles) {
        loadedProfiles = JSON.parse(storedProfiles);
        productProfilesRef.current = loadedProfiles;
        setProductProfiles(loadedProfiles);
      }

      const storedBanners = localStorage.getItem(STORAGE_KEYS.HERO_BANNERS);
      if (storedBanners) {
        const parsed = JSON.parse(storedBanners);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHeroBanners([...parsed].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
        }
      }

      const storedProds = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (storedProds) {
        const parsedProds: Product[] = JSON.parse(storedProds);
        setProducts(parsedProds.map((p) => mergeProfileIntoProduct(p, loadedProfiles)));
      } else {
        safeLocalStorageSet(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      }

      const storedCodes = localStorage.getItem(STORAGE_KEYS.PROMO_CODES);
      if (storedCodes) setPromoCodes(JSON.parse(storedCodes));

      const storedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (storedOrders) setOrders(JSON.parse(storedOrders));

      const storedMyOrderIds = localStorage.getItem(STORAGE_KEYS.MY_ORDER_IDS);
      if (storedMyOrderIds) {
        const parsedIds = JSON.parse(storedMyOrderIds);
        if (Array.isArray(parsedIds)) setMyOrderIds(parsedIds);
      }

      const storedGovs = localStorage.getItem(STORAGE_KEYS.GOVERNORATES);
      if (storedGovs) setGovernorates(JSON.parse(storedGovs));

      const storedCart = localStorage.getItem(STORAGE_KEYS.CART);
      if (storedCart) setCart(JSON.parse(storedCart));

      const storedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (storedSettings) {
        setStoreSettings(JSON.parse(storedSettings));
      } else {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
      }

      const storedPwd = localStorage.getItem(STORAGE_KEYS.ADMIN_PASSWORD);
      if (storedPwd) {
        setAdminPassword(storedPwd);
      } else {
        localStorage.setItem(STORAGE_KEYS.ADMIN_PASSWORD, 'andro-abdo');
      }

      const storedAuth = sessionStorage.getItem(STORAGE_KEYS.ADMIN_LOGGED_IN);
      if (storedAuth === 'true') setIsAdminLoggedIn(true);
    } catch (e) {
      console.warn('LocalStorage initialization error:', e);
    }
  }, []);

  // Multi-Tab & Cross-Window Instant Sync
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        if (e.key === STORAGE_KEYS.PRODUCTS) {
          setProducts(JSON.parse(e.newValue));
        } else if (e.key === STORAGE_KEYS.ORDERS) {
          setOrders(JSON.parse(e.newValue));
        } else if (e.key === STORAGE_KEYS.MY_ORDER_IDS) {
          const parsedIds = JSON.parse(e.newValue);
          if (Array.isArray(parsedIds)) setMyOrderIds(parsedIds);
        } else if (e.key === STORAGE_KEYS.PROMO_CODES) {
          setPromoCodes(JSON.parse(e.newValue));
        } else if (e.key === STORAGE_KEYS.GOVERNORATES) {
          setGovernorates(JSON.parse(e.newValue));
        } else if (e.key === STORAGE_KEYS.SETTINGS) {
          setStoreSettings(JSON.parse(e.newValue));
        } else if (e.key === STORAGE_KEYS.ADMIN_PASSWORD) {
          setAdminPassword(e.newValue);
        } else if (e.key === STORAGE_KEYS.HERO_BANNERS) {
          setHeroBanners(JSON.parse(e.newValue));
        } else if (e.key === STORAGE_KEYS.PRODUCT_PROFILES) {
          const parsed = JSON.parse(e.newValue);
          productProfilesRef.current = parsed;
          setProductProfiles(parsed);
          setProducts((prev) => prev.map((p) => mergeProfileIntoProduct(p, parsed)));
        }
      } catch (err) {
        console.error('Storage sync error:', err);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Keep cart items synchronized with latest product prices, discounts & stock
  useEffect(() => {
    setCart((prevCart) => {
      if (prevCart.length === 0) return prevCart;
      let changed = false;
      const synced = prevCart
        .map((item) => {
          const latest = products.find((p) => p.id === item.product.id);
          if (!latest) return item;
          const nextQty = Math.min(item.quantity, latest.stock);
          if (
            latest.price !== item.product.price ||
            latest.originalPrice !== item.product.originalPrice ||
            latest.name !== item.product.name ||
            latest.image !== item.product.image ||
            latest.stock !== item.product.stock ||
            nextQty !== item.quantity
          ) {
            changed = true;
            return { product: latest, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
      return changed ? synced : prevCart;
    });
  }, [products]);

  // Sync Cart
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  // Store Settings (WhatsApp & Social Links)
  const updateOfficialWhatsApp = (newNumber: string) => {
    const cleanNumber = newNumber.trim();
    setStoreSettings((prev) => {
      const updated = { ...prev, officialWhatsApp: cleanNumber };
      try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    const client = getSupabaseClient();
    if (client) {
      client.from('store_settings').upsert({ id: 'singleton', official_whatsapp: cleanNumber, updated_at: new Date().toISOString() }).then();
    }
  };

  const addSocialLink = (linkData: Omit<SocialLink, 'id'>) => {
    const newLink: SocialLink = {
      ...linkData,
      id: 'soc-' + Date.now(),
    };
    setStoreSettings((prev) => {
      const updated = {
        ...prev,
        socialLinks: [...prev.socialLinks, newLink],
      };
      try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      } catch (e) {}
      const client = getSupabaseClient();
      if (client) {
        client.from('store_settings').upsert({ id: 'singleton', social_links: updated.socialLinks, updated_at: new Date().toISOString() }).then();
      }
      return updated;
    });
  };

  const updateSocialLink = (id: string, updates: Partial<SocialLink>) => {
    setStoreSettings((prev) => {
      const updated = {
        ...prev,
        socialLinks: prev.socialLinks.map((item) =>
          item.id === id ? { ...item, ...updates } : item
        ),
      };
      try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      } catch (e) {}
      const client = getSupabaseClient();
      if (client) {
        client.from('store_settings').upsert({ id: 'singleton', social_links: updated.socialLinks, updated_at: new Date().toISOString() }).then();
      }
      return updated;
    });
  };

  const deleteSocialLink = (id: string) => {
    setStoreSettings((prev) => {
      const updated = {
        ...prev,
        socialLinks: prev.socialLinks.filter((item) => item.id !== id),
      };
      try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      } catch (e) {}
      const client = getSupabaseClient();
      if (client) {
        client.from('store_settings').upsert({ id: 'singleton', social_links: updated.socialLinks, updated_at: new Date().toISOString() }).then();
      }
      return updated;
    });
  };

  // Admin Auth functions
  const loginAdmin = (enteredPassword: string): boolean => {
    const entered = enteredPassword.trim();
    if (
      entered === adminPassword.trim() ||
      entered === 'andro-abdo' ||
      entered === 'andro_abdo'
    ) {
      setIsAdminLoggedIn(true);
      try {
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_LOGGED_IN, 'true');
      } catch (e) {}
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_LOGGED_IN);
    } catch (e) {}
    setCurrentView('store');
  };

  const changeAdminPassword = (newPassword: string) => {
    if (!newPassword.trim()) return;
    const cleanPwd = newPassword.trim();
    setAdminPassword(cleanPwd);
    try {
      localStorage.setItem(STORAGE_KEYS.ADMIN_PASSWORD, cleanPwd);
    } catch (e) {}
    const client = getSupabaseClient();
    if (client) {
      client.from('store_settings').upsert({ id: 'singleton', admin_password: cleanPwd, updated_at: new Date().toISOString() }).then();
    }
  };

  const clearAllOrders = () => {
    setOrders([]);
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
    } catch (e) {}
    const client = getSupabaseClient();
    if (client) {
      client.from('orders').delete().neq('id', 'non_existent_id').then();
    }
  };

  // Cart operations
  const addToCart = (product: Product, quantity = 1): boolean => {
    if (product.stock <= 0) return false;
    
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: newQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
    });
    return true;
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id === productId) {
          const validQty = Math.min(quantity, item.product.stock);
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );
  };

  const clearCart = () => setCart([]);

  const getCartSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  };

  // Persist Hero Banners to LocalStorage & Supabase (separate row in store_settings)
  const persistHeroBanners = (banners: HeroBanner[]) => {
    const normalized = banners.map((b, idx) => ({ ...b, order: idx }));
    setHeroBanners(normalized);
    try {
      localStorage.setItem(STORAGE_KEYS.HERO_BANNERS, JSON.stringify(normalized));
    } catch (e) {}
    const client = getSupabaseClient();
    if (client) {
      client
        .from('store_settings')
        .upsert({
          id: 'hero_banners',
          social_links: normalized,
          updated_at: new Date().toISOString(),
        })
        .then();
    }
  };

  const addHeroBanner = (bannerData: Omit<HeroBanner, 'id' | 'order'>) => {
    const newBanner: HeroBanner = {
      ...bannerData,
      id: 'banner-' + Date.now(),
      order: heroBanners.length,
    };
    persistHeroBanners([...heroBanners, newBanner]);
  };

  const updateHeroBanner = (id: string, updates: Partial<HeroBanner>) => {
    const next = heroBanners.map((b) => (b.id === id ? { ...b, ...updates } : b));
    persistHeroBanners(next);
  };

  const deleteHeroBanner = (id: string) => {
    const next = heroBanners.filter((b) => b.id !== id);
    persistHeroBanners(next);
  };

  const moveHeroBanner = (id: string, direction: 'up' | 'down') => {
    const idx = heroBanners.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= heroBanners.length) return;
    const next = [...heroBanners];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    persistHeroBanners(next);
  };

  const resetHeroBanners = () => {
    persistHeroBanners(INITIAL_HERO_BANNERS);
  };

  // Persist Product Profiles metadata (extra images, ingredients, uses, howToUse, warnings)
  const persistProductProfiles = (nextProfiles: Record<string, ProductProfileMeta>) => {
    productProfilesRef.current = nextProfiles;
    setProductProfiles(nextProfiles);
    // Avoid bloating iOS localStorage with duplicated base64 galleries
    try {
      localStorage.removeItem(STORAGE_KEYS.PRODUCT_PROFILES);
    } catch (e) {}
    const client = getSupabaseClient();
    if (client) {
      client
        .from('store_settings')
        .upsert({
          id: 'product_profiles',
          social_links: Object.values(nextProfiles),
          updated_at: new Date().toISOString(),
        })
        .then();
    }
  };

  // Products CRUD with synchronous LocalStorage & Supabase persistence
  const addProduct = (prodData: Omit<Product, 'id'>) => {
    const cleanOriginalPrice =
      prodData.originalPrice && prodData.originalPrice > prodData.price
        ? prodData.originalPrice
        : undefined;
    const newId = 'prod-' + Date.now();
    const cleanImages = Array.isArray(prodData.images)
      ? prodData.images.filter((u) => Boolean(u && u.trim()))
      : [];
    const newProduct: Product = {
      ...prodData,
      images: cleanImages,
      originalPrice: cleanOriginalPrice,
      id: newId,
    };
    setProducts((prev) => {
      const updated = [newProduct, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    if (
      cleanImages.length > 0 ||
      prodData.ingredients ||
      prodData.uses ||
      prodData.howToUse ||
      prodData.warnings
    ) {
      const nextProfiles: Record<string, ProductProfileMeta> = {
        ...productProfilesRef.current,
        [newId]: {
          productId: newId,
          images: cleanImages,
          ingredients: prodData.ingredients || '',
          uses: prodData.uses || '',
          howToUse: prodData.howToUse || '',
          warnings: prodData.warnings || '',
        },
      };
      persistProductProfiles(nextProfiles);
    }

    const client = getSupabaseClient();
    if (client) {
      client.from('products').insert({
        id: newProduct.id,
        name: newProduct.name,
        name_en: newProduct.nameEn,
        category: newProduct.category,
        price: newProduct.price,
        original_price: cleanOriginalPrice ?? null,
        stock: newProduct.stock,
        description: newProduct.description,
        image: newProduct.image,
        rating: newProduct.rating,
        reviews_count: newProduct.reviewsCount,
        is_featured: newProduct.isFeatured ?? true,
      }).then();
    }
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const hasOriginalPriceUpdate = 'originalPrice' in updates;
    const normalizedOriginalPrice =
      updates.originalPrice && updates.originalPrice > 0 ? updates.originalPrice : undefined;

    setProducts((prev) => {
      const updated = prev.map((p) => {
        if (p.id !== id) return p;
        const nextPrice = updates.price !== undefined ? updates.price : p.price;
        const nextOrigRaw = hasOriginalPriceUpdate ? normalizedOriginalPrice : p.originalPrice;
        const nextOrig = nextOrigRaw && nextOrigRaw > nextPrice ? nextOrigRaw : undefined;
        return { ...p, ...updates, originalPrice: nextOrig };
      });
      try {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    const hasProfileUpdates =
      'images' in updates ||
      'ingredients' in updates ||
      'uses' in updates ||
      'howToUse' in updates ||
      'warnings' in updates;

    if (hasProfileUpdates) {
      const existing = productProfilesRef.current[id] || { productId: id };
      const nextProfiles: Record<string, ProductProfileMeta> = {
        ...productProfilesRef.current,
        [id]: {
          productId: id,
          images: 'images' in updates ? (updates.images || []).filter(Boolean) : existing.images || [],
          ingredients: 'ingredients' in updates ? updates.ingredients || '' : existing.ingredients || '',
          uses: 'uses' in updates ? updates.uses || '' : existing.uses || '',
          howToUse: 'howToUse' in updates ? updates.howToUse || '' : existing.howToUse || '',
          warnings: 'warnings' in updates ? updates.warnings || '' : existing.warnings || '',
        },
      };
      persistProductProfiles(nextProfiles);
    }

    const client = getSupabaseClient();
    if (client) {
      const dbUpdates: any = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.nameEn !== undefined) dbUpdates.name_en = updates.nameEn;
      if (updates.category !== undefined) dbUpdates.category = updates.category;
      if (updates.price !== undefined) dbUpdates.price = updates.price;
      if (hasOriginalPriceUpdate) {
        const nextPrice = updates.price !== undefined ? updates.price : products.find((p) => p.id === id)?.price ?? 0;
        dbUpdates.original_price =
          normalizedOriginalPrice && normalizedOriginalPrice > nextPrice ? normalizedOriginalPrice : null;
      }
      if (updates.stock !== undefined) dbUpdates.stock = updates.stock;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.image !== undefined) dbUpdates.image = updates.image;
      if (Object.keys(dbUpdates).length > 0) {
        client.from('products').update(dbUpdates).eq('id', id).then();
      }
    }
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    if (productProfilesRef.current[id]) {
      const nextProfiles = { ...productProfilesRef.current };
      delete nextProfiles[id];
      persistProductProfiles(nextProfiles);
    }
    removeFromCart(id);
    if (selectedProductId === id) setSelectedProductId(null);
    const client = getSupabaseClient();
    if (client) {
      client.from('products').delete().eq('id', id).then();
    }
  };

  // Promo Code CRUD with synchronous LocalStorage & Supabase persistence
  const addPromoCode = (codeData: Omit<PromoCode, 'id' | 'currentUses' | 'createdAt'>) => {
    const newCode: PromoCode = {
      ...codeData,
      id: 'code-' + Date.now(),
      code: normalizePromoCode(codeData.code),
      currentUses: 0,
      createdAt: getLocalTodayDate(),
    };
    setPromoCodes((prev) => {
      const updated = [newCode, ...prev];
      safeLocalStorageSet(STORAGE_KEYS.PROMO_CODES, JSON.stringify(updated));
      return updated;
    });
    const client = getSupabaseClient();
    if (client) {
      client
        .from('promo_codes')
        .insert({
          id: newCode.id,
          code: newCode.code,
          marketer_name: newCode.marketerName,
          marketer_phone: newCode.marketerPhone,
          discount_type: newCode.discountType,
          discount_value: newCode.discountValue,
          target_type: newCode.targetType || 'all',
          target_product_id: newCode.targetProductId || null,
          target_product_name: newCode.targetProductName || null,
          product_rules: newCode.productRules || [],
          max_uses: newCode.maxUses,
          current_uses: newCode.currentUses,
          expiry_date: newCode.expiryDate,
          commission_type: newCode.commissionType,
          commission_value: newCode.commissionValue,
          is_active: newCode.isActive,
        })
        .then(({ error }: any) => {
          if (error) console.error('Failed to insert promo code:', error);
        });
    }
  };

  const updatePromoCode = (id: string, updates: Partial<PromoCode>) => {
    setPromoCodes((prev) => {
      const updated = prev.map((c) =>
        c.id === id
          ? {
              ...c,
              ...updates,
              code: updates.code !== undefined ? normalizePromoCode(updates.code) : c.code,
            }
          : c
      );
      safeLocalStorageSet(STORAGE_KEYS.PROMO_CODES, JSON.stringify(updated));
      return updated;
    });
    const client = getSupabaseClient();
    if (client) {
      const dbUpdates: any = {};
      if (updates.code !== undefined) dbUpdates.code = normalizePromoCode(updates.code);
      if (updates.marketerName !== undefined) dbUpdates.marketer_name = updates.marketerName;
      if (updates.marketerPhone !== undefined) dbUpdates.marketer_phone = updates.marketerPhone;
      if (updates.discountType !== undefined) dbUpdates.discount_type = updates.discountType;
      if (updates.discountValue !== undefined) dbUpdates.discount_value = updates.discountValue;
      if (updates.productRules !== undefined) dbUpdates.product_rules = updates.productRules;
      if (updates.maxUses !== undefined) dbUpdates.max_uses = updates.maxUses;
      if (updates.currentUses !== undefined) dbUpdates.current_uses = updates.currentUses;
      if (updates.expiryDate !== undefined) dbUpdates.expiry_date = updates.expiryDate;
      if (updates.commissionType !== undefined) dbUpdates.commission_type = updates.commissionType;
      if (updates.commissionValue !== undefined) dbUpdates.commission_value = updates.commissionValue;
      if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
      client
        .from('promo_codes')
        .update(dbUpdates)
        .eq('id', id)
        .then(({ error }: any) => {
          if (error) console.error('Failed to update promo code:', error);
        });
    }
  };

  const deletePromoCode = (id: string) => {
    setPromoCodes((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.PROMO_CODES, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    const client = getSupabaseClient();
    if (client) {
      client.from('promo_codes').delete().eq('id', id).then();
    }
  };

  // Validate Promo Code (Handles both "All Products" and "Specific Product")
  const validatePromoCode = (
    codeStr: string,
    subtotal: number,
    items?: CartItem[],
    overridePromoCodes?: PromoCode[]
  ): ValidationResult => {
    const cleanCode = normalizePromoCode(codeStr);
    if (!cleanCode) {
      return { valid: false, discountAmount: 0 };
    }
    const pool = overridePromoCodes || promoCodes;
    const found = pool.find((c) => normalizePromoCode(c.code) === cleanCode);

    if (!found) {
      return { valid: false, discountAmount: 0, message: 'كود الخصم غير موجود أو غير صحيح' };
    }

    if (!found.isActive) {
      return { valid: false, discountAmount: 0, message: 'هذا الكود غير مفعّل حالياً' };
    }

    if (found.currentUses >= found.maxUses) {
      return { valid: false, discountAmount: 0, message: 'تم استهلاك الحد الأقصى لاستخدام هذا الكود' };
    }

    const today = getLocalTodayDate();
    if (found.expiryDate && found.expiryDate < today) {
      return { valid: false, discountAmount: 0, message: 'انتهت صلاحية هذا الكود' };
    }

    const cartItems = items || cart;

    // 1. Per-Product Matrix Logic (جدول المنتجات والنسب الخاص بالسيلز/التاجر)
    if (found.productRules && found.productRules.length > 0) {
      let totalDiscount = 0;
      let totalCommission = 0;
      let appliedItemCount = 0;

      for (const item of cartItems) {
        const rule = found.productRules.find((r) => r.productId === item.product.id);
        if (rule && rule.isEnabled) {
          appliedItemCount++;
          const itemTotal = item.product.price * item.quantity;

          // Customer discount on this product
          let itemDiscount = 0;
          if (rule.discountType === 'percentage') {
            itemDiscount = Math.round((itemTotal * (rule.discountValue || 0)) / 100);
          } else {
            itemDiscount = Math.min((rule.discountValue || 0) * item.quantity, itemTotal);
          }
          totalDiscount += itemDiscount;

          // Sales / Marketer commission on this product
          let itemCommission = 0;
          if (rule.commissionType === 'percentage') {
            itemCommission = Math.round((itemTotal * (rule.commissionValue || 0)) / 100);
          } else {
            itemCommission = (rule.commissionValue || 0) * item.quantity;
          }
          totalCommission += itemCommission;
        }
      }

      if (appliedItemCount === 0) {
        return {
          valid: false,
          discountAmount: 0,
          commissionAmount: 0,
          message: 'هذا الكود غير مخصص للمنتجات الموجودة في سلتك حالياً',
        };
      }

      return {
        valid: true,
        discountAmount: totalDiscount,
        commissionAmount: totalCommission,
        promoCode: found,
        message: `تم تطبيق كود الخصم ${found.code} بنجاح — خصم بقيمة ${totalDiscount} ج.م`,
      };
    }

    // 2. Specific Product Discount Logic
    if (found.targetType === 'specific_product' && found.targetProductId) {
      const targetItem = cartItems.find((item) => item.product.id === found.targetProductId);

      if (!targetItem) {
        return {
          valid: false,
          discountAmount: 0,
          commissionAmount: 0,
          message: `هذا الكود خاص بمنتج "${found.targetProductName || 'محدد'}" وهو غير موجود في سلتك`,
        };
      }

      const itemTotal = targetItem.product.price * targetItem.quantity;
      let discountAmount = 0;

      if (found.discountType === 'percentage') {
        discountAmount = Math.round((itemTotal * found.discountValue) / 100);
      } else {
        discountAmount = Math.min(found.discountValue, itemTotal);
      }

      let commissionAmount = 0;
      if (found.commissionType === 'percentage') {
        commissionAmount = Math.round((itemTotal * found.commissionValue) / 100);
      } else {
        commissionAmount = found.commissionValue;
      }

      return {
        valid: true,
        discountAmount,
        commissionAmount,
        promoCode: found,
        message: `تم تطبيق كود الخصم ${found.code} بنجاح — خصم بقيمة ${discountAmount} ج.م`,
      };
    }

    // 3. All Products Discount Logic
    let discountAmount = 0;
    if (found.discountType === 'percentage') {
      discountAmount = Math.round((subtotal * found.discountValue) / 100);
    } else {
      discountAmount = Math.min(found.discountValue, subtotal);
    }

    let commissionAmount = 0;
    if (found.commissionType === 'percentage') {
      commissionAmount = Math.round((subtotal * found.commissionValue) / 100);
    } else {
      commissionAmount = found.commissionValue;
    }

    return {
      valid: true,
      discountAmount,
      commissionAmount,
      promoCode: found,
      message: `تم تطبيق كود الخصم ${found.code} بنجاح — خصم بقيمة ${discountAmount} ج.م`,
    };
  };

  // Orders Management with synchronous LocalStorage persistence
  const createOrder = (orderData: {
    customerName: string;
    customerPhone: string;
    customerWhatsapp?: string;
    governorate: string;
    address: string;
    notes?: string;
    promoCodeUsed?: string;
  }): Order | null => {
    if (cart.length === 0) return null;

    const subtotal = getCartSubtotal();
    let discount = 0;
    let marketerName = '';
    let marketerCommission = 0;
    let validPromoCode: PromoCode | undefined;

    if (orderData.promoCodeUsed) {
      const val = validatePromoCode(orderData.promoCodeUsed, subtotal, cart);
      if (val.valid && val.promoCode) {
        discount = val.discountAmount;
        validPromoCode = val.promoCode;
        marketerName = val.promoCode.marketerName;
        
        if (typeof val.commissionAmount === 'number') {
          marketerCommission = val.commissionAmount;
        } else if (val.promoCode.commissionType === 'percentage') {
          marketerCommission = Math.round((subtotal * val.promoCode.commissionValue) / 100);
        } else {
          marketerCommission = val.promoCode.commissionValue;
        }

        updatePromoCode(val.promoCode.id, {
          currentUses: val.promoCode.currentUses + 1,
        });
      }
    }

    const govObj = governorates.find((g) => g.nameAr === orderData.governorate);
    const standardCost = govObj ? govObj.cost : 60;
    const shippingCost = subtotal >= freeShippingThreshold ? 0 : standardCost;

    const total = Math.max(0, subtotal - discount) + shippingCost;
    const orderNum = 'BL-' + Math.floor(1000 + Math.random() * 9000);

    const newOrder: Order = {
      id: 'ord-' + Date.now(),
      orderNumber: orderNum,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      customerWhatsapp: orderData.customerWhatsapp || orderData.customerPhone,
      governorate: orderData.governorate,
      address: orderData.address,
      notes: orderData.notes,
      items: cart.map((c) => ({
        productId: c.product.id,
        productName: c.product.name,
        price: c.product.price,
        quantity: c.quantity,
        image: c.product.image,
      })),
      subtotal,
      discount,
      shippingCost,
      total,
      promoCodeUsed: validPromoCode ? validPromoCode.code : undefined,
      marketerName: marketerName || undefined,
      marketerCommission: marketerCommission || undefined,
      status: 'pending',
      createdAt: new Date().toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }),
      updatedAt: new Date().toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }),
    };

    // Deduct stock
    setProducts((prev) => {
      const updated = prev.map((prod) => {
        const inCart = cart.find((c) => c.product.id === prod.id);
        if (inCart) {
          const remainingStock = Math.max(0, prod.stock - inCart.quantity);
          return { ...prod, stock: remainingStock };
        }
        return prod;
      });
      safeLocalStorageSet(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
      return updated;
    });

    setOrders((prev) => {
      const updated = [newOrder, ...prev];
      safeLocalStorageSet(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
      return updated;
    });

    // Save this order ID on the customer's device so they can track it anytime without memorizing the code
    setMyOrderIds((prev) => {
      const updated = [newOrder.id, ...prev.filter((id) => id !== newOrder.id)];
      safeLocalStorageSet(STORAGE_KEYS.MY_ORDER_IDS, JSON.stringify(updated));
      return updated;
    });
    setActiveTrackingOrderId(newOrder.id);

    // Supabase Persistence for Order
    const client = getSupabaseClient();
    if (client) {
      client.from('orders').insert({
        id: newOrder.id,
        order_number: newOrder.orderNumber,
        customer_name: newOrder.customerName,
        customer_phone: newOrder.customerPhone,
        customer_whatsapp: newOrder.customerWhatsapp || null,
        governorate: newOrder.governorate,
        address: newOrder.address,
        notes: newOrder.notes || null,
        items: newOrder.items,
        subtotal: newOrder.subtotal,
        discount: newOrder.discount,
        shipping_cost: newOrder.shippingCost,
        total: newOrder.total,
        promo_code_used: newOrder.promoCodeUsed || null,
        marketer_name: newOrder.marketerName || null,
        marketer_commission: newOrder.marketerCommission || 0,
        status: newOrder.status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).then();

      // Deduct stock in Supabase
      cart.forEach((c) => {
        const remainingStock = Math.max(0, c.product.stock - c.quantity);
        client.from('products').update({ stock: remainingStock }).eq('id', c.product.id).then();
      });
    }

    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => {
      const updated = prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              updatedAt: new Date().toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }),
            }
          : o
      );
      try {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    const client = getSupabaseClient();
    if (client) {
      client.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', orderId).then();
    }
  };

  const deleteOrder = (orderId: string) => {
    setOrders((prev) => {
      const updated = prev.filter((o) => o.id !== orderId);
      try {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    const client = getSupabaseClient();
    if (client) {
      client.from('orders').delete().eq('id', orderId).then();
    }
  };

  const updateGovernorateCost = (id: string, newCost: number) => {
    setGovernorates((prev) => {
      const updated = prev.map((g) => (g.id === id ? { ...g, cost: newCost } : g));
      try {
        localStorage.setItem(STORAGE_KEYS.GOVERNORATES, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    const client = getSupabaseClient();
    if (client) {
      client.from('governorates').update({ cost: newCost }).eq('id', id).then();
    }
  };

  const handleSetFreeShippingThreshold = (val: number) => {
    setFreeShippingThreshold(val);
    const client = getSupabaseClient();
    if (client) {
      client.from('store_settings').upsert({ id: 'singleton', free_shipping_threshold: val, updated_at: new Date().toISOString() }).then();
    }
  };

  const generateWhatsAppLink = (order: Order): string => {
    let cleanPhone = (order.customerWhatsapp || order.customerPhone).replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '2' + cleanPhone;
    } else if (!cleanPhone.startsWith('20') && cleanPhone.length === 10) {
      cleanPhone = '20' + cleanPhone;
    }

    const itemsList = order.items
      .map((item) => `▪️ ${item.productName} (العدد: ${item.quantity}) - ${item.price * item.quantity} ج.م`)
      .join('\n');

    const promoLine = order.promoCodeUsed
      ? `\n🎟️ كود الخصم: ${order.promoCodeUsed} (خصم: ${order.discount} ج.م)`
      : '';

    const message = `أهلاً بحضرتك يا فندم *${order.customerName}* 🌸👑
مع حضرتك إدارة براند *Blue Lotus*.

بنتواصل مع حضرتك لتأكيد تفاصيل طلبك رقم *#${order.orderNumber}*:
----------------------------------
${itemsList}${promoLine}
📦 مصاريف الشحن: ${order.shippingCost === 0 ? 'مجاني 🎁' : `${order.shippingCost} ج.م`}
💰 *الإجمالي المستحق عند الاستلام: ${order.total} ج.م*
📍 محافظة: *${order.governorate}*
🏠 العنوان: ${order.address}
${order.notes ? `📝 ملاحظات: ${order.notes}\n` : ''}----------------------------------
من فضلك أكد لنا مناسبة البيانات لنبدأ تجهيز وتغليف شحنتك على الفور؟ ✨`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  const rememberMyOrder = useCallback((orderId: string) => {
    setMyOrderIds((prev) => {
      if (prev.includes(orderId)) return prev;
      const updated = [orderId, ...prev];
      safeLocalStorageSet(STORAGE_KEYS.MY_ORDER_IDS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const myOrders = React.useMemo(() => {
    if (myOrderIds.length === 0) return [];
    const idSet = new Set(myOrderIds);
    return orders.filter((o) => idSet.has(o.id) || idSet.has(o.orderNumber));
  }, [orders, myOrderIds]);

  return (
    <StoreContext.Provider
      value={{
        products,
        promoCodes,
        orders,
        myOrders,
        rememberMyOrder,
        activeTrackingOrderId,
        setActiveTrackingOrderId,
        governorates,
        freeShippingThreshold,
        cart,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        currentView,
        setCurrentView,
        selectedCategory,
        setSelectedCategory,
        selectedProductId,
        setSelectedProductId,
        selectedProduct,
        heroBanners,
        addHeroBanner,
        updateHeroBanner,
        deleteHeroBanner,
        moveHeroBanner,
        resetHeroBanners,
        isCloudConnected,
        saveSupabaseConfig,
        disconnectSupabase,
        storeSettings,
        updateOfficialWhatsApp,
        addSocialLink,
        updateSocialLink,
        deleteSocialLink,
        isAdminLoggedIn,
        loginAdmin,
        logoutAdmin,
        changeAdminPassword,
        clearAllOrders,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        getCartSubtotal,
        addProduct,
        updateProduct,
        deleteProduct,
        addPromoCode,
        updatePromoCode,
        deletePromoCode,
        refreshPromoCodes,
        validatePromoCode,
        createOrder,
        updateOrderStatus,
        deleteOrder,
        updateGovernorateCost,
        setFreeShippingThreshold: handleSetFreeShippingThreshold,
        generateWhatsAppLink,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
