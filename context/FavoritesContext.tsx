'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { useFirebaseAuth } from '@/context/FirebaseAuthContext';
import { useProducts } from '@/context/ProductsContext';
import { Product } from '@/types/product';

interface FavoritesContextType {
  favorites: string[];
  favoritesCount: number;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => void;
  removeFavorite: (productId: string) => void;
  clearFavorites: () => void;
  favoriteProducts: Product[];
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  lastToggledItem: { product: Product; added: boolean } | null;
  dismissToast: () => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const STORAGE_KEY = 'elixir_botanique_favorites_v1';

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady } = useFirebaseAuth();
  const { products, isFirestoreSynced } = useProducts();

  const [localFavorites, setLocalFavorites] = useState<string[]>(['prod-01', 'prod-03']);

  // Load from localStorage on mount after initial hydration
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setLocalFavorites(parsed);
          }
        }
      } catch {
        // fallback
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const [cloudFavorites, setCloudFavorites] = useState<string[] | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastToggledItem, setLastToggledItem] = useState<{
    product: Product;
    added: boolean;
  } | null>(null);

  // Sync localFavorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localFavorites));
    } catch (e) {
      console.warn('Could not save favorites to localStorage', e);
    }
  }, [localFavorites]);

  // Subscribe to Firestore favorites when authenticated & verified
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }

    const favoritesPath = `users/${user.uid}/favorites`;
    const q = query(
      collection(db, 'users', user.uid, 'favorites'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const ids = snapshot.docs.map((d) => d.id);
        setCloudFavorites(ids);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, favoritesPath);
      }
    );

    return () => {
      setCloudFavorites(null);
      unsubscribe();
    };
  }, [authReady, user]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!lastToggledItem) return;
    const timer = setTimeout(() => {
      setLastToggledItem(null);
    }, 3200);
    return () => clearTimeout(timer);
  }, [lastToggledItem]);

  const usingCloudFavorites = Boolean(
    user && user.emailVerified && isFirestoreSynced && cloudFavorites !== null
  );

  const favorites = useMemo(() => {
    const raw = usingCloudFavorites && cloudFavorites ? cloudFavorites : localFavorites;
    // Keep only IDs that correspond to active catalog items when loaded
    const validIds = new Set(products.map((p) => p.id));
    return products.length > 0 ? raw.filter((id) => validIds.has(id)) : raw;
  }, [usingCloudFavorites, cloudFavorites, localFavorites, products]);

  const isFavorite = (productId: string) => favorites.includes(productId);

  const persistCloudFavorite = async (productId: string, shouldAdd: boolean) => {
    if (!user || !user.emailVerified || !isFirestoreSynced) return;
    const favPath = `users/${user.uid}/favorites/${productId}`;
    const favRef = doc(db, 'users', user.uid, 'favorites', productId);

    try {
      if (shouldAdd) {
        await setDoc(favRef, {
          userId: user.uid,
          productId,
          createdAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(favRef);
      }
    } catch (error) {
      handleFirestoreError(
        error,
        shouldAdd ? OperationType.CREATE : OperationType.DELETE,
        favPath
      );
    }
  };

  const toggleFavorite = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    const exists = favorites.includes(productId);
    const nextAdd = !exists;

    if (usingCloudFavorites) {
      void persistCloudFavorite(productId, nextAdd);
    } else {
      setLocalFavorites((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
    }

    if (product) {
      setLastToggledItem({ product, added: nextAdd });
    }
  };

  const removeFavorite = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (usingCloudFavorites) {
      void persistCloudFavorite(productId, false);
    } else {
      setLocalFavorites((prev) => prev.filter((id) => id !== productId));
    }
    if (product) {
      setLastToggledItem({ product, added: false });
    }
  };

  const clearFavorites = () => {
    if (usingCloudFavorites) {
      favorites.forEach((id) => {
        void persistCloudFavorite(id, false);
      });
    } else {
      setLocalFavorites([]);
    }
  };

  const dismissToast = () => setLastToggledItem(null);

  const favoriteProducts = useMemo(() => {
    return products.filter((p) => favorites.includes(p.id));
  }, [favorites, products]);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        favoritesCount: favorites.length,
        isFavorite,
        toggleFavorite,
        removeFavorite,
        clearFavorites,
        favoriteProducts,
        isDrawerOpen,
        setIsDrawerOpen,
        lastToggledItem,
        dismissToast,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
