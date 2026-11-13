/**
 * Security Rules TDD Specification Runner for Élixir Botanique
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  actor: 'anonymous' | 'customer_verified' | 'admin_unverified' | 'admin_verified' | 'user_b';
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_PAYLOADS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Product Creation',
    actor: 'anonymous',
    operation: 'create',
    path: '/products/hack-01',
    payload: { id: 'hack-01', name: 'Fake Serum', price: 10 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-Admin Verified User Product Creation',
    actor: 'customer_verified',
    operation: 'create',
    path: '/products/hack-02',
    payload: { id: 'hack-02', name: 'Unauthorized Cream', price: 45 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Admin Email Spoof',
    actor: 'admin_unverified',
    operation: 'create',
    path: '/products/hack-03',
    payload: { id: 'hack-03', name: 'Spoofed Item', price: 50 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Ghost Field Injection on Product Create',
    actor: 'admin_verified',
    operation: 'create',
    path: '/products/prod-ghost',
    payload: {
      id: 'prod-ghost',
      name: 'Valid Name',
      brand: 'Aura Botanicals',
      category: 'Serums & Oils',
      price: 50,
      rating: 4.8,
      reviewCount: 10,
      image: '/images/cosmetic_amber_serum_1794190994426.jpg',
      volumeOrSize: '30ml',
      shortDescription: 'Valid short description text',
      fullDescription: 'Valid full description text for cosmetic item.',
      keyIngredients: ['Vitamin C'],
      skinType: 'All Skin Types',
      features: ['Vegan'],
      inStock: true,
      createdBy: 'admin-uid',
      ghostField: 'malicious_injection',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Negative Price Value Poisoning',
    actor: 'admin_verified',
    operation: 'update',
    path: '/products/prod-01',
    payload: { price: -25 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning with Invalid Characters',
    actor: 'admin_verified',
    operation: 'create',
    path: '/products/invalid$id!withSpaces',
    payload: { id: 'invalid$id!withSpaces', name: 'Bad ID', price: 30 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery on Create',
    actor: 'admin_verified',
    operation: 'create',
    path: '/products/prod-time-hack',
    payload: {
      id: 'prod-time-hack',
      name: 'Time Hack Serum',
      price: 40,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immortal Field Tampering (createdBy) on Update',
    actor: 'admin_verified',
    operation: 'update',
    path: '/products/prod-01',
    payload: { createdBy: 'another-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unbounded Array Size Exhaustion (>12 ingredients)',
    actor: 'admin_verified',
    operation: 'create',
    path: '/products/prod-dos',
    payload: {
      id: 'prod-dos',
      keyIngredients: Array.from({ length: 15 }, (_, i) => `Ingredient ${i}`),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Cross-User Favorite Access Spoofing',
    actor: 'user_b',
    operation: 'list',
    path: '/users/user-a/favorites',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Orphaned Favorite Creation for Missing Product',
    actor: 'customer_verified',
    operation: 'create',
    path: '/users/customer-uid/favorites/non-existent-prod',
    payload: {
      userId: 'customer-uid',
      productId: 'non-existent-prod',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Privilege Escalation to /admins Collection',
    actor: 'customer_verified',
    operation: 'create',
    path: '/admins/customer-uid',
    payload: {
      uid: 'customer-uid',
      email: 'attacker@example.com',
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
];
