export interface Product {
  id: string;
  name: string;
  nameEn: string;
  category: string;
  price: number;
  originalPrice?: number;
  stock: number;
  description: string;
  image: string;
  rating: number;
  reviewsCount: number;
  isFeatured?: boolean;
}

export type PromoTargetType = 'all' | 'specific_product';

export interface MarketerProductRule {
  productId: string;
  productName: string;
  productPrice: number;
  discountType: 'percentage' | 'fixed'; // نوع خصم العميل (% أو ج.م)
  discountValue: number; // قيمة خصم العميل على هذا المنتج
  commissionType: 'percentage' | 'fixed'; // نوع عمولة التاجر (% أو ج.م)
  commissionValue: number; // قيمة عمولة التاجر/السيلز على هذا المنتج
  isEnabled: boolean; // هل المنتج مشمول بالخصم والعمولة
}

export interface PromoCode {
  id: string;
  code: string; // كود السيلز / التاجر
  marketerName: string; // اسم السيلز / التاجر
  marketerPhone: string; // رقم تليفون التاجر كداتا
  discountType: 'percentage' | 'fixed';
  discountValue: number; // قيمة الخصم الافتراضية
  targetType?: PromoTargetType; // هل الخصم على كل المنتجات أم منتج محدد
  targetProductId?: string;
  targetProductName?: string;
  productRules?: MarketerProductRule[]; // قائمة المنتجات: الخصم لكل منتج ونسبة التاجر
  maxUses: number;
  currentUses: number;
  expiryDate: string; // YYYY-MM-DD
  commissionType: 'percentage' | 'fixed';
  commissionValue: number; // عمولة التاجر الافتراضية
  isActive: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'pending'    // جديد قيد الانتظار
  | 'confirmed'  // تم التأكيد هاتفياً
  | 'preparing'  // قيد التجهيز والتغليف
  | 'shipping'   // في الطريق مع المندوب
  | 'delivered'  // تم التسليم بنجاح
  | 'cancelled'  // ملغي
  | 'returned';  // مرتجع

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerWhatsapp?: string;
  governorate: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  promoCodeUsed?: string;
  marketerName?: string;
  marketerCommission?: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GovernorateShipping {
  id: string;
  nameAr: string;
  nameEn: string;
  cost: number;
}

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'whatsapp'
  | 'telegram'
  | 'youtube'
  | 'snapchat'
  | 'x';

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  url: string;
}

export interface StoreSettings {
  officialWhatsApp: string; // رقم الواتساب الرسمي للمتجر
  socialLinks: SocialLink[]; // لينكات السوشيال ميديا
}
