# Security Specification — PickNest Affiliate Storefront

## 1. Data Invariants
1. **Product Ownership & Integrity**: Every `/products/{productId}` document must be created by a verified administrator (`request.auth.token.email_verified == true` and either matching `abdulhannanseoo@gmail.com` or existing in `/admins/{uid}`). `ownerId` and `createdAt` are immutable after creation.
2. **Public Catalog Visibility**: Unauthenticated visitors may only `get` or `list` products where `active == true`. Draft/hidden products (`active == false`) are strictly restricted to verified admins.
3. **Link & XSS Safety**: `affiliateUrl` must be a valid `https://` URL (max 1000 chars). No `javascript:` or `data:` URLs are permitted.
4. **Click Tracking Integrity**: Anyone visiting the storefront may create a `/clickLogs/{clickId}` document only if the referenced `productId` exists, is `active == true`, uses server `request.time`, and matches strict key/type constraints. Only verified admins may read or delete click logs.
5. **Privilege Escalation Prevention**: Clients cannot write to `/admins/{userId}` unless they are already a verified admin.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Product Create**: Anonymous client writes to `/products/prod_1`.
2. **Unverified Admin Email Spoof**: User with email `abdulhannanseoo@gmail.com` and `email_verified: false` writes to `/products/prod_2`.
3. **Shadow Field Injection**: Admin writes product with extra field `{ isSuperAdmin: true }`.
4. **Owner Spoofing**: Admin creates product with `ownerId: "different-uid"`.
5. **JavaScript Scheme URL**: Admin creates product with `affiliateUrl: "javascript:alert(1)"`.
6. **Oversized Title Poisoning**: Admin creates product with 500-char `title`.
7. **Invalid Platform Enum**: Admin creates product with `platform: "ebay_fake"`.
8. **Client Timestamp Forgery**: Admin creates product with backdated `createdAt`.
9. **Immutable Field Overwrite**: Admin updates `ownerId` or `createdAt` on an existing product.
10. **Reading Draft Product as Public**: Visitor tries to `get` or `list` a product with `active: false`.
11. **Orphan Click Log**: Visitor creates `/clickLogs/c1` referencing non-existent `productId: "missing"`.
12. **Self-Promotion to Admin**: Regular authenticated user creates `/admins/{theirUid}`.

## 3. Manual Review Reminder
Review and test `firestore.rules` in the Firebase Console Rules Playground before publishing or launching to production traffic.
