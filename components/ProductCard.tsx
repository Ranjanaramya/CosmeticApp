'use client';

import React, { useState } from 'react';
import { Heart, Eye, Star, Pencil, Trash2 } from 'lucide-react';
import { Product } from '@/types/product';
import { useFavorites } from '@/context/FavoritesContext';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  isAdmin?: boolean;
  onEditProduct?: (product: Product) => void;
  onDeleteProduct?: (productId: string) => Promise<void>;
}

export function ProductCard({
  product,
  onQuickView,
  isAdmin,
  onEditProduct,
  onDeleteProduct,
}: ProductCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(product.id);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!onDeleteProduct) return;
    setIsDeleting(true);
    try {
      await onDeleteProduct(product.id);
    } finally {
      setIsDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <article className="group relative flex flex-col bg-[#FAF9F5] border border-[#E7E2DA] rounded-xl overflow-hidden hover:border-[#CFC5B8] hover:shadow-md transition-all duration-300">
      
      {/* Product Image Slot */}
      <div className="relative aspect-[4/3] sm:aspect-[1/1] w-full overflow-hidden bg-[#F2EDE4]">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            target.style.display = 'none';
          }}
        />

        {/* Subtle status tag (max 1 clean text tag) */}
        {product.badge && (
          <div className="absolute top-3 left-3 bg-[#1A1816]/90 backdrop-blur-sm text-[#FAF9F5] text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded">
            {product.badge}
          </div>
        )}

        {/* Clear Favorite Toggle Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          className={`absolute top-3 right-3 p-2.5 rounded-full transition-all duration-200 z-10 shadow-sm ${
            favorited
              ? 'bg-[#FAF9F5] text-[#E8604C] hover:scale-110 ring-1 ring-[#E8604C]/30'
              : 'bg-[#FAF9F5]/90 text-[#6B6158] hover:text-[#1A1816] hover:bg-[#FAF9F5] hover:scale-110'
          }`}
          title={favorited ? 'Remove from Saved Favorites' : 'Save to Favorites'}
          aria-label={favorited ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
        >
          <Heart
            className={`h-4 w-4 transition-transform duration-200 ${
              favorited ? 'fill-[#E8604C] scale-110' : 'stroke-[1.75]'
            }`}
          />
        </button>

        {/* Quick View overlay button */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none group-hover:pointer-events-auto">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#FAF9F5]/95 backdrop-blur-sm text-[#1A1816] text-xs font-semibold uppercase tracking-wider rounded-lg shadow-md hover:bg-[#1A1816] hover:text-[#FAF9F5] transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Quick View Details</span>
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="flex flex-col flex-1 p-5">
        
        {/* Brand & Volume/Size Header */}
        <div className="flex items-center justify-between text-xs text-[#877C73] uppercase tracking-wider mb-1.5">
          <span className="font-medium text-[#70665E]">{product.brand}</span>
          <span className="text-[11px] font-mono lowercase tracking-normal">{product.volumeOrSize}</span>
        </div>

        {/* Product Title */}
        <h3
          onClick={() => onQuickView(product)}
          className="font-serif-luxury text-lg font-medium text-[#1A1816] leading-snug hover:text-[#695F56] transition-colors cursor-pointer mb-2"
        >
          {product.name}
        </h3>

        {/* Short Editorial Description */}
        <p className="font-sans-clean text-xs text-[#635B53] line-clamp-2 leading-relaxed mb-4 flex-1">
          {product.shortDescription}
        </p>

        {/* Footer: Price, Rating & Stock */}
        <div className="pt-3 border-t border-[#EDE8E0] flex items-center justify-between mt-auto">
          
          <div className="flex items-baseline gap-2">
            <span className="font-sans-clean text-lg font-semibold text-[#1A1816] tabular-nums">
              ${product.price}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-[#9E958C] line-through tabular-nums">
                ${product.originalPrice}
              </span>
            )}
            {!product.inStock && (
              <span className="text-[11px] text-red-700 font-medium">
                Out of stock
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs text-[#524B44]">
            <Star className="h-3.5 w-3.5 fill-[#D4A373] text-[#D4A373]" />
            <span className="font-medium tabular-nums">{product.rating}</span>
            <span className="text-[#8F847B] text-[11px]">({product.reviewCount})</span>
          </div>

        </div>

        {/* Inline Admin Controls when signed in as verified Admin */}
        {isAdmin && (
          <div className="mt-3 pt-3 border-t border-dashed border-[#E2DBD1] flex items-center justify-between gap-2">
            {confirmingDelete ? (
              <div className="flex items-center justify-between w-full gap-2">
                <span className="text-[11px] font-medium text-red-700">Delete item?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => void handleConfirmDelete()}
                    className="px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700 disabled:opacity-50"
                  >
                    {isDeleting ? '...' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="px-2 py-1 rounded border border-[#DDD6CC] text-[11px] text-[#524B44]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onEditProduct?.(product)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-[#DDD6CC] text-xs font-medium text-[#1A1816] hover:bg-[#F2EDE4] transition-colors"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Edit Details / Price</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center justify-center p-1.5 rounded-lg border border-[#DDD6CC] text-[#8C827A] hover:border-red-300 hover:text-red-600 transition-colors"
                  title="Delete Product"
                  aria-label={`Delete ${product.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        )}

      </div>

    </article>
  );
}
