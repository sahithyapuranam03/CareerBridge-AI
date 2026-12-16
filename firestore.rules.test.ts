/**
 * Firestore Security Rules Verification Specification (Dirty Dozen)
 * Run with @firebase/rules-unit-testing against the Firebase Emulator Suite.
 */

export const dirtyDozenCases = [
  { name: 'Unauthenticated read /users/u1', expect: 'PERMISSION_DENIED' },
  { name: 'Cross-user read /users/u2 as u1', expect: 'PERMISSION_DENIED' },
  { name: 'Unverified email write /users/u1', expect: 'PERMISSION_DENIED' },
  { name: 'Identity spoofing uid=u2 on /users/u1', expect: 'PERMISSION_DENIED' },
  { name: 'Shadow field isAdmin=true on /users/u1', expect: 'PERMISSION_DENIED' },
  { name: 'Oversized careerGoal (>400 chars)', expect: 'PERMISSION_DENIED' },
  { name: 'Unbounded skills array (>40 items)', expect: 'PERMISSION_DENIED' },
  { name: 'Timestamp forgery (createdAt != request.time)', expect: 'PERMISSION_DENIED' },
  { name: 'Immutable uid/createdAt mutation on update', expect: 'PERMISSION_DENIED' },
  { name: 'Orphaned analysis write without parent /users/u1', expect: 'PERMISSION_DENIED' },
  { name: 'Cross-user list query /users/u2/analyses', expect: 'PERMISSION_DENIED' },
  { name: 'Invalid path variable ID poisoning', expect: 'PERMISSION_DENIED' },
];
