'use client';

import React from 'react';
import { X, Heart, Star, Check, Sparkles, Shield, Droplets } from 'lucide-react';
import { Product } from '@/types/product';
import { useFavorites } from '@/context/FavoritesContext';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const { isFavorite, toggleFavorite } = useFavorites();

  if (!product) return null;

  const favorited = isFavorite(product.id);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div className="relative transform overflow-hidden rounded-2xl bg-[#FAF9F5] text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-3xl border border-[#E7E2DA]">
          
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 text-[#877C73] hover:text-[#1A1816] rounded-full bg-[#FAF9F5]/80 hover:bg-[#FAF9F5] backdrop-blur-sm transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
            
            {/* Left Column: Product Photography */}
            <div className="md:col-span-5 relative bg-[#F2EDE4] flex items-center justify-center min-h-[320px] md:min-h-full p-6">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full max-h-[420px] object-cover rounded-xl shadow-sm"
                loading="eager"
                referrerPolicy="no-referrer"
              />
              {product.badge && (
                <div className="absolute top-6 left-6 bg-[#1A1816] text-[#FAF9F5] text-[10px] font-semibold uppercase tracking-widest px-3 py-1 rounded">
                  {product.badge}
                </div>
              )}
            </div>

            {/* Right Column: Specifications & Actions */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                
                {/* Brand & Volume Header */}
                <div className="flex items-center justify-between text-xs uppercase tracking-widest text-[#877C73] mb-2">
                  <span className="font-semibold text-[#6E635A]">{product.brand}</span>
                  <span className="font-mono text-[11px] lowercase tracking-normal">{product.volumeOrSize}</span>
                </div>

                {/* Title */}
                <h3 className="font-serif-luxury text-2xl sm:text-3xl font-medium text-[#1A1816] leading-tight mb-3">
                  {product.name}
                </h3>

                {/* Price and Rating */}
                <div className="flex items-center gap-4 mb-5 pb-4 border-b border-[#EDE8E0]">
                  <div className="flex items-baseline gap-2">
                    <span className="font-sans-clean text-2xl font-semibold text-[#1A1816] tabular-nums">
                      ${product.price}
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-[#9E958C] line-through tabular-nums">
                        ${product.originalPrice}
                      </span>
                    )}
                  </div>
                  <div className="h-4 w-px bg-[#DDD6CC]" />
                  <div className="flex items-center gap-1.5 text-xs text-[#524B44]">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-[#D4A373] text-[#D4A373]"
                        />
                      ))}
                    </div>
                    <span className="font-medium tabular-nums ml-1">{product.rating}</span>
                    <span className="text-[#8F847B]">({product.reviewCount} reviews)</span>
                  </div>
                </div>

                {/* Description */}
                <p className="font-sans-clean text-xs sm:text-sm text-[#5C534B] leading-relaxed mb-5">
                  {product.fullDescription}
                </p>

                {/* Key Botanical Ingredients */}
                <div className="mb-5 bg-[#F4F1EB] p-4 rounded-xl border border-[#E7E2DA]">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B6158] mb-2">
                    <Droplets className="h-3.5 w-3.5 text-[#877C73]" />
                    <span>Botanical Actives</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-xs text-[#423A33]">
                    {product.keyIngredients.map((ing, idx) => (
                      <span key={idx} className="bg-[#FAF9F5] px-2.5 py-1 rounded text-[11px] border border-[#E2DBD1]">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Suitability */}
                <div className="text-xs text-[#736961] mb-6 flex items-baseline gap-2">
                  <span className="font-semibold text-[#1A1816] uppercase tracking-wider text-[11px]">Recommended For:</span>
                  <span>{product.skinType}</span>
                </div>

              </div>

              {/* Action Buttons: Clear Save to Favorites Button + Catalog Note */}
              <div className="space-y-3 pt-4 border-t border-[#EDE8E0]">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(product.id)}
                    className={`flex-1 flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                      favorited
                        ? 'bg-[#E8604C] text-[#FAF9F5] shadow-sm hover:bg-[#D64E3A]'
                        : 'bg-[#1A1816] text-[#FAF9F5] hover:bg-[#342F2B]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${favorited ? 'fill-[#FAF9F5]' : ''}`} />
                    <span>{favorited ? 'Saved in Your Favorites' : 'Save to Favorites'}</span>
                  </button>
                </div>

                <div className="text-center">
                  <span className="text-[11px] text-[#8C827A]">
                    Product catalog preview · Direct client wishlist without payment gateway
                  </span>
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
