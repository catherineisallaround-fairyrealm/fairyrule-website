# FairyRule Audio Paywall — Security Specification (Phase 0 TDD)

## 1. Data Invariants & Master Source of Truth
1. **Paywall Isolation Invariant**: Full paid audio URLs live exclusively in `/audioProducts/{audioId}/private/media` and NEVER in the public `/audioProducts/{audioId}` catalog document. Reading `private/media` requires either:
   - `isAdmin()` (verified admin email or `/admins/{uid}` document), OR
   - Parent `/audioProducts/{audioId}` exists with `published == true` AND:
     - `isFreePreview == true`, OR
     - Authenticated verified user with active membership (`/memberships/{uid}.status == 'active'`) when parent `includedInMembership == true`, OR
     - Authenticated verified user with active single-audio entitlement (`/users/{uid}/entitlements/{audioId}.status == 'active'`).
2. **Entitlement Authority Invariant**: Only `isAdmin()` can create, update, or delete `/memberships/{userId}` or `/users/{userId}/entitlements/{audioId}`. Regular users can never self-grant paid access or alter status.
3. **PII Isolation Invariant**: `/users/{userId}` contains email and displayName and is strictly readable only by `isOwner(userId)` or `isAdmin()`. Blanket `isSignedIn()` reads or lists are forbidden.
4. **Admin Bootstrapping & Spoof Guard**: `isAdmin()` mandates `request.auth != null && request.auth.token.email_verified == true` before checking bootstrapped owner emails or `/admins/{uid}`.
5. **Purchase Request Integrity**: A verified user can only create `/purchaseRequests/{requestId}` with `userId == request.auth.uid`, `userEmail == request.auth.token.email`, `status == 'pending'`, server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and valid existing `audioId` when `kind == 'single_audio'`. Only `isAdmin()` can transition `status` to `approved` or `declined`.
6. **Immutability & Strict Schema**: Every write validates required + allowed keys (`hasAll` + `hasOnly`), exact types, bounded string lengths, ID regex `^[a-zA-Z0-9_\-]+$`, server timestamps, and immutable identity/creation fields on update.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. **Paywall Bypass (Unauthenticated Read)**: `GET /audioProducts/paid-audio-1/private/media` with no auth -> DENIED.
2. **Paywall Bypass (Logged-in Non-Buyer)**: `GET /audioProducts/paid-audio-1/private/media` as verified user without entitlement or active membership -> DENIED.
3. **Self-Granted Membership**: `CREATE /memberships/userA` by `userA` with `{ status: "active", plan: "monthly", ... }` -> DENIED.
4. **Self-Granted Single Audio Entitlement**: `CREATE /users/userA/entitlements/paid-audio-1` by `userA` with `{ status: "active", ... }` -> DENIED.
5. **Privilege Escalation (Ghost Role Field on User Profile)**: `CREATE /users/userA` with `{ uid: "userA", email: "a@test.com", displayName: "A", role: "admin", isAdmin: true, ... }` -> DENIED via `hasOnly`.
6. **Email Spoofing Attack**: `GET /users/victim` with `auth.token.email = "catherineisallaround@gmail.com"` and `auth.token.email_verified = false` -> DENIED.
7. **PII Cross-User Read**: `GET /users/userB` authenticated as `userA` -> DENIED.
8. **Blanket List Scraping**: `LIST /purchaseRequests` by `userA` without `where('userId', '==', 'userA')` -> DENIED by `resource.data.userId == request.auth.uid`.
9. **Purchase Request Identity Spoofing**: `CREATE /purchaseRequests/req1` by `userA` setting `userId: "userB"` or `status: "approved"` -> DENIED.
10. **Orphaned Single-Audio Purchase Request**: `CREATE /purchaseRequests/req2` with `kind: "single_audio"` and non-existent `audioId: "does-not-exist"` -> DENIED by `exists(...)`.
11. **ID Poisoning & Oversized Payload (DoW)**: `CREATE /purchaseRequests/<200-char-invalid-id>` or `message` > 600 chars -> DENIED by `isValidId` and `.size()`.
12. **Timestamp Forgery / Immutable Field Mutation**: `UPDATE /users/userA` mutating `email` or `createdAt`, or sending client timestamp instead of `request.time` -> DENIED.
