# Security Specification: Élixir Botanique

## 1. Data Invariants
1. **Admin-Only Catalog Mutations**: Only verified administrators (`request.auth.token.email_verified == true` and either the bootstrapped admin email `ramya760992@gmail.com` or an existing `/admins/{uid}` record) may create, update, or delete `/products/{productId}` and `/storeConfig/{configId}`.
2. **Product Structural Integrity**: Every product must contain valid bounded strings, positive numeric `price > 0`, valid category from the allowed set, bounded arrays (`keyIngredients.size() <= 12`, `features.size() <= 10`), immutable `createdBy` and `createdAt`, and server-enforced timestamps (`request.time`).
3. **Owner-Only Saved Favorites**: A favorite document at `/users/{userId}/favorites/{productId}` can only be read, listed, created, or deleted by the verified authenticated user whose `request.auth.uid == userId`, where `incoming().userId == request.auth.uid`, `incoming().productId == productId`, and the target `/products/{productId}` document exists.
4. **No Privilege Escalation**: Clients cannot write to `/admins/{adminId}` or inject unallowed shadow fields into any collection (`hasOnly` enforced on both `create` and `affectedKeys()` on `update`).
5. **No PII Exposure**: Public `/products` documents contain zero user PII. User-specific `/users/{userId}/favorites` documents are strictly isolated to the owner.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Product Creation**: Anonymous client attempts `POST /products/hack-01` -> `PERMISSION_DENIED`.
2. **Non-Admin Verified User Product Creation**: Authenticated non-admin customer attempts `POST /products/hack-02` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with admin email but `email_verified: false` attempts `POST /products/hack-03` -> `PERMISSION_DENIED`.
4. **Shadow/Ghost Field Injection on Product Create**: Admin attempts to include `isFeaturedSuperDiscount: true` on `create` -> `PERMISSION_DENIED`.
5. **Negative or Zero Price Poisoning**: Admin attempts to set `price: -10` or `price: 0` or `price: "free"` -> `PERMISSION_DENIED`.
6. **ID Poisoning (Oversized/Invalid ID)**: Attempt to access/create `/products/invalid$id!withSpacesAndMoreThan128Chars...` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery on Create/Update**: Client supplies custom `createdAt` or `updatedAt` instead of `serverTimestamp()` (`request.time`) -> `PERMISSION_DENIED`.
8. **Immortal Field Tampering on Update**: Admin update tries to alter `createdAt` or `createdBy` -> `PERMISSION_DENIED`.
9. **Unbounded Array / String DoS**: Product payload with 15 `keyIngredients` or 2000-char `shortDescription` -> `PERMISSION_DENIED`.
10. **Cross-User Favorite Spoofing**: User A tries to read/list/write `/users/userB/favorites/prod-01` -> `PERMISSION_DENIED`.
11. **Orphaned Favorite Creation**: User A tries to favorite `/users/userA/favorites/non-existent-prod` -> `PERMISSION_DENIED` (`exists()` check fails).
12. **Client Privilege Escalation**: Signed-in non-admin tries to write `/admins/{myUid}` -> `PERMISSION_DENIED`.
