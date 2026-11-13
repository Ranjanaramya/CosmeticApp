import { ConcreteProductCategory, ProductBadge, ProductFormInput } from '@/types/product';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MIN: 1,
  ID_MAX: 128,
  NAME_MIN: 2,
  NAME_MAX: 120,
  BRAND_MIN: 2,
  BRAND_MAX: 60,
  IMAGE_MIN: 1,
  IMAGE_MAX: 500,
  VOLUME_MIN: 1,
  VOLUME_MAX: 60,
  SHORT_DESC_MIN: 5,
  SHORT_DESC_MAX: 300,
  FULL_DESC_MIN: 5,
  FULL_DESC_MAX: 1500,
  SKIN_TYPE_MIN: 2,
  SKIN_TYPE_MAX: 150,
  INGREDIENTS_MAX: 12,
  FEATURES_MAX: 10,
  ITEM_LABEL_MAX: 80,
  PRICE_MAX: 10000,
  REVIEW_COUNT_MAX: 1000000,
} as const;

export const ALLOWED_CATEGORIES: ConcreteProductCategory[] = [
  'Serums & Oils',
  'Cleansers',
  'Moisturizers & Creams',
  'Makeup & Lips',
  'Toners & Essences',
  'Fragrance & Body',
];

export const ALLOWED_BADGES: ProductBadge[] = [
  'Bestseller',
  'Award Winner',
  'Organic',
  'Limited Batch',
  'New',
];

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Amber Glass Serum',
    url: '/images/cosmetic_amber_serum_1794190994426.jpg',
  },
  {
    label: 'Velvet Terracotta Lipstick',
    url: '/images/cosmetic_velvet_lipstick_1794190993995.jpg',
  },
  {
    label: 'Frosted Botanical Crème',
    url: '/images/cosmetic_hydrating_cream_1794190995556.jpg',
  },
  {
    label: 'Foaming Cleanser Pump',
    url: '/images/cosmetic_botanical_cleanser_1794190994492.jpg',
  },
];

export function generateProductId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 7);
  const candidate = `prod-${slug || 'item'}-${suffix}`;
  return candidate.slice(0, BLUEPRINT_LIMITS.ID_MAX);
}

export function validateProductInput(input: ProductFormInput): string | null {
  const name = input.name.trim();
  if (name.length < BLUEPRINT_LIMITS.NAME_MIN || name.length > BLUEPRINT_LIMITS.NAME_MAX) {
    return `Product name must be between ${BLUEPRINT_LIMITS.NAME_MIN} and ${BLUEPRINT_LIMITS.NAME_MAX} characters.`;
  }

  const brand = input.brand.trim();
  if (brand.length < BLUEPRINT_LIMITS.BRAND_MIN || brand.length > BLUEPRINT_LIMITS.BRAND_MAX) {
    return `Brand must be between ${BLUEPRINT_LIMITS.BRAND_MIN} and ${BLUEPRINT_LIMITS.BRAND_MAX} characters.`;
  }

  if (!ALLOWED_CATEGORIES.includes(input.category)) {
    return 'Please select a valid product category.';
  }

  if (!Number.isFinite(input.price) || input.price <= 0 || input.price > BLUEPRINT_LIMITS.PRICE_MAX) {
    return `Price must be greater than $0 and at most $${BLUEPRINT_LIMITS.PRICE_MAX}.`;
  }

  if (
    input.originalPrice !== undefined &&
    (!Number.isFinite(input.originalPrice) ||
      input.originalPrice <= 0 ||
      input.originalPrice > BLUEPRINT_LIMITS.PRICE_MAX)
  ) {
    return `Original price must be greater than $0 and at most $${BLUEPRINT_LIMITS.PRICE_MAX}.`;
  }

  if (!Number.isFinite(input.rating) || input.rating < 0 || input.rating > 5) {
    return 'Rating must be between 0 and 5.';
  }

  if (
    !Number.isFinite(input.reviewCount) ||
    input.reviewCount < 0 ||
    input.reviewCount > BLUEPRINT_LIMITS.REVIEW_COUNT_MAX
  ) {
    return 'Review count must be non-negative.';
  }

  const image = input.image.trim();
  if (image.length < BLUEPRINT_LIMITS.IMAGE_MIN || image.length > BLUEPRINT_LIMITS.IMAGE_MAX) {
    return `Image path/URL must be between 1 and ${BLUEPRINT_LIMITS.IMAGE_MAX} characters.`;
  }

  const volume = input.volumeOrSize.trim();
  if (volume.length < BLUEPRINT_LIMITS.VOLUME_MIN || volume.length > BLUEPRINT_LIMITS.VOLUME_MAX) {
    return `Volume/size must be between 1 and ${BLUEPRINT_LIMITS.VOLUME_MAX} characters.`;
  }

  const shortDesc = input.shortDescription.trim();
  if (
    shortDesc.length < BLUEPRINT_LIMITS.SHORT_DESC_MIN ||
    shortDesc.length > BLUEPRINT_LIMITS.SHORT_DESC_MAX
  ) {
    return `Short description must be between ${BLUEPRINT_LIMITS.SHORT_DESC_MIN} and ${BLUEPRINT_LIMITS.SHORT_DESC_MAX} characters.`;
  }

  const fullDesc = input.fullDescription.trim();
  if (
    fullDesc.length < BLUEPRINT_LIMITS.FULL_DESC_MIN ||
    fullDesc.length > BLUEPRINT_LIMITS.FULL_DESC_MAX
  ) {
    return `Full description must be between ${BLUEPRINT_LIMITS.FULL_DESC_MIN} and ${BLUEPRINT_LIMITS.FULL_DESC_MAX} characters.`;
  }

  const skinType = input.skinType.trim();
  if (
    skinType.length < BLUEPRINT_LIMITS.SKIN_TYPE_MIN ||
    skinType.length > BLUEPRINT_LIMITS.SKIN_TYPE_MAX
  ) {
    return `Skin type recommendation must be between ${BLUEPRINT_LIMITS.SKIN_TYPE_MIN} and ${BLUEPRINT_LIMITS.SKIN_TYPE_MAX} characters.`;
  }

  if (input.badge && !ALLOWED_BADGES.includes(input.badge)) {
    return 'Please select a valid editorial badge.';
  }

  if (input.keyIngredients.length > BLUEPRINT_LIMITS.INGREDIENTS_MAX) {
    return `Maximum ${BLUEPRINT_LIMITS.INGREDIENTS_MAX} key ingredients allowed.`;
  }

  if (input.features.length > BLUEPRINT_LIMITS.FEATURES_MAX) {
    return `Maximum ${BLUEPRINT_LIMITS.FEATURES_MAX} feature highlights allowed.`;
  }

  return null;
}

export function sanitizeProductInput(input: ProductFormInput): ProductFormInput {
  return {
    id: input.id?.trim(),
    name: input.name.trim().slice(0, BLUEPRINT_LIMITS.NAME_MAX),
    brand: input.brand.trim().slice(0, BLUEPRINT_LIMITS.BRAND_MAX),
    category: input.category,
    price: Math.round(Number(input.price) * 100) / 100,
    originalPrice:
      input.originalPrice !== undefined && input.originalPrice > 0
        ? Math.round(Number(input.originalPrice) * 100) / 100
        : undefined,
    rating: Math.min(5, Math.max(0, Math.round(Number(input.rating) * 10) / 10)),
    reviewCount: Math.max(0, Math.round(Number(input.reviewCount))),
    image: input.image.trim().slice(0, BLUEPRINT_LIMITS.IMAGE_MAX),
    badge: input.badge,
    volumeOrSize: input.volumeOrSize.trim().slice(0, BLUEPRINT_LIMITS.VOLUME_MAX),
    shortDescription: input.shortDescription.trim().slice(0, BLUEPRINT_LIMITS.SHORT_DESC_MAX),
    fullDescription: input.fullDescription.trim().slice(0, BLUEPRINT_LIMITS.FULL_DESC_MAX),
    keyIngredients: input.keyIngredients
      .map((s) => s.trim().slice(0, BLUEPRINT_LIMITS.ITEM_LABEL_MAX))
      .filter(Boolean)
      .slice(0, BLUEPRINT_LIMITS.INGREDIENTS_MAX),
    skinType: input.skinType.trim().slice(0, BLUEPRINT_LIMITS.SKIN_TYPE_MAX),
    features: input.features
      .map((s) => s.trim().slice(0, BLUEPRINT_LIMITS.ITEM_LABEL_MAX))
      .filter(Boolean)
      .slice(0, BLUEPRINT_LIMITS.FEATURES_MAX),
    inStock: Boolean(input.inStock),
  };
}
