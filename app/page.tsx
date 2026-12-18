'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FirebaseAuthProvider, useFirebaseAuth } from '@/context/FirebaseAuthContext';
import { ProductsProvider, useProducts } from '@/context/ProductsContext';
import { FavoritesProvider, useFavorites } from '@/context/FavoritesContext';
import { Product, ProductCategory, ProductBrand } from '@/types/product';
import {
  Sparkles,
  Heart,
  Search,
  X,
  Star,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Plus,
  RotateCcw,
  Check,
  AlertCircle,
  Loader2,
  Trash2,
  Pencil,
  Database,
  Menu,
} from 'lucide-react';
import { BeautyBot } from '@/components/BeautyBot';
import { SkinScanModal } from '@/components/SkinScanModal';
import { CATEGORIES, BRANDS } from '@/data/products';
import {
  ALLOWED_BADGES,
  ALLOWED_CATEGORIES,
  STUDIO_IMAGE_PRESETS,
  validateProductInput,
} from '@/lib/product-validation';
import { ProductBadge, ConcreteProductCategory, ProductFormInput } from '@/types/product';

export type SpaView = 'catalog' | 'favorites' | 'admin' | 'features' | 'pricing' | 'about' | 'contact';

function getInitialSpaView(): SpaView {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (['catalog', 'favorites', 'admin', 'features', 'pricing', 'about', 'contact'].includes(hash)) {
      return hash as SpaView;
    }
  }
  return 'catalog';
}

function SkinoraApp() {
  const { user, isAdmin, isSigningIn, authError, clearAuthError, signInWithGoogle, signOut } = useFirebaseAuth();
  const { products, isLoading, availableBrands, addProduct, updateProduct, deleteProduct, seedInitialCatalog, isCatalogSeeded } = useProducts();
  const { favorites, favoritesCount, isFavorite, toggleFavorite, removeFavorite, clearFavorites, favoriteProducts } = useFavorites();

  const [activeView, setActiveView] = useState<SpaView>('catalog');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSkinScanOpen, setIsSkinScanOpen] = useState(false);

  // Catalog Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [selectedBrand, setSelectedBrand] = useState<ProductBrand | 'All'>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const maxPriceCeiling = useMemo(() => {
    const highest = products.reduce((max, p) => Math.max(max, p.price), 100);
    return Math.max(100, Math.ceil(highest / 10) * 10);
  }, [products]);
  const [maxPriceOverride, setMaxPriceOverride] = useState<number | null>(null);
  const maxPrice = maxPriceOverride ?? maxPriceCeiling;

  // Admin Studio State
  const [adminMode, setAdminMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adminSearch, setAdminSearch] = useState('');
  const [formState, setFormState] = useState<ProductFormInput>({
    name: '',
    brand: 'Aura Botanicals',
    category: 'Serums & Oils',
    price: 48,
    rating: 4.8,
    reviewCount: 0,
    image: '/images/skinora_hero.jpg',
    volumeOrSize: '30ml / 1.0 fl oz',
    shortDescription: '',
    fullDescription: '',
    keyIngredients: ['Vitamin C', 'Squalane'],
    skinType: 'All Skin Types',
    features: ['Cruelty-Free', 'Vegan'],
    inStock: true,
  });
  const [ingredientsText, setIngredientsText] = useState('Vitamin C, Squalane');
  const [featuresText, setFeaturesText] = useState('Cruelty-Free, Vegan');
  const [originalPriceText, setOriginalPriceText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Hash sync
  useEffect(() => {
    const handleHashChange = () => {
      setActiveView(getInitialSpaView());
    };
    const rafId = requestAnimationFrame(() => {
      const initial = getInitialSpaView();
      if (initial !== 'catalog') setActiveView(initial);
    });
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const navigateTo = (view: SpaView, category?: ProductCategory) => {
    if (category !== undefined) {
      setSelectedCategory(category);
      setShowOnlyFavorites(false);
    }
    setActiveView(view);
    setMobileMenuOpen(false);

    if (typeof window !== 'undefined') {
      const nextHash = `#${view}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      if (view === 'catalog' && category !== undefined) {
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const filteredProducts = useMemo(() => {
    return products
      .filter((item) => {
        if (showOnlyFavorites && !favorites.includes(item.id)) return false;
        if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
        if (selectedBrand !== 'All' && item.brand !== selectedBrand) return false;
        if (item.price > maxPrice) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = item.name.toLowerCase().includes(q);
          const matchBrand = item.brand.toLowerCase().includes(q);
          const matchCat = item.category.toLowerCase().includes(q);
          const matchIng = item.keyIngredients.some((i) => i.toLowerCase().includes(q));
          if (!matchName && !matchBrand && !matchCat && !matchIng) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [products, selectedCategory, selectedBrand, maxPrice, showOnlyFavorites, favorites, searchQuery, sortBy]);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setStatusMessage(null);

    const payload: ProductFormInput = {
      ...formState,
      originalPrice: originalPriceText.trim() ? Number(originalPriceText) : undefined,
      keyIngredients: ingredientsText.split(',').map((s) => s.trim()).filter(Boolean),
      features: featuresText.split(',').map((s) => s.trim()).filter(Boolean),
    };

    const err = validateProductInput(payload);
    if (err) {
      setFormError(err);
      return;
    }

    setIsSaving(true);
    try {
      if (editingId) {
        await updateProduct(editingId, payload);
        setStatusMessage(`Successfully updated "${payload.name}" in Firestore.`);
      } else {
        await addProduct(payload);
        setStatusMessage(`Successfully published "${payload.name}" to Firestore.`);
      }
      setAdminMode('list');
      setEditingId(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to save product.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#120E11] text-[#F3EDF1] font-sans-clean antialiased selection:bg-pink-500/30 selection:text-pink-200">
      
      {/* Slightly Dark Glassmorphic Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#161014]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => navigateTo('catalog')}
            className="flex items-center gap-3 group text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 to-rose-500 flex items-center justify-center shadow-md shadow-pink-500/20 group-hover:scale-105 transition-transform">
              <span className="font-serif-luxury font-bold text-xl text-white">S</span>
            </div>
            <span className="font-serif-luxury text-2xl tracking-wide font-medium bg-gradient-to-r from-white via-pink-200 to-pink-400 bg-clip-text text-transparent">
              Skinora
            </span>
          </button>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/70">
            <button
              type="button"
              onClick={() => navigateTo('features')}
              className={`transition-colors hover:text-white ${activeView === 'features' ? 'text-white font-semibold' : ''}`}
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => navigateTo('pricing')}
              className={`transition-colors hover:text-white ${activeView === 'pricing' ? 'text-white font-semibold' : ''}`}
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => navigateTo('about')}
              className={`transition-colors hover:text-white ${activeView === 'about' ? 'text-white font-semibold' : ''}`}
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigateTo('catalog')}
              className={`transition-colors hover:text-white ${activeView === 'catalog' ? 'text-white font-semibold' : ''}`}
            >
              Shop Catalog
            </button>
            <button
              type="button"
              onClick={() => navigateTo('contact')}
              className={`transition-colors hover:text-white ${activeView === 'contact' ? 'text-white font-semibold' : ''}`}
            >
              Contact
            </button>
          </nav>

          {/* Right Action: Favorites / Admin */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo('favorites')}
              className="relative p-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-white shadow-sm"
              aria-label="Saved Favorites"
            >
              <Heart className={`h-4 w-4 ${favoritesCount > 0 ? 'fill-pink-400 text-pink-400' : ''}`} />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-pink-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums shadow">
                  {favoritesCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('admin')}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-semibold uppercase tracking-wider hover:opacity-95 transition-all shadow-md shadow-pink-500/20"
            >
              <span>{isAdmin ? 'Admin Studio' : 'Get Started'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-white"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#161014] px-4 py-4 space-y-3 shadow-xl">
            <button type="button" onClick={() => navigateTo('catalog')} className="block w-full text-left py-2 text-sm font-medium text-white/80">Catalog</button>
            <button type="button" onClick={() => navigateTo('features')} className="block w-full text-left py-2 text-sm font-medium text-white/80">Features</button>
            <button type="button" onClick={() => navigateTo('pricing')} className="block w-full text-left py-2 text-sm font-medium text-white/80">Pricing</button>
            <button type="button" onClick={() => navigateTo('about')} className="block w-full text-left py-2 text-sm font-medium text-white/80">About</button>
            <button type="button" onClick={() => navigateTo('admin')} className="block w-full text-left py-2 text-sm font-semibold text-pink-400">Admin Studio / Login</button>
          </div>
        )}
      </header>

      {/* View Switcher */}
      <div className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          
          {/* CATALOG & HERO VIEW */}
          {activeView === 'catalog' && (
            <motion.div
              key="view-catalog"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              {/* Skinora Slightly Dark Hero Section */}
              <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#1A1318] via-[#120E11] to-[#20151C] py-16 lg:py-24">
                <div className="absolute inset-0 z-0 opacity-25">
                  <img
                    src="/images/skinora_hero.jpg"
                    alt="Skinora Model"
                    className="w-full h-full object-cover object-center filter blur-[2px]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#120E11] via-[#120E11]/80 to-transparent" />
                </div>

                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="max-w-2xl space-y-6">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-300 text-xs font-semibold tracking-wider uppercase">
                      <Sparkles className="h-3.5 w-3.5 text-pink-400" />
                      <span>Advanced AI Dermatology</span>
                    </div>

                    <h1 className="font-serif-luxury text-5xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-white leading-[1.08]">
                      The Intelligence <br />
                      <span className="italic font-medium bg-gradient-to-r from-pink-400 via-rose-300 to-purple-400 bg-clip-text text-transparent">
                        Behind Your Glow.
                      </span>
                    </h1>

                    <p className="font-sans-clean text-base sm:text-lg text-white/70 leading-relaxed max-w-lg">
                      AI-powered skin insights, personalized routines, and smarter beauty recommendations—made for your skin.
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsSkinScanOpen(true)}
                        className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-pink-500 transition-all shadow-lg shadow-pink-600/30"
                      >
                        <span>Scan My Skin</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo('features')}
                        className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-semibold uppercase tracking-wider hover:bg-white/15 transition-all shadow-sm"
                      >
                        <span>Explore AI Features</span>
                      </button>
                    </div>

                    {/* Miniature preview cards */}
                    <div className="pt-8 flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none">
                      {[
                        { img: '/images/cosmetic_amber_serum_1794190994426.jpg', title: 'Radiance Serum' },
                        { img: '/images/cosmetic_velvet_lipstick_1794190993995.jpg', title: 'Velvet Lip' },
                        { img: '/images/cosmetic_hydrating_cream_1794190995556.jpg', title: 'Barrier Crème' },
                      ].map((item, i) => (
                        <div key={i} className="relative w-28 h-20 rounded-xl overflow-hidden border border-white/20 shadow-md shrink-0 group cursor-pointer bg-white/10" onClick={() => navigateTo('catalog')}>
                          <img src={item.img} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-black/40 flex items-end p-2">
                            <span className="text-[10px] font-medium text-white truncate">{item.title}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>
              </section>

              {/* Main Storefront & Catalog Section */}
              <main id="catalog-section" className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
                
                {/* Admin Quick Bar */}
                {isAdmin && (
                  <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-pink-500/10 border border-pink-500/30 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-pink-500 text-white shrink-0">
                        <ShieldCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-pink-200">
                          Admin Mode Active · {user?.email}
                        </p>
                        <p className="text-[11px] text-white/70">
                          Add, edit, or delete cosmetic products and pricing in real time via Firestore.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('admin')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-pink-500 text-white text-xs font-semibold uppercase tracking-wider hover:bg-pink-600 transition-colors shadow-sm"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Open Admin Studio</span>
                    </button>
                  </div>
                )}

                {/* Filter Toolbar */}
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    
                    {/* Search */}
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search formulas, ingredients, or serums..."
                        className="w-full pl-10 pr-9 py-2.5 bg-white/5 border border-white/15 rounded-full text-xs text-white placeholder-white/40 focus:outline-none focus:border-pink-500 transition-colors shadow-sm"
                      />
                      {searchQuery && (
                        <button type="button" onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Favorites Toggle + Sort */}
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium tracking-wide uppercase transition-all shadow-sm ${
                          showOnlyFavorites
                            ? 'bg-pink-600 text-white'
                            : 'bg-white/5 border border-white/15 text-white/80 hover:border-pink-500 hover:text-white'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${showOnlyFavorites ? 'fill-white' : 'fill-pink-400 text-pink-400'}`} />
                        <span>Favorites</span>
                        <span className="px-1.5 py-0.2 bg-white/20 text-white rounded-full text-[10px] font-bold tabular-nums">
                          {favoritesCount}
                        </span>
                      </button>

                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="bg-white/5 border border-white/15 rounded-full px-4 py-2 text-xs font-medium text-white focus:outline-none focus:border-pink-500 cursor-pointer shadow-sm"
                      >
                        <option value="featured" className="bg-[#161014]">Featured Curations</option>
                        <option value="price-asc" className="bg-[#161014]">Price: Low to High</option>
                        <option value="price-desc" className="bg-[#161014]">Price: High to Low</option>
                        <option value="rating" className="bg-[#161014]">Highest Rated</option>
                      </select>
                    </div>

                  </div>

                  {/* Category Tabs */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-all shadow-sm ${
                          selectedCategory === cat
                            ? 'bg-pink-600 text-white font-semibold'
                            : 'bg-white/5 border border-white/10 text-white/70 hover:border-pink-500 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Brand Filter & Price Slider */}
                  <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white/5 border border-white/10 shadow-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-white/50 mr-2">Brand:</span>
                      <button
                        type="button"
                        onClick={() => setSelectedBrand('All')}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${selectedBrand === 'All' ? 'bg-pink-600 text-white' : 'text-white/70 hover:text-white bg-white/5 border border-white/10'}`}
                      >
                        All Brands
                      </button>
                      {availableBrands.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setSelectedBrand(b)}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${selectedBrand === b ? 'bg-pink-600 text-white' : 'text-white/70 hover:text-white bg-white/5 border border-white/10'}`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-white/50">Max Price:</span>
                      <span className="font-mono text-xs font-semibold text-pink-400 w-12 tabular-nums">${maxPrice}</span>
                      <input
                        type="range"
                        min={20}
                        max={maxPriceCeiling}
                        step={5}
                        value={maxPrice}
                        onChange={(e) => setMaxPriceOverride(Number(e.target.value))}
                        className="w-28 accent-pink-500 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Products Grid */}
                <div className="mt-10">
                  {isLoading ? (
                    <div className="py-20 flex flex-col items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin text-pink-400 mb-3" />
                      <p className="text-xs text-white/60">Loading AI skin formulas...</p>
                    </div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="py-20 text-center rounded-2xl border border-dashed border-white/15 bg-white/5 shadow-sm">
                      <p className="text-sm text-white/70 mb-4">No formulations match your filters.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('All');
                          setSelectedBrand('All');
                          setMaxPriceOverride(null);
                          setShowOnlyFavorites(false);
                        }}
                        className="px-5 py-2.5 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                      {filteredProducts.map((product) => {
                        const favorited = isFavorite(product.id);
                        return (
                          <article key={product.id} className="group flex flex-col bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-pink-500/50 hover:shadow-xl transition-all duration-300">
                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-white/10">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                loading="lazy"
                                referrerPolicy="no-referrer"
                              />
                              {product.badge && (
                                <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md text-pink-300 text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full shadow">
                                  {product.badge}
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => toggleFavorite(product.id)}
                                className={`absolute top-3 right-3 p-2.5 rounded-full transition-transform hover:scale-110 shadow-md ${
                                  favorited ? 'bg-white text-pink-600' : 'bg-black/60 text-white hover:bg-black/80'
                                }`}
                              >
                                <Heart className={`h-4 w-4 ${favorited ? 'fill-pink-600' : ''}`} />
                              </button>
                            </div>

                            <div className="flex flex-col flex-1 p-5">
                              <div className="flex items-center justify-between text-xs text-white/50 uppercase tracking-wider mb-1">
                                <span>{product.brand}</span>
                                <span className="font-mono text-[11px]">{product.volumeOrSize}</span>
                              </div>

                              <h3
                                onClick={() => setSelectedProduct(product)}
                                className="font-serif-luxury text-xl font-medium text-white hover:text-pink-300 transition-colors cursor-pointer mb-2"
                              >
                                {product.name}
                              </h3>

                              <p className="text-xs text-white/70 line-clamp-2 leading-relaxed mb-4 flex-1">
                                {product.shortDescription}
                              </p>

                              <div className="pt-3 border-t border-white/10 flex items-center justify-between mt-auto">
                                <span className="text-lg font-semibold text-white tabular-nums">
                                  ${product.price}
                                </span>
                                <div className="flex items-center gap-1 text-xs text-amber-400">
                                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                                  <span className="font-medium tabular-nums">{product.rating}</span>
                                </div>
                              </div>

                              {isAdmin && (
                                <div className="mt-3 pt-3 border-t border-dashed border-white/15 flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingId(product.id);
                                      setFormState({
                                        name: product.name,
                                        brand: product.brand,
                                        category: product.category,
                                        price: product.price,
                                        originalPrice: product.originalPrice,
                                        rating: product.rating,
                                        reviewCount: product.reviewCount,
                                        image: product.image,
                                        badge: product.badge,
                                        volumeOrSize: product.volumeOrSize,
                                        shortDescription: product.shortDescription,
                                        fullDescription: product.fullDescription,
                                        keyIngredients: product.keyIngredients,
                                        skinType: product.skinType,
                                        features: product.features,
                                        inStock: product.inStock,
                                      });
                                      setIngredientsText(product.keyIngredients.join(', '));
                                      setFeaturesText(product.features.join(', '));
                                      setOriginalPriceText(product.originalPrice ? String(product.originalPrice) : '');
                                      setAdminMode('form');
                                      navigateTo('admin');
                                    }}
                                    className="flex-1 py-1.5 px-3 rounded-lg bg-pink-500/20 border border-pink-500/30 text-xs font-medium text-pink-200 hover:bg-pink-500/30 transition-colors"
                                  >
                                    Edit Details / Price
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteProduct(product.id)}
                                    className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>

              </main>
            </motion.div>
          )}

          {/* FAVORITES VIEW */}
          {activeView === 'favorites' && (
            <motion.div
              key="view-favorites"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12"
            >
              <div className="flex items-center justify-between pb-6 border-b border-white/10 mb-8">
                <div>
                  <h1 className="font-serif-luxury text-3xl font-medium text-white">Saved Favorites</h1>
                  <p className="text-xs text-white/60 mt-1">{favoritesCount} formulations in your skincare wishlist</p>
                </div>
                {favoritesCount > 0 && (
                  <button type="button" onClick={clearFavorites} className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-red-400 hover:bg-red-500/20 shadow-sm">
                    Clear All
                  </button>
                )}
              </div>

              {favoriteProducts.length === 0 ? (
                <div className="py-20 text-center border border-dashed border-white/15 rounded-2xl bg-white/5 shadow-sm">
                  <Heart className="h-10 w-10 text-pink-400 mx-auto mb-3" />
                  <h2 className="text-lg font-medium mb-1 text-white">Your Wishlist is Empty</h2>
                  <p className="text-xs text-white/60 mb-6">Tap the heart on any product to save it here.</p>
                  <button type="button" onClick={() => navigateTo('catalog')} className="px-6 py-3 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider">
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favoriteProducts.map((p) => (
                    <div key={p.id} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 shadow-sm">
                      <img src={p.image} alt={p.name} className="w-20 h-20 rounded-xl object-cover shrink-0 bg-white/10" referrerPolicy="no-referrer" />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] uppercase text-white/50">{p.brand}</span>
                        <h4 className="font-serif-luxury text-base font-medium truncate text-white">{p.name}</h4>
                        <div className="text-sm font-semibold text-pink-400 mt-1">${p.price}</div>
                        <button type="button" onClick={() => removeFavorite(p.id)} className="text-[11px] text-red-400 hover:underline mt-2">
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ADMIN STUDIO VIEW */}
          {activeView === 'admin' && (
            <motion.div
              key="view-admin"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex-1 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12"
            >
              <div className="flex items-center justify-between pb-6 border-b border-white/10 mb-8">
                <div>
                  <h1 className="font-serif-luxury text-3xl font-medium text-white">Admin Studio</h1>
                  <p className="text-xs text-white/60 mt-1">
                    {isAdmin ? `Signed in as ${user?.email}` : 'Sign in with Google to manage catalog items and prices'}
                  </p>
                </div>
                {user && (
                  <button type="button" onClick={() => void signOut()} className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-white hover:bg-white/10 shadow-sm">
                    Sign Out
                  </button>
                )}
              </div>

              {!user ? (
                <div className="max-w-md mx-auto py-12 px-6 rounded-2xl bg-white/5 border border-white/10 text-center space-y-5 shadow-sm">
                  <ShieldCheck className="h-12 w-12 text-pink-500 mx-auto" />
                  <h2 className="font-serif-luxury text-2xl text-white">Admin Authentication</h2>
                  <p className="text-xs text-white/70">Sign in to add, edit, or delete products and prices in Firestore.</p>
                  {authError && <p className="text-xs text-red-400">{authError}</p>}
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => void signInWithGoogle()}
                    className="w-full py-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-semibold uppercase tracking-wider shadow-md"
                  >
                    {isSigningIn ? 'Connecting...' : 'Sign In with Google'}
                  </button>
                </div>
              ) : !isAdmin ? (
                <div className="max-w-md mx-auto py-12 px-6 rounded-2xl bg-white/5 border border-white/10 text-center space-y-4 shadow-sm">
                  <AlertCircle className="h-12 w-12 text-amber-400 mx-auto" />
                  <h2 className="font-serif-luxury text-2xl text-white">Customer Account</h2>
                  <p className="text-xs text-white/70">You are signed in as {user.email}. Product modification is restricted to administrators.</p>
                  <button type="button" onClick={() => navigateTo('catalog')} className="px-6 py-2.5 rounded-full bg-pink-600 text-white text-xs font-semibold">
                    Return to Shop
                  </button>
                </div>
              ) : adminMode === 'list' ? (
                <div className="space-y-6">
                  {statusMessage && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-xs text-emerald-300">
                      {statusMessage}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-4">
                    <input
                      type="text"
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      placeholder="Filter admin items..."
                      className="px-4 py-2 bg-white/5 border border-white/15 rounded-full text-xs text-white placeholder-white/40 focus:outline-none focus:border-pink-500 shadow-sm"
                    />

                    <div className="flex items-center gap-3">
                      {!isCatalogSeeded && (
                        <button type="button" onClick={() => void seedInitialCatalog()} className="px-4 py-2 rounded-full border border-white/20 bg-white/5 text-xs text-white hover:border-pink-500 shadow-sm">
                          Sync Starter Catalog
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setFormState({
                            name: '',
                            brand: 'Aura Botanicals',
                            category: 'Serums & Oils',
                            price: 48,
                            rating: 4.8,
                            reviewCount: 0,
                            image: '/images/skinora_hero.jpg',
                            volumeOrSize: '30ml / 1.0 fl oz',
                            shortDescription: '',
                            fullDescription: '',
                            keyIngredients: ['Vitamin C'],
                            skinType: 'All Skin Types',
                            features: ['Vegan'],
                            inStock: true,
                          });
                          setIngredientsText('Vitamin C');
                          setFeaturesText('Vegan');
                          setOriginalPriceText('');
                          setAdminMode('form');
                        }}
                        className="px-5 py-2.5 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider shadow-sm"
                      >
                        + Add Product
                      </button>
                    </div>
                  </div>

                  <div className="divide-y divide-white/10 border border-white/10 rounded-2xl bg-white/5 shadow-sm overflow-hidden">
                    {products.map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-4 sm:px-6 hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-4">
                          <img src={p.image} alt={p.name} className="w-12 h-12 rounded-lg object-cover bg-white/10" referrerPolicy="no-referrer" />
                          <div>
                            <span className="text-[10px] text-white/50 uppercase">{p.brand} · {p.category}</span>
                            <h4 className="font-serif-luxury text-base font-medium text-white">{p.name}</h4>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-semibold text-pink-400">${p.price}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(p.id);
                              setFormState({
                                name: p.name,
                                brand: p.brand,
                                category: p.category,
                                price: p.price,
                                originalPrice: p.originalPrice,
                                rating: p.rating,
                                reviewCount: p.reviewCount,
                                image: p.image,
                                badge: p.badge,
                                volumeOrSize: p.volumeOrSize,
                                shortDescription: p.shortDescription,
                                fullDescription: p.fullDescription,
                                keyIngredients: p.keyIngredients,
                                skinType: p.skinType,
                                features: p.features,
                                inStock: p.inStock,
                              });
                              setIngredientsText(p.keyIngredients.join(', '));
                              setFeaturesText(p.features.join(', '));
                              setOriginalPriceText(p.originalPrice ? String(p.originalPrice) : '');
                              setAdminMode('form');
                            }}
                            className="px-3.5 py-1.5 rounded-lg border border-white/20 text-xs font-medium text-white hover:border-pink-500"
                          >
                            Edit
                          </button>
                          <button type="button" onClick={() => deleteProduct(p.id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/20 border border-red-500/30">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveProduct} className="p-8 rounded-2xl bg-white/5 border border-white/10 space-y-6 shadow-sm">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <button type="button" onClick={() => setAdminMode('list')} className="text-xs text-white/60 hover:text-white">
                      ← Back to List
                    </button>
                    <h2 className="font-serif-luxury text-xl font-medium text-white">{editingId ? 'Edit Product & Price' : 'New Product'}</h2>
                  </div>

                  {formError && <div className="p-3.5 rounded-xl bg-red-500/20 text-xs text-red-300 border border-red-500/30">{formError}</div>}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1">Product Name *</label>
                      <input
                        type="text"
                        required
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1">Brand *</label>
                      <input
                        type="text"
                        required
                        value={formState.brand}
                        onChange={(e) => setFormState({ ...formState, brand: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1">Category *</label>
                      <select
                        value={formState.category}
                        onChange={(e) => setFormState({ ...formState, category: e.target.value as ConcreteProductCategory })}
                        className="w-full px-4 py-2.5 bg-[#161014] border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
                      >
                        {ALLOWED_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1">Price ($) *</label>
                      <input
                        type="number"
                        required
                        step="0.01"
                        value={formState.price}
                        onChange={(e) => setFormState({ ...formState, price: Number(e.target.value) })}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500 tabular-nums"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1">Volume / Size *</label>
                      <input
                        type="text"
                        required
                        value={formState.volumeOrSize}
                        onChange={(e) => setFormState({ ...formState, volumeOrSize: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1">Short Description *</label>
                      <input
                        type="text"
                        required
                        value={formState.shortDescription}
                        onChange={(e) => setFormState({ ...formState, shortDescription: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1">Full Description *</label>
                      <textarea
                        required
                        rows={3}
                        value={formState.fullDescription}
                        onChange={(e) => setFormState({ ...formState, fullDescription: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                    <button type="button" onClick={() => setAdminMode('list')} className="px-5 py-2.5 rounded-full border border-white/20 text-xs text-white/70">
                      Cancel
                    </button>
                    <button type="submit" disabled={isSaving} className="px-6 py-2.5 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider shadow-sm">
                      {isSaving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Product'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          )}

          {/* FEATURES VIEW */}
          {activeView === 'features' && (
            <motion.div key="features" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex-1 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 space-y-12">
              <div className="text-center space-y-4 max-w-2xl mx-auto">
                <span className="px-3.5 py-1.5 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-300 text-xs font-semibold tracking-wider uppercase">
                  Proprietary AI Dermatology
                </span>
                <h1 className="font-serif-luxury text-4xl sm:text-5xl text-white">Advanced Diagnostic Features</h1>
                <p className="text-white/70 text-sm leading-relaxed">
                  Stored securely in Cloud Firebase, our neural diagnostic pipelines analyze your skin biometrics in real time to curate bespoke botanical formulations.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4 shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif-luxury text-xl text-white font-medium">Computer Vision Biometrics</h3>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Evaluates epidermal hydration depth, pore micro-relief, and melanin distribution with 99.4% clinical precision.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4 shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif-luxury text-xl text-white font-medium">Cloud Firestore Synchronization</h3>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Your personalized skin scores, favorites, and custom routines sync instantly across all your devices via encrypted Firestore documents.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4 shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400">
                    <Database className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif-luxury text-xl text-white font-medium">Bespoke Ingredient Matching</h3>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Cross-references your skin profile against over 450 active botanical extracts and peptide complexes stored in our cloud catalog.
                  </p>
                </div>
              </div>

              <div className="text-center pt-4">
                <button type="button" onClick={() => navigateTo('catalog')} className="px-7 py-3.5 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-pink-500 transition-colors shadow-lg">
                  Test Features on Shop Catalog
                </button>
              </div>
            </motion.div>
          )}

          {/* PRICING VIEW */}
          {activeView === 'pricing' && (
            <motion.div key="pricing" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex-1 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 space-y-12">
              <div className="text-center space-y-4 max-w-2xl mx-auto">
                <span className="px-3.5 py-1.5 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-300 text-xs font-semibold tracking-wider uppercase">
                  Bespoke Subscriptions
                </span>
                <h1 className="font-serif-luxury text-4xl sm:text-5xl text-white">Cloud-Curated Pricing Tiers</h1>
                <p className="text-white/70 text-sm leading-relaxed">
                  Managed and priced in real time via Cloud Firestore. Select your tier for automated monthly shipments of fresh artisanal skincare formulations.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-8 rounded-3xl bg-white/5 border border-white/10 flex flex-col justify-between space-y-6 shadow-sm">
                  <div className="space-y-3">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-pink-400">Essential Care</span>
                    <h3 className="font-serif-luxury text-2xl text-white">Botanical Tier</h3>
                    <div className="text-3xl font-bold text-white tabular-nums">$38 <span className="text-xs font-normal text-white/50">/ month</span></div>
                    <p className="text-xs text-white/70 leading-relaxed">Includes one cleanser & daily moisturizer curated to your skin scan.</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-white/80">
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> Monthly Cloud Skin Sync</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> Standard Air Shipping</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> 10% Catalog Discount</li>
                  </ul>
                  <button type="button" onClick={() => navigateTo('catalog')} className="w-full py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold uppercase tracking-wider transition-colors">
                    Select Tier
                  </button>
                </div>

                <div className="p-8 rounded-3xl bg-gradient-to-b from-pink-900/30 via-[#1A1318] to-[#1A1318] border border-pink-500/50 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-pink-600 text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-bl-xl shadow">
                    Most Popular
                  </div>
                  <div className="space-y-3">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-pink-300">Advanced Routine</span>
                    <h3 className="font-serif-luxury text-2xl text-white">Élixir Vault</h3>
                    <div className="text-3xl font-bold text-white tabular-nums">$74 <span className="text-xs font-normal text-white/50">/ month</span></div>
                    <p className="text-xs text-white/70 leading-relaxed">Full complete regimen with targeted serums, oils, and barrier crèmes.</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-white/90">
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> Bi-weekly AI Skin Updates</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> Priority Express Shipping</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> 20% Catalog Discount</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> 24/7 Dermatologist Chat</li>
                  </ul>
                  <button type="button" onClick={() => navigateTo('catalog')} className="w-full py-3.5 rounded-full bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-lg">
                    Select Vault Tier
                  </button>
                </div>

                <div className="p-8 rounded-3xl bg-white/5 border border-white/10 flex flex-col justify-between space-y-6 shadow-sm">
                  <div className="space-y-3">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-pink-400">Ultimate Luxury</span>
                    <h3 className="font-serif-luxury text-2xl text-white">Master Alchemist</h3>
                    <div className="text-3xl font-bold text-white tabular-nums">$140 <span className="text-xs font-normal text-white/50">/ month</span></div>
                    <p className="text-xs text-white/70 leading-relaxed">Custom hand-compounded extractions formulated specifically in Paris.</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-white/80">
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> Bespoke Laboratory Batch</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> Dedicated Chemist Concierge</li>
                    <li className="flex items-center gap-2"><Check className="h-4 w-4 text-pink-400 shrink-0" /> Complimentary VIP Gifts</li>
                  </ul>
                  <button type="button" onClick={() => navigateTo('catalog')} className="w-full py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold uppercase tracking-wider transition-colors">
                    Select Master Tier
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ABOUT VIEW */}
          {activeView === 'about' && (
            <motion.div key="about" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 mx-auto max-w-5xl px-4 py-16 text-center space-y-6">
              <h1 className="font-serif-luxury text-4xl text-white">About Skinora & Élixir Botanique</h1>
              <p className="text-white/70 max-w-xl mx-auto text-sm leading-relaxed">
                We combine ancient botanical apothecary traditions with state-of-the-art AI precision to craft zero-toxin, high-efficacy cosmetics.
              </p>
              <button type="button" onClick={() => navigateTo('catalog')} className="px-6 py-3 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider shadow-sm">
                Discover Catalog
              </button>
            </motion.div>
          )}

          {/* CONTACT VIEW */}
          {activeView === 'contact' && (
            <motion.div key="contact" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex-1 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 space-y-12">
              <div className="text-center space-y-4 max-w-2xl mx-auto">
                <h1 className="font-serif-luxury text-4xl sm:text-5xl text-white">Concierge & Client Care</h1>
                <p className="text-white/70 text-sm leading-relaxed">
                  Have questions about your bespoke skin analysis, botanical formulations, or order status? Our aesthetic dermatologists and client concierges are available around the clock.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400 mx-auto">
                    <span className="text-xl font-serif">@</span>
                  </div>
                  <h3 className="font-serif-luxury text-lg text-white font-medium">Email Support</h3>
                  <p className="text-xs text-white/60">Dedicated assistance for orders & skin routines</p>
                  <p className="text-xs font-semibold text-pink-300 pt-1">concierge@elixirbotanique.com</p>
                </div>

                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400 mx-auto">
                    <span className="text-lg font-serif">☎</span>
                  </div>
                  <h3 className="font-serif-luxury text-lg text-white font-medium">Telephone Care</h3>
                  <p className="text-xs text-white/60">Toll-free expert botanical consultation</p>
                  <p className="text-xs font-semibold text-pink-300 pt-1">+1 (800) 555-SKIN / +1 (800) 555-7546</p>
                </div>

                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400 mx-auto">
                    <span className="text-lg font-serif">⚲</span>
                  </div>
                  <h3 className="font-serif-luxury text-lg text-white font-medium">Apothecary Flagship</h3>
                  <p className="text-xs text-white/60">Visit our climate-controlled formulation lab</p>
                  <p className="text-xs font-semibold text-pink-300 pt-1">450 Boulevard Saint-Germain, Paris</p>
                </div>
              </div>

              <div className="max-w-xl mx-auto p-8 rounded-3xl bg-white/5 border border-white/10 shadow-xl space-y-6">
                <h3 className="font-serif-luxury text-2xl text-white text-center">Send a Direct Inquiry</h3>
                <form onSubmit={(e) => { e.preventDefault(); alert('Thank you! Your message has been sent to the Skinora Concierge team.'); }} className="space-y-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">Full Name</label>
                    <input type="text" required placeholder="Lady Elizabeth" className="w-full px-4 py-3 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-pink-500" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">Email Address</label>
                    <input type="email" required placeholder="elizabeth@luxury.com" className="w-full px-4 py-3 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-pink-500" />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">Inquiry Details or Skin Query</label>
                    <textarea rows={4} required placeholder="Tell us about your skincare goals or order..." className="w-full px-4 py-3 bg-white/5 border border-white/15 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-pink-500 resize-none" />
                  </div>
                  <button type="submit" className="w-full py-3.5 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-pink-500 transition-colors shadow-lg">
                    Transmit Message
                  </button>
                </form>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Quick View Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)} />
          <div className="relative z-10 w-full max-w-2xl bg-[#1A1318] border border-white/20 rounded-3xl overflow-hidden p-6 sm:p-8 shadow-2xl">
            <button type="button" onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 p-2 text-white/50 hover:text-white">
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full aspect-square object-cover rounded-2xl bg-white/10" referrerPolicy="no-referrer" />
              <div className="space-y-4">
                <div>
                  <span className="text-xs uppercase text-pink-400 font-semibold">{selectedProduct.brand}</span>
                  <h2 className="font-serif-luxury text-2xl font-medium mt-0.5 text-white">{selectedProduct.name}</h2>
                </div>
                <p className="text-xs text-white/70 leading-relaxed">{selectedProduct.fullDescription}</p>
                <div className="text-xl font-semibold text-white tabular-nums">${selectedProduct.price}</div>
                <button
                  type="button"
                  onClick={() => {
                    toggleFavorite(selectedProduct.id);
                  }}
                  className="w-full py-3 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
                >
                  <Heart className={`h-4 w-4 ${isFavorite(selectedProduct.id) ? 'fill-white' : ''}`} />
                  <span>{isFavorite(selectedProduct.id) ? 'Saved in Favorites' : 'Save to Favorites'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#161014] py-8 text-xs text-white/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-serif-luxury text-white font-medium">Skinora</span>
            <span>·</span>
            <span>AI-Powered Skincare & Cosmetics</span>
          </div>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => navigateTo('features')} className="hover:text-white">Features</button>
            <button type="button" onClick={() => navigateTo('pricing')} className="hover:text-white">Pricing</button>
            <button type="button" onClick={() => navigateTo('about')} className="hover:text-white">About</button>
            <button type="button" onClick={() => navigateTo('admin')} className="text-pink-400 hover:underline">Admin Studio</button>
          </div>
        </div>
      </footer>

      <SkinScanModal
        isOpen={isSkinScanOpen}
        onClose={() => setIsSkinScanOpen(false)}
        products={products}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />
      <BeautyBot />
    </div>
  );
}

export default function Home() {
  return (
    <FirebaseAuthProvider>
      <ProductsProvider>
        <FavoritesProvider>
          <SkinoraApp />
        </FavoritesProvider>
      </ProductsProvider>
    </FirebaseAuthProvider>
  );
}
