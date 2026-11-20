'use client';

import React from 'react';
import { Search, X, Heart, RotateCcw } from 'lucide-react';
import { ProductCategory, ProductBrand } from '@/types/product';
import { CATEGORIES } from '@/data/products';

interface FilterToolbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: ProductCategory;
  setSelectedCategory: (cat: ProductCategory) => void;
  selectedBrand: ProductBrand | 'All';
  setSelectedBrand: (brand: ProductBrand | 'All') => void;
  brands: string[];
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'rating';
  setSortBy: (sort: 'featured' | 'price-asc' | 'price-desc' | 'rating') => void;
  maxPrice: number;
  setMaxPrice: (price: number) => void;
  maxPriceCeiling: number;
  showOnlyFavorites: boolean;
  setShowOnlyFavorites: (show: boolean) => void;
  favoritesCount: number;
  totalFilteredCount: number;
  totalCount: number;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

export function FilterToolbar({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedBrand,
  setSelectedBrand,
  brands,
  sortBy,
  setSortBy,
  maxPrice,
  setMaxPrice,
  maxPriceCeiling,
  showOnlyFavorites,
  setShowOnlyFavorites,
  favoritesCount,
  totalFilteredCount,
  totalCount,
  onResetFilters,
  hasActiveFilters,
}: FilterToolbarProps) {
  return (
    <div id="catalog-section" className="w-full space-y-6 pt-4 pb-2">
      
      {/* Top Row: Search, Show Favorites Quick Toggle, Sort Dropdown */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C08497]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product, ingredient, or ritual..."
            className="w-full pl-10 pr-9 py-2.5 bg-white border border-[#E7D2D9] rounded-full text-xs font-sans-clean text-[#2D2328] placeholder-[#A38E97] focus:outline-none focus:border-[#E11D48] focus:ring-1 focus:ring-[#E11D48] transition-colors shadow-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#A38E97] hover:text-[#2D2328]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Right side controls: Favorites quick-filter toggle + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          
          <button
            type="button"
            onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full text-xs font-medium tracking-wide uppercase transition-all duration-200 whitespace-nowrap shadow-sm ${
              showOnlyFavorites
                ? 'bg-[#E11D48] text-white'
                : 'border border-[#E7D2D9] bg-white text-[#5D4A53] hover:border-[#E11D48] hover:text-[#9F1239]'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                showOnlyFavorites ? 'fill-white text-white' : 'fill-[#E11D48] text-[#E11D48]'
              }`}
            />
            <span>Favorites Only</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                showOnlyFavorites ? 'bg-white/20 text-white' : 'bg-[#FCE7EF] text-[#9F1239]'
              }`}
            >
              {favoritesCount}
            </span>
          </button>

          <div className="flex items-center gap-2 text-xs text-[#6B5B63]">
            <span className="hidden sm:inline text-[#A38E97] uppercase tracking-wider text-[11px]">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating')}
              className="bg-white border border-[#E7D2D9] rounded-full px-3.5 py-2 text-xs font-medium text-[#2D2328] focus:outline-none focus:border-[#E11D48] cursor-pointer shadow-sm"
            >
              <option value="featured">Featured Curations</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

        </div>

      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-all shadow-sm ${
                isActive
                  ? 'bg-[#E11D48] text-white'
                  : 'bg-white border border-[#E7D2D9] text-[#5D4A53] hover:border-[#E11D48] hover:text-[#9F1239]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Secondary Filter Bar: Brand Filter & Max Price Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#FFF1F5] border border-[#F3D1DE]">
        
        {/* Brand Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#B87D92] mr-1">
            Filter by Brand:
          </span>
          <button
            type="button"
            onClick={() => setSelectedBrand('All')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              selectedBrand === 'All'
                ? 'bg-[#E11D48] text-white shadow-sm'
                : 'text-[#6B5B63] hover:text-[#9F1239] bg-white border border-[#F3D1DE]'
            }`}
          >
            All Brands
          </button>
          {brands.map((brand) => {
            const isBrandActive = selectedBrand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => setSelectedBrand(isBrandActive ? 'All' : brand)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  isBrandActive
                    ? 'bg-[#E11D48] text-white shadow-sm'
                    : 'text-[#6B5B63] hover:text-[#9F1239] bg-white border border-[#F3D1DE]'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>

        {/* Price Cap Slider */}
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#B87D92] whitespace-nowrap">
            Max Price:
          </span>
          <span className="font-mono text-xs font-semibold text-[#9F1239] w-14 tabular-nums">
            ${maxPrice}
          </span>
          <input
            type="range"
            min={20}
            max={maxPriceCeiling}
            step={5}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-24 sm:w-32 h-1.5 bg-[#F3D1DE] rounded-lg appearance-none cursor-pointer accent-[#E11D48]"
          />
        </div>

      </div>

      {/* Filter Status Summary & Reset Button */}
      <div className="flex items-center justify-between text-xs text-[#7A6B72] px-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-[#2D2328] tabular-nums">
            Showing {totalFilteredCount} of {totalCount} items
          </span>
          {showOnlyFavorites && (
            <span className="text-[#E11D48] font-semibold flex items-center gap-1">
              · Filtered by Saved Favorites ({favoritesCount})
            </span>
          )}
          {selectedBrand !== 'All' && (
            <span>· Brand: <strong className="text-[#2D2328]">{selectedBrand}</strong></span>
          )}
          {selectedCategory !== 'All' && (
            <span>· Category: <strong className="text-[#2D2328]">{selectedCategory}</strong></span>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="flex items-center gap-1.5 text-xs text-[#B87D92] hover:text-[#E11D48] transition-colors underline underline-offset-2 whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset All Filters</span>
          </button>
        )}
      </div>

    </div>
  );
}
