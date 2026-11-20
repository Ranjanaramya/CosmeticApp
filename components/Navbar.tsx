'use client';

import React from 'react';
import { Heart } from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import { useFirebaseAuth } from '@/context/FirebaseAuthContext';
import { ProductCategory } from '@/types/product';

export type SpaView = 'catalog' | 'favorites' | 'admin';

interface NavbarProps {
  activeView: SpaView;
  onNavigate: (view: SpaView, category?: ProductCategory) => void;
  selectedCategory: ProductCategory;
}

export function Navbar({
  activeView,
  onNavigate,
  selectedCategory,
}: NavbarProps) {
  const { favoritesCount } = useFavorites();
  const { isAdmin, user } = useFirebaseAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#F3E8EC] bg-[#FFF8FA]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        
        {/* Zone 1: Single element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('catalog', 'All')}
          className="text-2xl md:text-3xl font-serif-luxury font-normal tracking-tight text-[#9F1239] hover:text-[#BE123C] transition-colors whitespace-nowrap shrink-0"
        >
          Élixir Botanique
        </button>

        {/* Zone 2: 4 clean single-line SPA nav links */}
        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium tracking-wide uppercase text-[#6B5B63]">
          <button
            type="button"
            onClick={() => onNavigate('catalog', 'All')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 relative ${
              activeView === 'catalog' && selectedCategory === 'All'
                ? 'text-[#9F1239] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#E11D48]'
                : 'hover:text-[#9F1239]'
            }`}
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => onNavigate('catalog', 'Serums & Oils')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 relative ${
              activeView === 'catalog' && selectedCategory === 'Serums & Oils'
                ? 'text-[#9F1239] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#E11D48]'
                : 'hover:text-[#9F1239]'
            }`}
          >
            Serums & Oils
          </button>
          <button
            type="button"
            onClick={() => onNavigate('catalog', 'Cleansers')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 relative ${
              activeView === 'catalog' && selectedCategory === 'Cleansers'
                ? 'text-[#9F1239] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#E11D48]'
                : 'hover:text-[#9F1239]'
            }`}
          >
            Cleansers
          </button>
          <button
            type="button"
            onClick={() => onNavigate('catalog', 'Moisturizers & Creams')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 relative ${
              activeView === 'catalog' && selectedCategory === 'Moisturizers & Creams'
                ? 'text-[#9F1239] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#E11D48]'
                : 'hover:text-[#9F1239]'
            }`}
          >
            Moisturizers
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action (Saved Favorites SPA View Switcher) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              onNavigate(activeView === 'favorites' ? 'catalog' : 'favorites')
            }
            className={`group relative flex items-center gap-2.5 px-4 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-200 whitespace-nowrap shrink-0 ${
              activeView === 'favorites'
                ? 'bg-[#E11D48] text-white shadow-sm'
                : favoritesCount > 0
                  ? 'bg-[#E11D48] text-white shadow-sm hover:bg-[#BE123C] active:scale-[0.98]'
                  : 'border border-[#E7D2D9] text-[#5D4A53] bg-white hover:border-[#E11D48] hover:text-[#9F1239]'
            }`}
            aria-label={`View Saved Favorites (${favoritesCount} items)`}
          >
            <Heart
              className={`h-4 w-4 transition-transform group-hover:scale-110 ${
                activeView === 'favorites'
                  ? 'fill-white text-white'
                  : favoritesCount > 0
                    ? 'fill-white text-white'
                    : 'text-current'
              }`}
            />
            <span className="font-sans-clean font-semibold">Saved Favorites</span>
            <span
              className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold rounded-full tabular-nums ${
                activeView === 'favorites'
                  ? 'bg-white/20 text-white'
                  : favoritesCount > 0
                    ? 'bg-white text-[#9F1239]'
                    : 'bg-[#FCE7EF] text-[#9F1239]'
              }`}
            >
              {favoritesCount}
            </span>
          </button>
        </div>

      </div>
    </header>
  );
}
