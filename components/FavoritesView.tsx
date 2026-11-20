'use client';

import React from 'react';
import { ArrowLeft, Heart, Trash2 } from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import { useFirebaseAuth } from '@/context/FirebaseAuthContext';
import { Product } from '@/types/product';
import { ProductCard } from '@/components/ProductCard';

interface FavoritesViewProps {
  onBackToCatalog: () => void;
  onQuickView: (product: Product) => void;
  onEditProduct?: (product: Product) => void;
  onDeleteProduct?: (productId: string) => Promise<void>;
}

export function FavoritesView({
  onBackToCatalog,
  onQuickView,
  onEditProduct,
  onDeleteProduct,
}: FavoritesViewProps) {
  const { favoriteProducts, favoritesCount, clearFavorites } = useFavorites();
  const { isAdmin, user } = useFirebaseAuth();

  const totalValue = favoriteProducts.reduce((sum, item) => sum + item.price, 0);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#E7E2DA]">
        <div>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#736961] hover:text-[#1A1816] transition-colors mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Catalog</span>
          </button>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-normal tracking-tight text-[#1A1816]">
            Saved Favorites
          </h1>
          <p className="font-sans-clean text-xs sm:text-sm text-[#736961] mt-1">
            {favoritesCount} {favoritesCount === 1 ? 'formulation' : 'formulations'} saved
            {user?.emailVerified
              ? ' · Synced with your Firebase account'
              : ' · Saved locally in your browser'}
          </p>
        </div>

        {favoriteProducts.length > 0 && (
          <div className="flex flex-wrap items-center gap-4">
            <div className="px-4 py-2.5 rounded-xl bg-[#F4F1EB] border border-[#E7E2DA]">
              <span className="text-[11px] uppercase tracking-wider text-[#877C73] block">
                Total Catalog Value
              </span>
              <span className="font-sans-clean text-lg font-semibold text-[#1A1816] tabular-nums">
                ${totalValue}
              </span>
            </div>
            <button
              type="button"
              onClick={clearFavorites}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#DDD6CC] text-xs font-medium text-[#524B44] hover:border-red-300 hover:text-red-700 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      {favoriteProducts.length === 0 ? (
        <div className="mt-10 py-20 px-4 text-center rounded-2xl border border-dashed border-[#DDD6CC] bg-[#F7F4EE]">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#EAE4DC] flex items-center justify-center text-[#8C827A] mb-4">
            <Heart className="h-7 w-7 stroke-[1.5]" />
          </div>
          <h2 className="font-serif-luxury text-2xl font-medium text-[#1A1816] mb-2">
            Your Saved Favorites List is Empty
          </h2>
          <p className="text-xs sm:text-sm text-[#70665E] max-w-md mx-auto leading-relaxed mb-6">
            Tap the heart icon on any cosmetic formulation in the catalog to save it here for quick comparison and reference.
          </p>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="px-6 py-3 bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-[#342F2B] transition-colors"
          >
            Browse Cosmetics Catalog
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {favoriteProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={onQuickView}
              isAdmin={isAdmin}
              onEditProduct={onEditProduct}
              onDeleteProduct={onDeleteProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}
