'use client';

import React, { useState, useMemo } from 'react';
import { FirebaseAuthProvider, useFirebaseAuth } from '@/context/FirebaseAuthContext';
import { ProductsProvider, useProducts } from '@/context/ProductsContext';
import { FavoritesProvider, useFavorites } from '@/context/FavoritesContext';
import { Navbar } from '@/components/Navbar';
import { HeroBanner } from '@/components/HeroBanner';
import { FilterToolbar } from '@/components/FilterToolbar';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { FavoritesDrawer } from '@/components/FavoritesDrawer';
import { FavoriteToast } from '@/components/FavoriteToast';
import { AdminPortalModal } from '@/components/AdminPortalModal';
import { Product, ProductCategory, ProductBrand } from '@/types/product';
import {
  PackageSearch,
  RotateCcw,
  Plus,
  ShieldCheck,
  Loader2,
} from 'lucide-react';

function CosmeticStoreContent() {
  const { user, isAdmin } = useFirebaseAuth();
  const {
    products,
    isLoading,
    availableBrands,
    deleteProduct,
  } = useProducts();
  const { favorites, favoritesCount, isDrawerOpen, setIsDrawerOpen } = useFavorites();

  // Filter and sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [selectedBrand, setSelectedBrand] = useState<ProductBrand | 'All'>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const maxPriceCeiling = useMemo(() => {
    const highest = products.reduce((max, p) => Math.max(max, p.price), 100);
    return Math.max(100, Math.ceil(highest / 10) * 10);
  }, [products]);

  const [maxPriceOverride, setMaxPriceOverride] = useState<number | null>(null);
  const maxPrice = maxPriceOverride ?? maxPriceCeiling;

  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Admin modal state
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminEditTarget, setAdminEditTarget] = useState<Product | null>(null);

  const hasActiveFilters = Boolean(
    searchQuery ||
      selectedCategory !== 'All' ||
      selectedBrand !== 'All' ||
      (maxPriceOverride !== null && maxPriceOverride < maxPriceCeiling) ||
      showOnlyFavorites ||
      sortBy !== 'featured'
  );

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setMaxPriceOverride(null);
    setShowOnlyFavorites(false);
    setSortBy('featured');
  };

  // Filtered & sorted product list
  const filteredProducts = useMemo(() => {
    return products
      .filter((item) => {
        if (showOnlyFavorites && !favorites.includes(item.id)) {
          return false;
        }
        if (selectedCategory !== 'All' && item.category !== selectedCategory) {
          return false;
        }
        if (selectedBrand !== 'All' && item.brand !== selectedBrand) {
          return false;
        }
        if (item.price > maxPrice) {
          return false;
        }
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim();
          const matchesName = item.name.toLowerCase().includes(query);
          const matchesBrand = item.brand.toLowerCase().includes(query);
          const matchesCategory = item.category.toLowerCase().includes(query);
          const matchesIngredients = item.keyIngredients.some((ing) =>
            ing.toLowerCase().includes(query)
          );
          const matchesDesc = item.shortDescription.toLowerCase().includes(query);
          if (
            !matchesName &&
            !matchesBrand &&
            !matchesCategory &&
            !matchesIngredients &&
            !matchesDesc
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [
    products,
    selectedCategory,
    selectedBrand,
    maxPrice,
    showOnlyFavorites,
    favorites,
    searchQuery,
    sortBy,
  ]);

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openAdminStudio = (editProduct: Product | null = null) => {
    setAdminEditTarget(editProduct);
    setIsAdminOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1A1816]">
      
      {/* Top Navigation */}
      <Navbar
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setShowOnlyFavorites(false);
          scrollToCatalog();
        }}
        onOpenFavorites={() => setIsDrawerOpen(true)}
        onOpenAdmin={() => openAdminStudio(null)}
        showOnlyFavorites={showOnlyFavorites}
      />

      {/* Hero Campaign Banner */}
      <HeroBanner
        onExploreClick={scrollToCatalog}
        favoritesCount={favoritesCount}
        onOpenFavorites={() => setIsDrawerOpen(true)}
        productCount={products.length}
        isAdmin={isAdmin}
        onOpenAdmin={() => openAdminStudio(null)}
      />

      {/* Main Catalog Viewport */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        
        {/* Admin Mode Quick Bar when signed in as verified Admin */}
        {isAdmin && (
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#F2EDE4] border border-[#D9D0C3]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-[#1A1816] text-[#FAF9F5] shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#1A1816]">
                  Admin Mode Active · {user?.email}
                </p>
                <p className="text-[11px] text-[#635B53]">
                  Add, edit, or delete products and prices directly on cards or in the Admin Studio.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => openAdminStudio(null)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider hover:bg-[#342F2B] transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Manage Catalog</span>
              </button>
            </div>
          </div>
        )}

        {/* Section Heading */}
        <div className="mb-6">
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="font-serif-luxury text-2xl sm:text-3xl font-medium tracking-tight text-[#1A1816]">
                {showOnlyFavorites ? 'Your Saved Favorites' : 'The Botanical Catalog'}
              </h2>
              <p className="font-sans-clean text-xs sm:text-sm text-[#736961] mt-1">
                {showOnlyFavorites
                  ? 'Showing all formulations currently saved to your personal wishlist.'
                  : 'Filtered by artisanal botanical standards. Select any item to view complete specifications.'}
              </p>
            </div>
          </div>
        </div>

        {/* Filter and Search Controls */}
        <FilterToolbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedBrand={selectedBrand}
          setSelectedBrand={setSelectedBrand}
          brands={availableBrands}
          sortBy={sortBy}
          setSortBy={setSortBy}
          maxPrice={maxPrice}
          setMaxPrice={(val) => setMaxPriceOverride(val)}
          maxPriceCeiling={maxPriceCeiling}
          showOnlyFavorites={showOnlyFavorites}
          setShowOnlyFavorites={setShowOnlyFavorites}
          favoritesCount={favoritesCount}
          totalFilteredCount={filteredProducts.length}
          totalCount={products.length}
          onResetFilters={resetAllFilters}
          hasActiveFilters={hasActiveFilters}
        />

        {/* Products Grid */}
        <div className="mt-8">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <Loader2 className="h-7 w-7 animate-spin text-[#8C827A] mb-3" />
              <p className="text-xs text-[#736961]">Loading botanical catalog...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-20 px-4 text-center rounded-2xl border border-dashed border-[#DDD6CC] bg-[#F7F4EE]">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#EAE4DC] flex items-center justify-center text-[#7A7067] mb-4">
                <PackageSearch className="h-6 w-6 stroke-[1.5]" />
              </div>
              <h3 className="font-serif-luxury text-xl font-medium text-[#1A1816] mb-2">
                No formulations match your selected filters
              </h3>
              <p className="text-xs text-[#70665E] max-w-md mx-auto leading-relaxed mb-6">
                Try widening your price range, clearing your search query, or switching category and brand selections.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1A1816] text-[#FAF9F5] text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-[#342F2B] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(p) => setSelectedProduct(p)}
                  isAdmin={isAdmin}
                  onEditProduct={(p) => openAdminStudio(p)}
                  onDeleteProduct={deleteProduct}
                />
              ))}
            </div>
          )}
        </div>

      </main>

      {/* Editorial Craftsmanship Story Section */}
      <section className="border-t border-[#E7E2DA] bg-[#F2EDE4]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div className="space-y-2">
              <h4 className="font-serif-luxury text-lg font-medium text-[#1A1816]">
                Conscious Bio-Formulation
              </h4>
              <p className="font-sans-clean text-xs text-[#635B53] leading-relaxed">
                Every elixir is created without parabens, phthalates, synthetic dyes, or sulfates. We adhere to the highest European clean cosmetic directives.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-serif-luxury text-lg font-medium text-[#1A1816]">
                Persistent Wishlist
              </h4>
              <p className="font-sans-clean text-xs text-[#635B53] leading-relaxed">
                Click the heart on any product card or in the top navigation to view your saved favorites anytime. Sign in with Google to sync favorites across devices.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-serif-luxury text-lg font-medium text-[#1A1816]">
                Firebase Catalog Management
              </h4>
              <p className="font-sans-clean text-xs text-[#635B53] leading-relaxed">
                Direct product catalog with real-time pricing and specifications stored in Firebase Firestore, without any checkout or payment gateway.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Brand Footer */}
      <footer className="border-t border-[#E7E2DA] bg-[#FAF9F5] py-8 text-xs text-[#877C73]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-serif-luxury text-sm font-medium text-[#1A1816]">Élixir Botanique</span>
            <span>·</span>
            <span>Artisanal Clean Cosmetics</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => openAdminStudio(null)}
              className="hover:text-[#1A1816] underline underline-offset-4 transition-colors"
            >
              {isAdmin ? 'Admin Studio' : 'Admin Login'}
            </button>
            <span>·</span>
            <span>© {new Date().getFullYear()} Élixir Botanique. All rights reserved.</span>
          </div>
        </div>
      </footer>

      {/* Modals & Overlays */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <FavoritesDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onQuickView={(p) => {
          setIsDrawerOpen(false);
          setSelectedProduct(p);
        }}
        onBrowseCatalog={() => {
          setIsDrawerOpen(false);
          scrollToCatalog();
        }}
      />

      {isAdminOpen && (
        <AdminPortalModal
          key={adminEditTarget?.id ?? 'studio-list'}
          isOpen={isAdminOpen}
          onClose={() => {
            setIsAdminOpen(false);
            setAdminEditTarget(null);
          }}
          initialEditProduct={adminEditTarget}
        />
      )}

      <FavoriteToast
        onOpenDrawer={() => setIsDrawerOpen(true)}
      />

    </div>
  );
}

export default function Home() {
  return (
    <FirebaseAuthProvider>
      <ProductsProvider>
        <FavoritesProvider>
          <CosmeticStoreContent />
        </FavoritesProvider>
      </ProductsProvider>
    </FirebaseAuthProvider>
  );
}
