import type { CategoryId, Level, ProductType } from '@/lib/types';

export interface ProductDetail {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  brandName: string;
  type: ProductType;
  category: CategoryId;
  price: number;
  oldPrice?: number;
  images: string[];
  isNew?: boolean;
  isHit?: boolean;
  testDrive?: boolean;
  tagline: string;
  levels?: Level[];
  rating: number;
  reviews: number;
  variantKind?: 'grip' | 'size' | 'color' | 'denomination';
  variants: { id: string; label: string; stock: number; showroom: boolean; price?: number }[];
}

export interface StringOption { id: string; name: string; brand: string; price: number; material: string; gauge: number; inStock: boolean; image: string }
