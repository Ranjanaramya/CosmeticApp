'use client';

import React from 'react';
import { X, Heart, Trash2, ArrowRight, Sparkles } from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import { Product } from '@/types/product';

interface FavoritesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onQuickView: (product: Product) => void;
  onBrowseCatalog: () => void;
}

export function FavoritesDrawer({
  isOpen,
  onClose,
  onQuickView,
  onBrowseCatalog,
}: FavoritesDrawerProps) {
  const { favoriteProducts, favoritesCount, removeFavorite, clearFavorites } = useFavorites();

  if (!isOpen) return null;

  const totalValue = favoriteProducts.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md bg-[#FAF9F5] shadow-2xl flex flex-col border-l border-[#E7E2DA]">
          
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#E7E2DA] bg-[#F4F1EB]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-[#FAF9F5] rounded-full text-[#E8604C] shadow-sm">
                <Heart className="h-4 w-4 fill-[#E8604C]" />
              </div>
              <div>
                <h2 className="font-serif-luxury text-xl font-medium text-[#1A1816]">
                  Saved Favorites
                </h2>
                <p className="text-xs text-[#877C73]">
                  {favoritesCount} {favoritesCount === 1 ? 'item' : 'items'} in your wishlist
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-[#877C73] hover:text-[#1A1816] rounded-full hover:bg-[#EAE4DC] transition-colors"
              aria-label="Close favorites panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {favoriteProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="w-16 h-16 rounded-full bg-[#F2EDE4] flex items-center justify-center text-[#8C827A] mb-4">
                  <Heart className="h-7 w-7 stroke-[1.5]" />
                </div>
                <h3 className="font-serif-luxury text-xl text-[#1A1816] mb-2">
                  Your Wishlist is Empty
                </h3>
                <p className="text-xs text-[#70665E] max-w-xs leading-relaxed mb-6">
                  Save your favorite botanical serums, creams, and lip formulations by tapping the heart icon on any product.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBrowseCatalog();
                  }}
                  className="px-6 py-2.5 bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-[#342F2B] transition-colors"
                >
                  Discover Products
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#877C73] pb-2 border-b border-[#EDE8E0]">
                  <span>Your Curated Selection</span>
                  <button
                    onClick={clearFavorites}
                    className="hover:text-[#E8604C] transition-colors text-[11px] underline underline-offset-2"
                  >
                    Clear All
                  </button>
                </div>

                {favoriteProducts.map((product) => (
                  <div
                    key={product.id}
                    className="group relative flex gap-4 p-3.5 bg-white border border-[#EDE8E0] rounded-xl hover:border-[#D1C9BE] transition-all"
                  >
                    {/* Thumbnail */}
                    <div
                      onClick={() => {
                        onQuickView(product);
                      }}
                      className="relative w-20 h-20 rounded-lg overflow-hidden bg-[#F2EDE4] shrink-0 cursor-pointer"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex flex-col flex-1 justify-between min-w-0">
                      <div>
                        <div className="text-[11px] font-medium uppercase tracking-wider text-[#877C73] truncate">
                          {product.brand}
                        </div>
                        <h4
                          onClick={() => {
                            onQuickView(product);
                          }}
                          className="font-serif-luxury text-sm font-medium text-[#1A1816] truncate hover:text-[#695F56] cursor-pointer"
                        >
                          {product.name}
                        </h4>
                        <div className="text-[11px] text-[#70665E]">
                          {product.volumeOrSize}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="font-sans-clean text-sm font-semibold text-[#1A1816] tabular-nums">
                          ${product.price}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onQuickView(product)}
                            className="text-[11px] text-[#524B44] hover:text-[#1A1816] underline underline-offset-2"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFavorite(product.id)}
                            className="p-1 text-[#9E958C] hover:text-[#E8604C] transition-colors"
                            title="Remove from favorites"
                            aria-label={`Remove ${product.name} from favorites`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer with Catalog Summary */}
          {favoriteProducts.length > 0 && (
            <div className="p-6 border-t border-[#E7E2DA] bg-[#F4F1EB] space-y-3">
              <div className="flex items-center justify-between text-xs text-[#524B44]">
                <span>Total Catalog Value</span>
                <span className="font-sans-clean text-base font-semibold text-[#1A1816] tabular-nums">
                  ${totalValue}
                </span>
              </div>
              <p className="text-[11px] text-[#877C73] leading-relaxed">
                No payment gateway active. Your wishlist stays saved across visits and syncs with Firebase when signed in.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseCatalog();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-[#342F2B] transition-colors shadow-sm"
              >
                <span>Continue Exploring Catalog</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
