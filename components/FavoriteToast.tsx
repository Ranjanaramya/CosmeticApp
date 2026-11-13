'use client';

import React from 'react';
import { Heart, X, Check } from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';

interface FavoriteToastProps {
  onOpenDrawer: () => void;
}

export function FavoriteToast({ onOpenDrawer }: FavoriteToastProps) {
  const { lastToggledItem, dismissToast } = useFavorites();

  if (!lastToggledItem) return null;

  const { product, added } = lastToggledItem;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-center gap-3.5 p-3.5 bg-[#1A1816] text-[#FAF9F5] rounded-xl shadow-xl border border-[#3A3530] max-w-sm">
        <div className={`p-2 rounded-full ${added ? 'bg-[#E8604C]/20 text-[#E8604C]' : 'bg-[#FAF9F5]/10 text-[#DDD6CC]'}`}>
          <Heart className={`h-4 w-4 ${added ? 'fill-[#E8604C]' : ''}`} />
        </div>

        <div className="flex-1 min-w-0 pr-2">
          <p className="text-xs font-medium text-white truncate">
            {added ? 'Added to Saved Favorites' : 'Removed from Favorites'}
          </p>
          <p className="text-[11px] text-[#A89E95] truncate">
            {product.name}
          </p>
        </div>

        {added && (
          <button
            type="button"
            onClick={() => {
              dismissToast();
              onOpenDrawer();
            }}
            className="text-[11px] font-semibold text-[#E8604C] hover:underline whitespace-nowrap px-1"
          >
            View
          </button>
        )}

        <button
          type="button"
          onClick={dismissToast}
          className="text-[#8C827A] hover:text-[#FAF9F5] p-1"
          aria-label="Dismiss toast"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
