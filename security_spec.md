# Security Specification — CareerBridge AI

## 1. Data Invariants
1. Every document in `/users/{userId}` contains PII (`email`, `displayName`) and is readable and writable exclusively by the verified owner (`request.auth.uid == userId` and `request.auth.token.email_verified == true`).
2. Every document in `/users/{userId}/analyses/{analysisId}` and `/users/{userId}/resumeReviews/{reviewId}` must have `ownerId == userId == request.auth.uid`, and can only exist if the parent `/users/{userId}` document exists.
3. All document IDs (`userId`, `analysisId`, `reviewId`) must match `^[a-zA-Z0-9_-]+$` and be at most 128 characters.
4. `createdAt` and `uid`/`ownerId` are immutable once created; timestamps (`createdAt`, `updatedAt`) must equal `request.time`.
5. No shadow/arbitrary keys are allowed (`keys().hasAll(...)` + `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update).
6. All arrays (`skills`, `interests`, `recommendations`, `skillGaps`, `roadmap`, `projects`, `completedStepIds`, `strengths`, `missingKeywords`, `improvements`) are strictly bounded in size.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated read on `/users/u1`: denied (`request.auth == null`).
2. Cross-user read on `/users/u2` while signed in as `u1`: denied (`userId != request.auth.uid`).
3. Unverified email write on `/users/u1` (`email_verified: false`): denied.
4. Identity spoofing on create `/users/u1` with `uid: "u2"`: denied.
5. Shadow field injection on `/users/u1` (`isAdmin: true`): denied (`hasOnly` check).
6. Oversized string DoS on `/users/u1` (`careerGoal` > 400 chars): denied.
7. Unbounded array DoS on `/users/u1` (`skills` > 40 items): denied.
8. Client timestamp forgery (`createdAt` != `request.time`): denied.
9. Immutable field mutation on update (`uid` or `createdAt` modified): denied.
10. Orphaned subcollection write `/users/u1/analyses/a1` without parent `/users/u1`: denied (`exists()` check).
11. Cross-user list query on `/users/u2/analyses`: denied (`userId == request.auth.uid` and `resource.data.ownerId == request.auth.uid`).
12. Invalid path ID poisoning (`/users/u1/analyses/bad$id..`): denied (`isValidId()`).
