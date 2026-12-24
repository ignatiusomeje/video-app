# ReelLeaf Security Specification

## 1. Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be read by its owner (`request.auth.uid == userId`) or a verified admin (`isAdmin()`). It cannot be listed by non-admins.
2. Users cannot self-assign or modify admin privileges; there is no `role` or `isAdmin` field in `UserProfile`. Admin status is derived exclusively from `/admins/{uid}` or the bootstrapped verified admin email.
3. A `Video` at `/videos/{videoId}` can only be created, updated, or deleted by a verified admin (`isAdmin()`). Signed-in users may only list videos where `resource.data.status == 'published'` (or any video if `isAdmin()`).
4. Every `UserDownload` at `/users/{userId}/downloads/{videoId}` requires an existing referenced video document at `/videos/{videoId}` upon creation, and strictly binds `userId == request.auth.uid`.
5. Once a `UserDownload` reaches terminal state `status == 'completed'` and `progress == 100`, non-admin users cannot regress it back to `downloading` or lower `progress`.
6. Every document ID (`userId`, `videoId`) matches `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
7. All `createdAt`, `savedAt`, and `updatedAt` timestamps must match `request.time`; `createdAt`, `savedAt`, `uid`, `ownerId`, and `userId` are immutable on update.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated read of `/users/alice`**: Expected `PERMISSION_DENIED`.
2. **Cross-user PII read (`/users/alice` by `bob`)**: Expected `PERMISSION_DENIED`.
3. **Shadow field injection on `UserProfile` create (`{ ..., isAdmin: true }`)**: Expected `PERMISSION_DENIED` (`hasOnly` rejection).
4. **Email spoofing for admin (`token.email == 'mrexcel153@gmail.com'`, `token.email_verified == false`)**: Expected `PERMISSION_DENIED`.
5. **Non-admin `Video` create in `/videos/fake`**: Expected `PERMISSION_DENIED`.
6. **Non-admin `Video` update/delete in `/videos/kyoto-mist`**: Expected `PERMISSION_DENIED`.
7. **Invalid `Video` duration format (`"4m18s"`)**: Expected `PERMISSION_DENIED` (regex mismatch).
8. **Invalid `Video` ID poisoning (`1.5KB` string or slashes/spaces)**: Expected `PERMISSION_DENIED` (`isValidId` failure).
9. **Orphaned `UserDownload` referencing nonexistent `/videos/does-not-exist`**: Expected `PERMISSION_DENIED` (`exists()` check failure).
10. **Download identity spoofing (`/users/bob/downloads/vid1` with `userId: 'alice'`)**: Expected `PERMISSION_DENIED`.
11. **Client-forged timestamp (`createdAt: Timestamp(2020-01-01)`)**: Expected `PERMISSION_DENIED` (`== request.time` check failure).
12. **Terminal state regression (`completed -> downloading` by subscriber)**: Expected `PERMISSION_DENIED`.

## 3. Master Source of Truth
- **Identity & Role**: `/admins/{uid}` + verified bootstrap admin email (`mrexcel153@gmail.com` with `email_verified == true`).
- **Catalog**: `/videos/{videoId}` (admin-authored).
- **Downloads**: `/users/{userId}/downloads/{videoId}` (owner-authored, linked to `/videos/{videoId}`).
