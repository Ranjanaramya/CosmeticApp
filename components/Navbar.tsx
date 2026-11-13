'use client';

import React from 'react';
import { Heart } from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import { useFirebaseAuth } from '@/context/FirebaseAuthContext';
import { ProductCategory } from '@/types/product';

interface NavbarProps {
  onSelectCategory?: (category: ProductCategory) => void;
  selectedCategory?: ProductCategory;
  onOpenFavorites: () => void;
  onOpenAdmin: () => void;
  showOnlyFavorites?: boolean;
}

export function Navbar({
  onSelectCategory,
  selectedCategory,
  onOpenFavorites,
  onOpenAdmin,
  showOnlyFavorites,
}: NavbarProps) {
  const { favoritesCount } = useFavorites();
  const { isAdmin, user } = useFirebaseAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E7E2DA] bg-[#FAF9F5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        
        {/* Zone 1: Single element wordmark */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onSelectCategory?.('All');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-2xl md:text-3xl font-serif-luxury font-normal tracking-tight text-[#1A1816] hover:text-[#574F47] transition-colors whitespace-nowrap shrink-0"
        >
          Élixir Botanique
        </a>

        {/* Zone 2: 5 clean single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium tracking-wide uppercase text-[#574F47]">
          <button
            type="button"
            onClick={() => onSelectCategory?.('All')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 relative ${
              selectedCategory === 'All' && !showOnlyFavorites
                ? 'text-[#1A1816] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#1A1816]'
                : 'hover:text-[#1A1816]'
            }`}
          >
            All Curations
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory?.('Serums & Oils')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 relative ${
              selectedCategory === 'Serums & Oils' && !showOnlyFavorites
                ? 'text-[#1A1816] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#1A1816]'
                : 'hover:text-[#1A1816]'
            }`}
          >
            Serums & Oils
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory?.('Cleansers')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 relative ${
              selectedCategory === 'Cleansers' && !showOnlyFavorites
                ? 'text-[#1A1816] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#1A1816]'
                : 'hover:text-[#1A1816]'
            }`}
          >
            Cleansers
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory?.('Moisturizers & Creams')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 relative ${
              selectedCategory === 'Moisturizers & Creams' && !showOnlyFavorites
                ? 'text-[#1A1816] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#1A1816]'
                : 'hover:text-[#1A1816]'
            }`}
          >
            Moisturizers
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="transition-colors whitespace-nowrap shrink-0 py-1 text-[#1A1816] hover:text-[#6B6158] underline underline-offset-4 decoration-[#D1C9BE] hover:decoration-[#1A1816]"
          >
            {isAdmin ? 'Admin Studio' : user ? 'Account' : 'Admin Login'}
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action (The Clear Saved Favorites Button) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenFavorites}
            className={`group relative flex items-center gap-2.5 px-4 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-200 whitespace-nowrap shrink-0 ${
              favoritesCount > 0
                ? 'bg-[#1A1816] text-[#FAF9F5] shadow-sm hover:bg-[#302B27] active:scale-[0.98]'
                : 'border border-[#D1C9BE] text-[#3A3531] bg-[#FAF9F5] hover:border-[#1A1816] hover:text-[#1A1816]'
            }`}
            aria-label={`View Saved Favorites (${favoritesCount} items)`}
          >
            <Heart
              className={`h-4 w-4 transition-transform group-hover:scale-110 ${
                favoritesCount > 0 ? 'fill-[#E8604C] text-[#E8604C]' : 'text-current'
              }`}
            />
            <span className="font-sans-clean font-semibold">Saved Favorites</span>
            <span
              className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold rounded-full tabular-nums ${
                favoritesCount > 0
                  ? 'bg-[#FAF9F5] text-[#1A1816]'
                  : 'bg-[#EAE4DC] text-[#6E655E]'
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
