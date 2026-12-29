/**
 * Firestore Security Rules Test Specification (Emulator Suite)
 * Run locally with:
 *   npm i -D @firebase/rules-unit-testing vitest
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */

export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated product create', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified admin email spoof', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field injection on product', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'Owner UID spoofing on create', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'javascript: URL scheme in affiliateUrl', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized title string (>140 chars)', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'Invalid platform enum value', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'Client-forged createdAt timestamp', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'Mutating immutable ownerId/createdAt', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'Public read of inactive/draft product', collection: 'products', expected: 'PERMISSION_DENIED' },
  { name: 'Orphan clickLog referencing missing product', collection: 'clickLogs', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin self-promotion in /admins', collection: 'admins', expected: 'PERMISSION_DENIED' },
] as const;
