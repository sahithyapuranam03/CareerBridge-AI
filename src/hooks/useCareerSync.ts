import { useCallback, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  CareerAnalysisResult,
  ResumeReviewResult,
  StudentProfile,
} from '../types/career';

export const DEFAULT_PROFILE: Omit<StudentProfile, 'uid' | 'displayName' | 'email' | 'photoURL'> = {
  education: 'B.S. Computer Science (Junior)',
  skills: ['Python', 'JavaScript', 'SQL', 'Git'],
  interests: ['Applied AI', 'Backend Engineering', 'Cloud Systems'],
  careerGoal: 'Land a summer software or AI engineering internship and build production portfolio projects.',
  targetRole: 'AI Application Engineer',
};

function sanitizeStringList(items: string[], maxItems: number, maxLen = 160): string[] {
  return items
    .map((s) => s.trim().slice(0, maxLen))
    .filter((s) => s.length > 0)
    .slice(0, maxItems);
}

export function useCareerSync() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<StudentProfile>({
    uid: 'guest',
    displayName: 'Student Guest',
    email: '',
    ...DEFAULT_PROFILE,
  });
  const [profileExistsInDb, setProfileExistsInDb] = useState(false);
  const [analyses, setAnalyses] = useState<CareerAnalysisResult[]>([]);
  const [resumeReviews, setResumeReviews] = useState<ResumeReviewResult[]>([]);
  const [syncLoading, setSyncLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfileExistsInDb(false);
        setAnalyses([]);
        setResumeReviews([]);
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  // Real-time listener for user profile document
  useEffect(() => {
    if (!authReady || !uid || !user) return;
    setSyncLoading(true);
    const userRef = doc(db, 'users', uid);

    const unsubscribe = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setProfileExistsInDb(true);
          setProfile({
            uid,
            displayName: String(data.displayName || user.displayName || 'Student'),
            email: String(data.email || user.email || ''),
            photoURL: data.photoURL ? String(data.photoURL) : user.photoURL || undefined,
            education: String(data.education || DEFAULT_PROFILE.education),
            skills: Array.isArray(data.skills) ? data.skills.map(String) : DEFAULT_PROFILE.skills,
            interests: Array.isArray(data.interests) ? data.interests.map(String) : DEFAULT_PROFILE.interests,
            careerGoal: String(data.careerGoal || DEFAULT_PROFILE.careerGoal),
            targetRole: String(data.targetRole || DEFAULT_PROFILE.targetRole),
          });
        } else {
          setProfileExistsInDb(false);
          setProfile((prev) => ({
            ...prev,
            uid,
            displayName: (user.displayName || 'Student').slice(0, 100),
            email: (user.email || '').slice(0, 160),
            photoURL: user.photoURL || undefined,
          }));
        }
        setSyncLoading(false);
      },
      (error) => {
        setSyncLoading(false);
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      },
    );

    return unsubscribe;
  }, [authReady, uid, user]);

  // Real-time listener for saved career analyses (bounded to 10 most recent)
  useEffect(() => {
    if (!authReady || !uid) return;
    const path = `users/${uid}/analyses`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(10));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: CareerAnalysisResult[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined;
          return {
            id: d.id,
            targetRole: String(data.targetRole || ''),
            summary: String(data.summary || ''),
            recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
            skillGaps: Array.isArray(data.skillGaps) ? data.skillGaps : [],
            roadmap: Array.isArray(data.roadmap) ? data.roadmap : [],
            projects: Array.isArray(data.projects) ? data.projects : [],
            completedStepIds: Array.isArray(data.completedStepIds) ? data.completedStepIds.map(String) : [],
            createdAt: createdTs,
            isSamplePreview: false,
          };
        });
        setAnalyses(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [authReady, uid]);

  // Real-time listener for saved resume reviews (bounded to 10 most recent)
  useEffect(() => {
    if (!authReady || !uid) return;
    const path = `users/${uid}/resumeReviews`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(10));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: ResumeReviewResult[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined;
          return {
            id: d.id,
            targetRole: String(data.targetRole || ''),
            fileName: String(data.fileName || 'Resume'),
            overallSummary: String(data.overallSummary || ''),
            readinessScore: Number(data.readinessScore || 0),
            strengths: Array.isArray(data.strengths) ? data.strengths.map(String) : [],
            missingKeywords: Array.isArray(data.missingKeywords) ? data.missingKeywords.map(String) : [],
            suggestedSkills: [],
            improvements: Array.isArray(data.improvements) ? data.improvements.map(String) : [],
            createdAt: createdTs,
          };
        });
        setResumeReviews(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [authReady, uid]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const ensureProfileSaved = useCallback(
    async (nextProfile: StudentProfile): Promise<void> => {
      if (!user) return;
      const userId = user.uid;
      const userRef = doc(db, 'users', userId);
      const safeSkills = sanitizeStringList(nextProfile.skills, 40, 160);
      const safeInterests = sanitizeStringList(nextProfile.interests, 25, 160);
      const safeName = (nextProfile.displayName || user.displayName || 'Student').trim().slice(0, 100) || 'Student';
      const safeEmail = (nextProfile.email || user.email || '').trim().slice(0, 160);
      const safePhoto = (nextProfile.photoURL || user.photoURL || '').trim().slice(0, 500);

      try {
        if (!profileExistsInDb) {
          const payload: Record<string, unknown> = {
            uid: userId,
            displayName: safeName,
            email: safeEmail,
            education: nextProfile.education.trim().slice(0, 160),
            skills: safeSkills,
            interests: safeInterests,
            careerGoal: nextProfile.careerGoal.trim().slice(0, 400),
            targetRole: nextProfile.targetRole.trim().slice(0, 120),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (safePhoto) {
            payload.photoURL = safePhoto;
          }
          await setDoc(userRef, payload);
          setProfileExistsInDb(true);
        } else {
          const updatePayload: Record<string, unknown> = {
            displayName: safeName,
            education: nextProfile.education.trim().slice(0, 160),
            skills: safeSkills,
            interests: safeInterests,
            careerGoal: nextProfile.careerGoal.trim().slice(0, 400),
            targetRole: nextProfile.targetRole.trim().slice(0, 120),
            updatedAt: serverTimestamp(),
          };
          if (safePhoto) {
            updatePayload.photoURL = safePhoto;
          }
          await updateDoc(userRef, updatePayload);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${userId}`);
      }
    },
    [user, profileExistsInDb],
  );

  const saveAnalysisToCloud = useCallback(
    async (
      analysis: CareerAnalysisResult,
      currentProfile: StudentProfile,
    ): Promise<string | null> => {
      if (!user) return null;
      const userId = user.uid;
      await ensureProfileSaved(currentProfile);

      const analysisId = `analysis_${Date.now()}`;
      const docRef = doc(db, 'users', userId, 'analyses', analysisId);

      try {
        await setDoc(docRef, {
          ownerId: userId,
          targetRole: analysis.targetRole.trim().slice(0, 120),
          summary: analysis.summary.trim().slice(0, 2000),
          recommendations: analysis.recommendations.slice(0, 6),
          skillGaps: analysis.skillGaps.slice(0, 15),
          roadmap: analysis.roadmap.slice(0, 20),
          projects: analysis.projects.slice(0, 6),
          completedStepIds: sanitizeStringList(analysis.completedStepIds || [], 30, 160),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return analysisId;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${userId}/analyses/${analysisId}`);
      }
    },
    [user, ensureProfileSaved],
  );

  const toggleRoadmapStepInCloud = useCallback(
    async (analysisId: string, nextCompletedIds: string[]): Promise<void> => {
      if (!user || !analysisId) return;
      const docRef = doc(db, 'users', user.uid, 'analyses', analysisId);
      try {
        await updateDoc(docRef, {
          completedStepIds: sanitizeStringList(nextCompletedIds, 30, 160),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/analyses/${analysisId}`);
      }
    },
    [user],
  );

  const deleteAnalysisFromCloud = useCallback(
    async (analysisId: string): Promise<void> => {
      if (!user || !analysisId) return;
      const docRef = doc(db, 'users', user.uid, 'analyses', analysisId);
      try {
        await deleteDoc(docRef);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/analyses/${analysisId}`);
      }
    },
    [user],
  );

  const saveResumeReviewToCloud = useCallback(
    async (
      review: ResumeReviewResult,
      currentProfile: StudentProfile,
    ): Promise<string | null> => {
      if (!user) return null;
      const userId = user.uid;
      await ensureProfileSaved(currentProfile);

      const reviewId = `resume_${Date.now()}`;
      const docRef = doc(db, 'users', userId, 'resumeReviews', reviewId);
      try {
        await setDoc(docRef, {
          ownerId: userId,
          targetRole: review.targetRole.trim().slice(0, 120) || 'Software Engineer',
          fileName: review.fileName.trim().slice(0, 160) || 'Resume',
          overallSummary: review.overallSummary.trim().slice(0, 2000),
          readinessScore: Math.max(0, Math.min(100, Math.round(review.readinessScore))),
          strengths: sanitizeStringList(review.strengths, 10, 160),
          missingKeywords: sanitizeStringList(review.missingKeywords, 20, 160),
          improvements: sanitizeStringList(review.improvements, 12, 500),
          createdAt: serverTimestamp(),
        });
        return reviewId;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${userId}/resumeReviews/${reviewId}`);
      }
    },
    [user, ensureProfileSaved],
  );

  return {
    user,
    authReady,
    authError,
    profile,
    setProfile,
    analyses,
    resumeReviews,
    syncLoading,
    signInWithGoogle,
    signOutUser,
    ensureProfileSaved,
    saveAnalysisToCloud,
    toggleRoadmapStepInCloud,
    deleteAnalysisFromCloud,
    saveResumeReviewToCloud,
  };
}
