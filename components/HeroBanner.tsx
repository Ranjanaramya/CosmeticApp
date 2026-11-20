'use client';

import React from 'react';
import { ArrowDown, Heart, ShieldCheck } from 'lucide-react';

interface HeroBannerProps {
  onExploreClick: () => void;
  favoritesCount: number;
  onOpenFavorites: () => void;
  productCount: number;
  isAdmin: boolean;
  onOpenAdmin: () => void;
}

export function HeroBanner({
  onExploreClick,
  favoritesCount,
  onOpenFavorites,
  productCount,
  isAdmin,
  onOpenAdmin,
}: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden border-b border-[#F3E8EC] bg-gradient-to-br from-[#FFF1F5] via-[#FFF8FA] to-[#FCE7EF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Brand Story & Headline */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-[#E11D48] mb-4">
              <span>Bio-Fermented & Cold-Pressed</span>
              <span aria-hidden="true">·</span>
              <span>Modern Clean Cosmetics</span>
            </div>

            <h1 className="font-serif-luxury text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-[#2D2328] leading-[1.1] mb-6 text-balance">
              Pure botanical luxury for timeless, luminous skin.
            </h1>

            <p className="font-sans-clean text-base md:text-lg text-[#6B5B63] leading-relaxed max-w-xl mb-8">
              Artisan skincare and conscious cosmetics formulated in small batches with cold-pressed plant extracts, cellular peptides, and zero synthetic fillers.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-semibold tracking-wide uppercase bg-[#E11D48] text-white hover:bg-[#BE123C] active:scale-[0.98] transition-all shadow-sm whitespace-nowrap"
              >
                <span>Browse The Collection</span>
                <ArrowDown className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenFavorites}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-sm font-medium tracking-wide uppercase border border-[#E7D2D9] text-[#5D4A53] bg-white hover:border-[#E11D48] hover:text-[#9F1239] transition-all whitespace-nowrap shadow-sm"
              >
                <Heart className={`h-4 w-4 fill-[#E11D48] text-[#E11D48]`} />
                <span>Saved Favorites</span>
                {favoritesCount > 0 && (
                  <span className="ml-1 text-xs font-bold text-[#E11D48] tabular-nums">
                    ({favoritesCount})
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-full text-xs font-medium tracking-wide uppercase border border-[#E7D2D9] text-[#5D4A53] bg-white hover:border-[#E11D48] hover:text-[#9F1239] transition-all whitespace-nowrap shadow-sm"
              >
                <ShieldCheck className="h-4 w-4 text-[#E11D48]" />
                <span>{isAdmin ? 'Admin Studio' : 'Admin Login'}</span>
              </button>
            </div>

            {/* Editorial Trust Markers */}
            <div className="mt-10 pt-8 border-t border-[#F3E8EC] grid grid-cols-3 gap-4 text-xs text-[#7A6B72]">
              <div>
                <div className="font-serif-luxury text-xl font-normal text-[#2D2328] tabular-nums">100%</div>
                <div className="font-sans-clean text-[11px] uppercase tracking-wider mt-0.5 text-[#8E7D85]">Cruelty-Free</div>
              </div>
              <div>
                <div className="font-serif-luxury text-xl font-normal text-[#2D2328] tabular-nums">0%</div>
                <div className="font-sans-clean text-[11px] uppercase tracking-wider mt-0.5 text-[#8E7D85]">Parabens / Sulfates</div>
              </div>
              <div>
                <div className="font-serif-luxury text-xl font-normal text-[#2D2328] tabular-nums">Small Batch</div>
                <div className="font-sans-clean text-[11px] uppercase tracking-wider mt-0.5 text-[#8E7D85]">Eco-Glass Vessels</div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Showcase */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#FCE7EF] shadow-lg border border-[#F3D1DE]">
              <img
                src="/images/cosmetic_hero_collection_1794190994860.jpg"
                alt="Élixir Botanique Curated Cosmetic Collection"
                className="h-full w-full object-cover object-center transform hover:scale-[1.02] transition-transform duration-700 ease-out"
                loading="eager"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs">
                <span className="font-serif-luxury text-base tracking-wide">The Botanical Collection · 2026</span>
                <span className="font-mono text-[11px] opacity-90 tabular-nums">{productCount} Formulations</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
