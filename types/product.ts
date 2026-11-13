export type ProductCategory =
  | 'All'
  | 'Serums & Oils'
  | 'Cleansers'
  | 'Moisturizers & Creams'
  | 'Makeup & Lips'
  | 'Toners & Essences'
  | 'Fragrance & Body';

export type ConcreteProductCategory = Exclude<ProductCategory, 'All'>;

export type ProductBadge =
  | 'Bestseller'
  | 'Award Winner'
  | 'Organic'
  | 'Limited Batch'
  | 'New';

export type ProductBrand = string;

export interface Product {
  id: string;
  name: string;
  brand: ProductBrand;
  category: ConcreteProductCategory;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  badge?: ProductBadge;
  volumeOrSize: string;
  shortDescription: string;
  fullDescription: string;
  keyIngredients: string[];
  skinType: string;
  features: string[];
  inStock: boolean;
  createdBy?: string;
}

export interface ProductFormInput {
  id?: string;
  name: string;
  brand: string;
  category: ConcreteProductCategory;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  badge?: ProductBadge;
  volumeOrSize: string;
  shortDescription: string;
  fullDescription: string;
  keyIngredients: string[];
  skinType: string;
  features: string[];
  inStock: boolean;
}
