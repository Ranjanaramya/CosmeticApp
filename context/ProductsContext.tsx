'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { useFirebaseAuth } from '@/context/FirebaseAuthContext';
import { PRODUCTS as DEFAULT_PRODUCTS } from '@/data/products';
import { Product, ProductFormInput } from '@/types/product';
import {
  generateProductId,
  sanitizeProductInput,
  validateProductInput,
} from '@/lib/product-validation';

interface ProductsContextType {
  products: Product[];
  isLoading: boolean;
  isCatalogSeeded: boolean;
  isFirestoreSynced: boolean;
  catalogError: string | null;
  availableBrands: string[];
  addProduct: (input: ProductFormInput) => Promise<Product>;
  updateProduct: (productId: string, input: ProductFormInput) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  seedInitialCatalog: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const { user, isAdmin } = useFirebaseAuth();
  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);
  const [hasResolvedConfig, setHasResolvedConfig] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const autoSeedAttemptedRef = useRef(false);

  // Listen to storeConfig/catalog to distinguish fresh DB from intentionally emptied catalog
  useEffect(() => {
    const configRef = doc(db, 'storeConfig', 'catalog');
    const unsubscribe = onSnapshot(
      configRef,
      (snapshot) => {
        setIsCatalogSeeded(snapshot.exists() && Boolean(snapshot.data()?.seeded));
        setHasResolvedConfig(true);
      },
      (error) => {
        setHasResolvedConfig(true);
        handleFirestoreError(error, OperationType.GET, 'storeConfig/catalog');
      }
    );

    return () => unsubscribe();
  }, []);

  // Listen to live products collection
  useEffect(() => {
    const productsRef = collection(db, 'products');
    const unsubscribe = onSnapshot(
      productsRef,
      (snapshot) => {
        const items: Product[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            name: String(d.name ?? ''),
            brand: String(d.brand ?? ''),
            category: d.category,
            price: Number(d.price ?? 0),
            originalPrice:
              typeof d.originalPrice === 'number' ? d.originalPrice : undefined,
            rating: Number(d.rating ?? 4.8),
            reviewCount: Number(d.reviewCount ?? 0),
            image: String(d.image ?? ''),
            badge: d.badge || undefined,
            volumeOrSize: String(d.volumeOrSize ?? ''),
            shortDescription: String(d.shortDescription ?? ''),
            fullDescription: String(d.fullDescription ?? ''),
            keyIngredients: Array.isArray(d.keyIngredients) ? d.keyIngredients : [],
            skinType: String(d.skinType ?? ''),
            features: Array.isArray(d.features) ? d.features : [],
            inStock: Boolean(d.inStock ?? true),
            createdBy: d.createdBy ? String(d.createdBy) : undefined,
          };
        });

        items.sort((a, b) => a.id.localeCompare(b.id));
        setFirestoreProducts(items);
        setIsLoading(false);
        setCatalogError(null);
      },
      (error) => {
        setIsLoading(false);
        setCatalogError('Unable to load products from Firestore.');
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    return () => unsubscribe();
  }, []);

  const seedInitialCatalog = async () => {
    if (!user || !isAdmin) {
      throw new Error('Only signed-in administrators can initialize the Firestore catalog.');
    }

    const configPath = 'storeConfig/catalog';
    try {
      const configSnap = await getDoc(doc(db, 'storeConfig', 'catalog'));
      if (configSnap.exists() && configSnap.data()?.seeded) {
        return;
      }

      const batch = writeBatch(db);
      for (const item of DEFAULT_PRODUCTS) {
        const productRef = doc(db, 'products', item.id);
        const payload: Record<string, unknown> = {
          id: item.id,
          name: item.name,
          brand: item.brand,
          category: item.category,
          price: item.price,
          rating: item.rating,
          reviewCount: item.reviewCount,
          image: item.image,
          volumeOrSize: item.volumeOrSize,
          shortDescription: item.shortDescription,
          fullDescription: item.fullDescription,
          keyIngredients: item.keyIngredients,
          skinType: item.skinType,
          features: item.features,
          inStock: item.inStock,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (item.originalPrice !== undefined) {
          payload.originalPrice = item.originalPrice;
        }
        if (item.badge !== undefined) {
          payload.badge = item.badge;
        }
        batch.set(productRef, payload);
      }

      batch.set(doc(db, 'storeConfig', 'catalog'), {
        seeded: true,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, configPath);
    }
  };

  // Automatically seed default catalog once when verified admin first signs into an unseeded DB
  useEffect(() => {
    if (
      !isLoading &&
      hasResolvedConfig &&
      isAdmin &&
      user &&
      !isCatalogSeeded &&
      firestoreProducts.length === 0 &&
      !autoSeedAttemptedRef.current
    ) {
      autoSeedAttemptedRef.current = true;
      void seedInitialCatalog();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, hasResolvedConfig, isAdmin, user?.uid, isCatalogSeeded, firestoreProducts.length]);

  const addProduct = async (rawInput: ProductFormInput): Promise<Product> => {
    if (!user || !isAdmin) {
      throw new Error('Administrator authentication required to add products.');
    }

    const sanitized = sanitizeProductInput(rawInput);
    const validationError = validateProductInput(sanitized);
    if (validationError) {
      throw new Error(validationError);
    }

    const productId = sanitized.id || generateProductId(sanitized.name);
    const productPath = `products/${productId}`;

    const payload: Record<string, unknown> = {
      id: productId,
      name: sanitized.name,
      brand: sanitized.brand,
      category: sanitized.category,
      price: sanitized.price,
      rating: sanitized.rating,
      reviewCount: sanitized.reviewCount,
      image: sanitized.image,
      volumeOrSize: sanitized.volumeOrSize,
      shortDescription: sanitized.shortDescription,
      fullDescription: sanitized.fullDescription,
      keyIngredients: sanitized.keyIngredients,
      skinType: sanitized.skinType,
      features: sanitized.features,
      inStock: sanitized.inStock,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (sanitized.originalPrice !== undefined) {
      payload.originalPrice = sanitized.originalPrice;
    }
    if (sanitized.badge !== undefined) {
      payload.badge = sanitized.badge;
    }

    try {
      await setDoc(doc(db, 'products', productId), payload);
      if (!isCatalogSeeded) {
        await setDoc(doc(db, 'storeConfig', 'catalog'), {
          seeded: true,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      }
      return {
        ...sanitized,
        id: productId,
        createdBy: user.uid,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, productPath);
    }
  };

  const updateProduct = async (productId: string, rawInput: ProductFormInput): Promise<void> => {
    if (!user || !isAdmin) {
      throw new Error('Administrator authentication required to update products.');
    }

    const sanitized = sanitizeProductInput({ ...rawInput, id: productId });
    const validationError = validateProductInput(sanitized);
    if (validationError) {
      throw new Error(validationError);
    }

    const productPath = `products/${productId}`;
    const updates: Record<string, unknown> = {
      name: sanitized.name,
      brand: sanitized.brand,
      category: sanitized.category,
      price: sanitized.price,
      originalPrice:
        sanitized.originalPrice !== undefined ? sanitized.originalPrice : deleteField(),
      rating: sanitized.rating,
      reviewCount: sanitized.reviewCount,
      image: sanitized.image,
      badge: sanitized.badge !== undefined ? sanitized.badge : deleteField(),
      volumeOrSize: sanitized.volumeOrSize,
      shortDescription: sanitized.shortDescription,
      fullDescription: sanitized.fullDescription,
      keyIngredients: sanitized.keyIngredients,
      skinType: sanitized.skinType,
      features: sanitized.features,
      inStock: sanitized.inStock,
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(doc(db, 'products', productId), updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, productPath);
    }
  };

  const deleteProduct = async (productId: string): Promise<void> => {
    if (!user || !isAdmin) {
      throw new Error('Administrator authentication required to delete products.');
    }

    const productPath = `products/${productId}`;
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, productPath);
    }
  };

  // Display Firestore products once seeded/present; otherwise show initial preview catalog
  const products = useMemo(() => {
    if (firestoreProducts.length > 0 || isCatalogSeeded) {
      return firestoreProducts;
    }
    return DEFAULT_PRODUCTS;
  }, [firestoreProducts, isCatalogSeeded]);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const isFirestoreSynced = firestoreProducts.length > 0 || isCatalogSeeded;

  return (
    <ProductsContext.Provider
      value={{
        products,
        isLoading,
        isCatalogSeeded,
        isFirestoreSynced,
        catalogError,
        availableBrands,
        addProduct,
        updateProduct,
        deleteProduct,
        seedInitialCatalog,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return context;
}
