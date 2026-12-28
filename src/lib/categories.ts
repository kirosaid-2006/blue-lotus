import { Product } from '../types';

export interface StoreCategoryDef {
  id: string;
  label: string;
  labelAr: string;
}

export const STORE_CATEGORIES: StoreCategoryDef[] = [
  { id: 'الكل', label: 'الكل', labelAr: 'All' },
  { id: 'Skin Care', label: 'Skin Care', labelAr: 'العناية بالبشرة' },
  { id: 'Hair Care', label: 'Hair Care', labelAr: 'العناية بالشعر' },
  { id: 'Organic Soap', label: 'Organic Soap', labelAr: 'صابون طبيعي' },
  { id: 'Offers', label: 'Offers', labelAr: 'العروض' },
];

export const ADMIN_PRODUCT_CATEGORIES = [
  { value: 'Skin Care', label: 'Skin Care — العناية بالبشرة' },
  { value: 'Hair Care', label: 'Hair Care — العناية بالشعر' },
  { value: 'Organic Soap', label: 'Organic Soap — صابون طبيعي' },
  { value: 'Offers', label: 'Offers — عروض وخصومات' },
] as const;

export const hasActiveDiscount = (product: Product): boolean =>
  Boolean(product.originalPrice && product.originalPrice > product.price);

export const getDiscountPercent = (product: Product): number => {
  if (!hasActiveDiscount(product) || !product.originalPrice) return 0;
  return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
};

export const getDisplayCategory = (product: Product): string => {
  const cat = (product.category || '').trim();
  const catLow = cat.toLowerCase();
  const nameLow = `${product.name} ${product.nameEn || ''}`.toLowerCase();

  if (cat === 'Offers' || catLow === 'offers' || cat === 'عروض') return 'Offers';
  if (cat === 'Organic Soap' || catLow.includes('soap') || catLow.includes('soup')) return 'Organic Soap';
  if (cat === 'Hair Care' || catLow.includes('hair')) return 'Hair Care';
  if (cat === 'Skin Care' || catLow.includes('skin')) return 'Skin Care';

  // Smart fallback for legacy Arabic categories
  if (nameLow.includes('soap') || nameLow.includes('soup') || nameLow.includes('صابون')) {
    return 'Organic Soap';
  }
  if (nameLow.includes('shampoo') || nameLow.includes('شامبو') || nameLow.includes('شعر')) {
    return 'Hair Care';
  }
  if (
    cat === 'عناية بالبشرة' ||
    cat === 'عناية فاخرة' ||
    cat === 'عناية باليدين' ||
    cat === 'عناية بالجسم' ||
    cat === 'سيروم ونضارة' ||
    nameLow.includes('cream') ||
    nameLow.includes('cleanser') ||
    nameLow.includes('toner') ||
    nameLow.includes('serum') ||
    nameLow.includes('dry oil') ||
    nameLow.includes('كريم') ||
    nameLow.includes('غسول') ||
    nameLow.includes('تونر') ||
    nameLow.includes('سيروم')
  ) {
    return 'Skin Care';
  }

  return cat || 'Skin Care';
};

export const productMatchesCategory = (product: Product, selectedCategory: string): boolean => {
  if (!selectedCategory || selectedCategory === 'الكل') return true;

  const cat = (product.category || '').trim();
  const catLow = cat.toLowerCase();
  const nameLow = `${product.name} ${product.nameEn || ''}`.toLowerCase();

  if (selectedCategory === 'Offers') {
    return (
      cat === 'Offers' ||
      catLow === 'offers' ||
      cat === 'عروض' ||
      hasActiveDiscount(product)
    );
  }

  if (selectedCategory === 'Organic Soap') {
    return (
      cat === 'Organic Soap' ||
      catLow.includes('soap') ||
      catLow.includes('soup') ||
      nameLow.includes('soap') ||
      nameLow.includes('soup') ||
      nameLow.includes('صابون')
    );
  }

  if (selectedCategory === 'Hair Care') {
    return (
      cat === 'Hair Care' ||
      catLow.includes('hair') ||
      nameLow.includes('shampoo') ||
      nameLow.includes('dry oil') ||
      nameLow.includes('شامبو') ||
      nameLow.includes('شعر')
    );
  }

  if (selectedCategory === 'Skin Care') {
    const isOnlySoap =
      (nameLow.includes('soap') || nameLow.includes('soup') || nameLow.includes('صابون')) &&
      cat !== 'Skin Care';
    const isOnlyShampoo =
      (nameLow.includes('shampoo') || nameLow.includes('شامبو')) &&
      cat !== 'Skin Care';
    if (isOnlySoap || isOnlyShampoo) return false;

    return (
      cat === 'Skin Care' ||
      catLow.includes('skin') ||
      cat === 'عناية بالبشرة' ||
      cat === 'عناية فاخرة' ||
      cat === 'عناية باليدين' ||
      cat === 'عناية بالجسم' ||
      cat === 'سيروم ونضارة' ||
      nameLow.includes('cream') ||
      nameLow.includes('cleanser') ||
      nameLow.includes('toner') ||
      nameLow.includes('serum') ||
      nameLow.includes('dry oil') ||
      nameLow.includes('كريم') ||
      nameLow.includes('غسول') ||
      nameLow.includes('تونر') ||
      nameLow.includes('سيروم')
    );
  }

  return cat === selectedCategory;
};
