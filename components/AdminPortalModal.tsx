'use client';

import React, { useState } from 'react';
import {
  X,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ShieldCheck,
  Check,
  AlertCircle,
  ArrowLeft,
  Loader2,
  Database,
} from 'lucide-react';
import { useFirebaseAuth, BOOTSTRAPPED_ADMIN_EMAIL } from '@/context/FirebaseAuthContext';
import { useProducts } from '@/context/ProductsContext';
import { BRANDS } from '@/data/products';
import {
  ALLOWED_BADGES,
  ALLOWED_CATEGORIES,
  STUDIO_IMAGE_PRESETS,
  validateProductInput,
} from '@/lib/product-validation';
import {
  ConcreteProductCategory,
  Product,
  ProductBadge,
  ProductFormInput,
} from '@/types/product';

interface AdminPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialEditProduct?: Product | null;
}

const EMPTY_FORM: ProductFormInput = {
  name: '',
  brand: 'Aura Botanicals',
  category: 'Serums & Oils',
  price: 48,
  originalPrice: undefined,
  rating: 4.8,
  reviewCount: 0,
  image: STUDIO_IMAGE_PRESETS[0].url,
  badge: undefined,
  volumeOrSize: '30ml / 1.0 fl oz',
  shortDescription: '',
  fullDescription: '',
  keyIngredients: ['Botanical Extract', 'Squalane'],
  skinType: 'All Skin Types',
  features: ['Cruelty-Free', 'Vegan'],
  inStock: true,
};

function productToForm(p: Product): ProductFormInput {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    category: p.category,
    price: p.price,
    originalPrice: p.originalPrice,
    rating: p.rating,
    reviewCount: p.reviewCount,
    image: p.image,
    badge: p.badge,
    volumeOrSize: p.volumeOrSize,
    shortDescription: p.shortDescription,
    fullDescription: p.fullDescription,
    keyIngredients: p.keyIngredients,
    skinType: p.skinType,
    features: p.features,
    inStock: p.inStock,
  };
}

export function AdminPortalModal({
  isOpen,
  onClose,
  initialEditProduct,
}: AdminPortalModalProps) {
  const {
    user,
    isAdmin,
    isSigningIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOut,
  } = useFirebaseAuth();
  const {
    products,
    availableBrands,
    isCatalogSeeded,
    addProduct,
    updateProduct,
    deleteProduct,
    seedInitialCatalog,
  } = useProducts();

  const [mode, setMode] = useState<'list' | 'form'>(
    initialEditProduct ? 'form' : 'list'
  );
  const [editingId, setEditingId] = useState<string | null>(
    initialEditProduct?.id ?? null
  );
  const [formState, setFormState] = useState<ProductFormInput>(
    initialEditProduct ? productToForm(initialEditProduct) : EMPTY_FORM
  );
  const [ingredientsText, setIngredientsText] = useState<string>(
    (initialEditProduct?.keyIngredients ?? EMPTY_FORM.keyIngredients).join(', ')
  );
  const [featuresText, setFeaturesText] = useState<string>(
    (initialEditProduct?.features ?? EMPTY_FORM.features).join(', ')
  );
  const [originalPriceText, setOriginalPriceText] = useState<string>(
    initialEditProduct?.originalPrice !== undefined
      ? String(initialEditProduct.originalPrice)
      : ''
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const brandOptions = Array.from(new Set([...BRANDS, ...availableBrands])).sort();

  const openAddForm = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setIngredientsText(EMPTY_FORM.keyIngredients.join(', '));
    setFeaturesText(EMPTY_FORM.features.join(', '));
    setOriginalPriceText('');
    setFormError(null);
    setStatusMessage(null);
    setMode('form');
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);
    setFormState(productToForm(product));
    setIngredientsText(product.keyIngredients.join(', '));
    setFeaturesText(product.features.join(', '));
    setOriginalPriceText(
      product.originalPrice !== undefined ? String(product.originalPrice) : ''
    );
    setFormError(null);
    setStatusMessage(null);
    setMode('form');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setStatusMessage(null);

    const parsedOriginal =
      originalPriceText.trim() !== '' ? Number(originalPriceText) : undefined;
    const parsedIngredients = ingredientsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedFeatures = featuresText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: ProductFormInput = {
      ...formState,
      originalPrice: parsedOriginal,
      keyIngredients: parsedIngredients,
      features: parsedFeatures,
    };

    const validationError = validateProductInput(payload);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setIsSaving(true);
    try {
      if (editingId) {
        await updateProduct(editingId, payload);
        setStatusMessage(`Updated "${payload.name}" in Firestore.`);
      } else {
        await addProduct(payload);
        setStatusMessage(`Added "${payload.name}" to Firestore catalog.`);
      }
      setMode('list');
      setEditingId(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save product to Firestore.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    setDeletingId(product.id);
    setFormError(null);
    try {
      await deleteProduct(product.id);
      setConfirmDeleteId(null);
      setStatusMessage(`Deleted "${product.name}" from Firestore.`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to delete product.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-[#FAF9F5] border border-[#E7E2DA] shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#E7E2DA] bg-[#F4F1EB]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-[#1A1816] text-[#FAF9F5]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-serif-luxury text-xl sm:text-2xl font-medium text-[#1A1816]">
                  Admin Catalog Studio
                </h2>
                <p className="text-xs text-[#736961]">
                  {isAdmin
                    ? `Signed in as ${user?.email}`
                    : 'Manage cosmetic listings, product details, and pricing'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {user && (
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[#D5CDC2] text-[#473E37] hover:border-[#1A1816] hover:text-[#1A1816] transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-[#877C73] hover:text-[#1A1816] rounded-full hover:bg-[#EAE4DC] transition-colors"
                aria-label="Close Admin Studio"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {!user ? (
              /* State A: Not Logged In */
              <div className="max-w-md mx-auto py-8 text-center space-y-5">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#F2EDE4] flex items-center justify-center text-[#1A1816]">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif-luxury text-2xl text-[#1A1816]">
                    Administrator Sign In
                  </h3>
                  <p className="text-xs sm:text-sm text-[#635B53] leading-relaxed">
                    Sign in with your verified Google administrator account to add, edit, or delete cosmetic products and update prices in Firestore.
                  </p>
                </div>

                {authError && (
                  <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-left text-xs text-red-800">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p>{authError}</p>
                    </div>
                    <button
                      type="button"
                      onClick={clearAuthError}
                      className="text-red-600 hover:text-red-900"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={() => void signInWithGoogle()}
                  className="w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#342F2B] disabled:opacity-60 transition-all shadow-sm"
                >
                  {isSigningIn ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Connecting to Google...</span>
                    </>
                  ) : (
                    <span>Sign In with Google</span>
                  )}
                </button>

                <p className="text-[11px] text-[#877C73]">
                  Authorized admin email: <span className="font-medium text-[#473E37]">{BOOTSTRAPPED_ADMIN_EMAIL}</span>
                </p>
              </div>
            ) : !isAdmin ? (
              /* State B: Signed in as non-admin user */
              <div className="max-w-md mx-auto py-8 text-center space-y-5">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#F2EDE4] flex items-center justify-center text-[#877C73]">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif-luxury text-2xl text-[#1A1816]">
                    Customer Account Active
                  </h3>
                  <p className="text-xs sm:text-sm text-[#635B53] leading-relaxed">
                    You are signed in as <strong className="text-[#1A1816]">{user.email}</strong>. Your Saved Favorites sync automatically with Firebase, while product editing is restricted to the store administrator ({BOOTSTRAPPED_ADMIN_EMAIL}).
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="px-5 py-2.5 rounded-full bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#342F2B] transition-colors"
                  >
                    Switch Account
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-full border border-[#D5CDC2] text-[#3A3531] text-xs font-medium uppercase tracking-wider hover:border-[#1A1816]"
                  >
                    Back to Storefront
                  </button>
                </div>
              </div>
            ) : mode === 'list' ? (
              /* State C1: Admin Product List */
              <div className="space-y-5">
                {statusMessage && (
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-700" />
                      <span>{statusMessage}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStatusMessage(null)}
                      className="text-emerald-700 hover:text-emerald-950"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {formError && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#6B6158]">
                    <span className="font-semibold text-[#1A1816] tabular-nums">
                      {products.length}
                    </span>{' '}
                    active products in catalog
                  </div>

                  <div className="flex items-center gap-2">
                    {!isCatalogSeeded && (
                      <button
                        type="button"
                        onClick={() => void seedInitialCatalog()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D5CDC2] text-xs font-medium text-[#3A3531] hover:border-[#1A1816] transition-colors"
                      >
                        <Database className="h-3.5 w-3.5" />
                        <span>Sync Starter Catalog</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={openAddForm}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#342F2B] transition-colors shadow-sm"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add New Product</span>
                    </button>
                  </div>
                </div>

                {products.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-[#DDD6CC] rounded-xl bg-[#F7F4EE]">
                    <p className="text-sm text-[#635B53] mb-4">
                      No products found in Firestore catalog.
                    </p>
                    <button
                      type="button"
                      onClick={openAddForm}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Create First Product</span>
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#EDE8E0] border border-[#E7E2DA] rounded-xl bg-white overflow-hidden">
                    {products.map((product) => (
                      <div
                        key={product.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:bg-[#FAF9F5] transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover bg-[#F2EDE4] shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[11px] text-[#877C73] uppercase tracking-wider">
                              <span>{product.brand}</span>
                              <span>·</span>
                              <span>{product.category}</span>
                              {!product.inStock && (
                                <span className="text-red-700 font-semibold">· Out of Stock</span>
                              )}
                            </div>
                            <h4 className="font-serif-luxury text-base font-medium text-[#1A1816] truncate">
                              {product.name}
                            </h4>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                          <div className="text-right">
                            <span className="font-sans-clean text-sm font-semibold text-[#1A1816] tabular-nums">
                              ${product.price}
                            </span>
                            {product.originalPrice && (
                              <span className="ml-1.5 text-xs text-[#9E958C] line-through tabular-nums">
                                ${product.originalPrice}
                              </span>
                            )}
                          </div>

                          {confirmDeleteId === product.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={deletingId === product.id}
                                onClick={() => void handleDelete(product)}
                                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
                              >
                                {deletingId === product.id ? 'Deleting...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#DDD6CC] text-xs text-[#524B44] hover:bg-[#F2EDE4]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditForm(product)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD6CC] text-xs font-medium text-[#3A3531] hover:border-[#1A1816] hover:text-[#1A1816] transition-colors"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DDD6CC] text-xs font-medium text-[#8C827A] hover:border-red-300 hover:text-red-600 transition-colors"
                                aria-label={`Delete ${product.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* State C2: Add / Edit Product Form */
              <form onSubmit={handleSave} className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E7E2DA]">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('list');
                      setFormError(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6158] hover:text-[#1A1816]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Product List</span>
                  </button>
                  <span className="font-serif-luxury text-lg font-medium text-[#1A1816]">
                    {editingId ? 'Edit Product & Price' : 'Add New Cosmetic Product'}
                  </span>
                </div>

                {formError && (
                  <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Product Name */}
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                      placeholder="e.g., Aura Radiance Vitamin C Serum"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Brand */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Brand *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      list="cosmetic-brand-suggestions"
                      value={formState.brand}
                      onChange={(e) =>
                        setFormState({ ...formState, brand: e.target.value })
                      }
                      placeholder="Brand name"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    />
                    <datalist id="cosmetic-brand-suggestions">
                      {brandOptions.map((b) => (
                        <option key={b} value={b} />
                      ))}
                    </datalist>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Category *
                    </label>
                    <select
                      value={formState.category}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          category: e.target.value as ConcreteProductCategory,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    >
                      {ALLOWED_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Price (USD) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={10000}
                      step="0.01"
                      value={formState.price}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] tabular-nums focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Original / Compare-at Price */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Original Price (Optional)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      step="0.01"
                      value={originalPriceText}
                      onChange={(e) => setOriginalPriceText(e.target.value)}
                      placeholder="Leave blank if no discount"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] tabular-nums focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Volume or Size */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Volume / Size *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={formState.volumeOrSize}
                      onChange={(e) =>
                        setFormState({ ...formState, volumeOrSize: e.target.value })
                      }
                      placeholder="e.g., 30ml / 1.0 fl oz"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Editorial Badge */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Badge (Optional)
                    </label>
                    <select
                      value={formState.badge ?? ''}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          badge: (e.target.value || undefined) as
                            | ProductBadge
                            | undefined,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    >
                      <option value="">None</option>
                      {ALLOWED_BADGES.map((badge) => (
                        <option key={badge} value={badge}>
                          {badge}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Studio Image Picker & URL */}
                  <div className="sm:col-span-2 space-y-2">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158]">
                      Product Photo *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {STUDIO_IMAGE_PRESETS.map((preset) => {
                        const selected = formState.image === preset.url;
                        return (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() =>
                              setFormState({ ...formState, image: preset.url })
                            }
                            className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all ${
                              selected
                                ? 'border-[#1A1816] bg-[#F2EDE4]'
                                : 'border-[#E7E2DA] bg-white hover:border-[#CFC5B8]'
                            }`}
                          >
                            <img
                              src={preset.url}
                              alt={preset.label}
                              className="w-9 h-9 rounded object-cover shrink-0"
                            />
                            <span className="text-[11px] font-medium text-[#1A1816] leading-tight line-clamp-2">
                              {preset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={500}
                      value={formState.image}
                      onChange={(e) =>
                        setFormState({ ...formState, image: e.target.value })
                      }
                      placeholder="/images/... or https://..."
                      className="w-full px-3.5 py-2 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Short Description */}
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Short Description *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={300}
                      value={formState.shortDescription}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          shortDescription: e.target.value,
                        })
                      }
                      placeholder="Concise one-sentence summary shown on catalog cards"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Full Description */}
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Full Formulation Description *
                    </label>
                    <textarea
                      required
                      rows={3}
                      maxLength={1500}
                      value={formState.fullDescription}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          fullDescription: e.target.value,
                        })
                      }
                      placeholder="Detailed formulation story, texture, and benefits"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Key Ingredients */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Key Ingredients (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={ingredientsText}
                      onChange={(e) => setIngredientsText(e.target.value)}
                      placeholder="Vitamin C, Jojoba Oil, Squalane"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Skin Type */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Recommended Skin Type *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={formState.skinType}
                      onChange={(e) =>
                        setFormState({ ...formState, skinType: e.target.value })
                      }
                      placeholder="e.g., All Skin Types · Sensitive"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Features */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                      Highlights / Features (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={featuresText}
                      onChange={(e) => setFeaturesText(e.target.value)}
                      placeholder="100% Vegan, Cruelty-Free"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] focus:outline-none focus:border-[#1A1816]"
                    />
                  </div>

                  {/* Rating & Stock */}
                  <div className="flex items-end gap-4">
                    <div className="flex-1">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-1.5">
                        Rating (0–5)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={5}
                        step="0.1"
                        value={formState.rating}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            rating: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2.5 bg-white border border-[#DDD6CC] rounded-lg text-xs text-[#1A1816] tabular-nums focus:outline-none focus:border-[#1A1816]"
                      />
                    </div>
                    <label className="flex items-center gap-2 pb-2.5 text-xs font-medium text-[#1A1816] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.inStock}
                        onChange={(e) =>
                          setFormState({ ...formState, inStock: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#1A1816] rounded"
                      />
                      <span>In Stock</span>
                    </label>
                  </div>
                </div>

                {/* Submit Bar */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E7E2DA]">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('list');
                      setFormError(null);
                    }}
                    className="px-5 py-2.5 rounded-full border border-[#D5CDC2] text-xs font-medium text-[#473E37] hover:border-[#1A1816]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#342F2B] disabled:opacity-60 transition-colors"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Saving to Firestore...</span>
                      </>
                    ) : (
                      <span>{editingId ? 'Save Changes' : 'Publish Product'}</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
