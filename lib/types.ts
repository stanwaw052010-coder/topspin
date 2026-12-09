export type Locale = 'uk' | 'en';
export type L10n = { uk: string; en: string };

export type CategoryId =
  | 'rackets'
  | 'strings'
  | 'balls'
  | 'shoes'
  | 'apparel'
  | 'bags'
  | 'accessories'
  | 'padel'
  | 'kids'
  | 'gift';

export type Level = 'beginner' | 'amateur' | 'advanced' | 'kid';
export type Gender = 'men' | 'women' | 'unisex' | 'kids';
export type Surface = 'hard' | 'clay' | 'allcourt';
export type CoachId = 'maksym' | 'olena';

export type ProductType =
  | 'tennis-racket'
  | 'junior-racket'
  | 'padel-racket'
  | 'string-set'
  | 'string-reel'
  | 'balls'
  | 'stage-balls'
  | 'padel-balls'
  | 'shoes'
  | 'polo'
  | 'tee'
  | 'shorts'
  | 'skirt'
  | 'dress'
  | 'hoodie'
  | 'socks'
  | 'racket-bag'
  | 'backpack'
  | 'overgrip'
  | 'dampener'
  | 'wristband'
  | 'headband'
  | 'bottle'
  | 'towel'
  | 'gift-card';

export interface Variant {
  id: string;
  sku: string;
  /** option values */
  grip?: string; // L0..L4
  size?: string; // EU size or XS..XXL or denomination
  color?: string; // color id
  stock: number;
  showroom: boolean;
  price?: number; // overrides product price (gift cards)
}

export interface ColorOption {
  id: string;
  name: L10n;
  hex: string;
}

export interface PlayProfile {
  power: number;
  control: number;
  spin: number;
  comfort: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  brand: string;
  category: CategoryId;
  extraCategories?: CategoryId[];
  type: ProductType;
  name: string;
  nameL10n?: L10n;
  colorName?: L10n;
  tagline: L10n;
  description: L10n;
  coachTip?: { coach: CoachId; text: L10n };
  price: number;
  oldPrice?: number;
  isNew?: boolean;
  isHit?: boolean;
  testDrive?: boolean;
  images: string[];
  imageCount?: number;
  specs: Record<string, string | number>;
  variants: Variant[];
  colors?: ColorOption[];
  levels?: Level[];
  gender?: Gender;
  surface?: Surface;
  play?: PlayProfile;
  ages?: [number, number];
  createdAt: string;
  popularity: number;
  look?: Record<string, unknown>;
  hidden?: boolean;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  city?: string;
  rating: number;
  text: string;
  level?: Level;
  createdAt: string;
  status: 'approved' | 'pending' | 'rejected';
  verified?: boolean;
  reply?: string;
  /** Invented sample used to preview the design; never shown on a live site unless DEMO_REVIEWS=1. */
  demo?: boolean;
}

/** Card-sized product DTO for client components */
export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  brand: string;
  brandName: string;
  category: CategoryId;
  type: ProductType;
  price: number;
  oldPrice?: number;
  minPrice?: number;
  images: string[];
  isNew?: boolean;
  isHit?: boolean;
  testDrive?: boolean;
  rating: number;
  reviews: number;
  inStock: boolean;
  inShowroom: boolean;
  tagline: string;
  keySpecs: string[];
  variants: { id: string; label: string; stock: number; price?: number }[];
  variantKind?: 'grip' | 'size' | 'color' | 'denomination';
  colors?: { id: string; hex: string; name: string }[];
  levels?: Level[];
}
