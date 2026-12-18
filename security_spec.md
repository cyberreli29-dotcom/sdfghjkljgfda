# Security Specification — 3BT1 Lernplattform

## 1. Data Invariants
1. **Verified Authentication Gate**: No user may read or write application data unless signed in with a verified email (`request.auth != null && request.auth.token.email_verified == true`).
2. **PII Isolation**: User email addresses and private preferences (`dashboardTourSeen` boolean flag) are stored exclusively in `/userPrivate/{userId}`, readable only by the owner (`request.auth.uid == userId`) or an Admin. `/publicProfiles/{userId}` contains zero PII.
3. **Self-Assigned Privilege Prevention**: Users cannot assign themselves glowing titles (`titleText != ""`, `titleGlow != ""`) on profile creation or update them later—only an Admin can assign titles or modify `/admins/{userId}`.
4. **Immutable Ownership & Timestamps**: `uid`, `authorUid`, `senderUid`, and `createdAt` cannot change after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Terminal State Locking on Donations**: Once a donation reaches `status == 'done'`, non-admins cannot update it.
6. **Bounded Resource Sizes**: Every string has strict `.size()` bounds, `donations.images` is bounded to 1..4 items each <= 250,000 chars, and document IDs match `^[a-zA-Z0-9_\-]+$`.
7. **Moderation & Sanction Enforcement**: Only Admins can modify `moderationStatus`, `timeoutUntilMs`, and `moderationReason` on `/userPrivate/{userId}` (never on themselves). Sanctioned (banned or actively timed-out) users are blocked server-side from modifying profiles or creating/deleting donations.
8. **Immutable Admin Activity Logs**: `/activityLogs/{logId}` is readable/listable only by Admins, immutable (`allow update: if false`), and non-admins cannot spoof `admin_*` event types or another user's `actorUid`.
9. **Verified & Anti-Spoofed Class Chat**: `/chatMessages/{messageId}` is readable/listable only by verified users (`roomId == 'class'`), creatable only by verified, unsanctioned users with `uid == request.auth.uid`, immutable (`allow update: if false`), enforces `authorIsAdmin == isAdmin()` and matching `authorTitle`/`authorTitleGlow` from `publicProfiles/{uid}`, reserves the custom Admin portrait (`admin_cyber_custom`) strictly for Admins, and limits deletion to Admins or the message author.
10. **Non-PII Public Profile Card Access**: Verified users may perform single-document `get` on `/publicProfiles/{userId}` (only non-PII fields: username, character avatar, title, `gameBestScore`, and bounded `completedItems`), while collection `list` on `/publicProfiles`, `/userPrivate`, and `/activityLogs` remains strictly Admin-only.
11. **Per-Category Game Leaderboard Integrity**: `/gameLeaderboard/{entryId}` is readable/listable only by verified users for valid categories (`all`, `anatomie-knochen-1`, `anatomie-bindegewebe-2`, `anatomie-gefaesssystem-3`, `physik-schwingungen-1`), requires deterministic single-entry IDs (`entryId == uid + '__' + categoryId`), binds `uid == request.auth.uid`, verifies `username`/`titleText`/`titleGlow` against `/publicProfiles/{uid}`, forbids non-admins from spoofing `isAdmin` or `admin_cyber_custom`, enforces monotonic score updates (`bestScore >= existing().bestScore`) for owners, and preserves immutable `uid`, `categoryId`, and `createdAt`.
12. **Owner-Scoped & Admin-Auditable Student Notes (`studentNotes` + `pages` subcollection)**: `/studentNotes/{noteId}` and its `/pages/{pageId}` subcollection are readable/listable strictly by the verified note owner (`ownerUid == request.auth.uid`) or Admins. Only the unsanctioned owner may create or mutate notes and pages, enforcing `ownerUid == request.auth.uid`, immutable `ownerUid`/`subject`/`createdAt`, strict `keys().hasOnly(...)` schema validation, bounded array sizes (450 strokes, 60 text boxes, 6 image layers), and bounded background/image lengths.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Create** (`email_verified: false` creating `/publicProfiles/{uid}`): Must return `PERMISSION_DENIED`.
2. **Self-Title Escalation on Create** (student creates `/publicProfiles/{uid}` with `titleText: "Admin"` or `titleGlow: "glow-gold"`): Must return `PERMISSION_DENIED`.
3. **Self-Title Escalation on Update** (student updates `titleText` on own `/publicProfiles/{uid}`): Must return `PERMISSION_DENIED`.
4. **Shadow Field Injection** (payload includes extra field `isAdmin: true` on `/publicProfiles/{uid}`): Must return `PERMISSION_DENIED`.
5. **Identity Spoofing** (user A creates `/donations/{id}` or `/chatMessages/{id}` with `senderUid` / `uid: "userB"`): Must return `PERMISSION_DENIED`.
6. **Admin Spoofing** (unverified email matching bootstrapped admin email attempts admin write, or student sets `authorIsAdmin: true` / `avatarPortraitId: "admin_cyber_custom"`): Must return `PERMISSION_DENIED`.
7. **Self-Admin Grant** (non-admin writes `/admins/{uid}`): Must return `PERMISSION_DENIED`.
8. **PII & Activity Log Scraping** (student attempts `get` or `list` on `/userPrivate/{otherUid}`, `list` on `/publicProfiles`, or `get`/`list` on `/activityLogs/{id}`): Must return `PERMISSION_DENIED`.
9. **ID Poisoning** (document ID > 128 chars or containing invalid characters like `foo$bar`): Must return `PERMISSION_DENIED`.
10. **Unbounded Array Exhaustion** (donation with `images: []` or `images` of length 5, or `completedItems` > 20): Must return `PERMISSION_DENIED`.
11. **Client Timestamp Forgery** (`createdAt` set to past timestamp instead of `request.time`): Must return `PERMISSION_DENIED`.
12. **Self-Unban / Moderation Bypass** (timed-out or banned user updates own `moderationStatus: 'active'`, posts a donation, or sends a chat message): Must return `PERMISSION_DENIED`.
13. **Leaderboard Multi-Entry / ID Spoofing** (user creates `/gameLeaderboard/random_id` not matching `{uid}__{categoryId}` or writes an entry for another user's `uid`): Must return `PERMISSION_DENIED`.
14. **Leaderboard Score Tampering / Decrement** (non-admin updates `/gameLeaderboard/{uid}__{cat}` with `bestScore < existing().bestScore`, `bestScore > 1000000`, or mutated `categoryId`): Must return `PERMISSION_DENIED`.
