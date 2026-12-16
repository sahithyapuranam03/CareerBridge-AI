import React, { useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Compass,
  Layers,
  Map,
  FileSearch,
  FolderGit2,
  TrendingUp,
  LayoutGrid,
  Plus,
  X,
  Loader2,
  CheckCircle2,
  Circle,
  Upload,
  Cloud,
  Trash2,
  ArrowLeft,
  AlertCircle,
  LogIn,
} from 'lucide-react';
import {
  CareerAnalysisResult,
  ResumeReviewResult,
  StudentProfile,
  WorkspaceTab,
} from '../types/career';
import { SAMPLE_PERSONAS } from '../data/sampleData';

interface CareerWorkspaceProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onBackHome: () => void;
  user: User | null;
  onLogin: () => void;
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
  analyses: CareerAnalysisResult[];
  resumeReviews: ResumeReviewResult[];
  onSaveProfile: (profile: StudentProfile) => Promise<void>;
  onSaveAnalysis: (analysis: CareerAnalysisResult, profile: StudentProfile) => Promise<string | null>;
  onToggleRoadmapStep: (analysisId: string, nextCompletedIds: string[]) => Promise<void>;
  onDeleteAnalysis: (analysisId: string) => Promise<void>;
  onSaveResumeReview: (review: ResumeReviewResult, profile: StudentProfile) => Promise<string | null>;
}

const PRESET_SKILLS = [
  'Python',
  'TypeScript',
  'React',
  'SQL',
  'Node.js',
  'Docker',
  'Java',
  'C++',
  'Machine Learning',
  'Git',
];

const NAV_ITEMS: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Profile & Overview', icon: LayoutGrid },
  { id: 'recommendations', label: 'Career Matches', icon: Compass },
  { id: 'skill-gaps', label: 'Skill Gap Analysis', icon: Layers },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
  { id: 'resume', label: 'AI Resume Analysis', icon: FileSearch },
  { id: 'projects', label: 'Project Ideas', icon: FolderGit2 },
  { id: 'progress', label: 'Progress & History', icon: TrendingUp },
];

export const CareerWorkspace: React.FC<CareerWorkspaceProps> = ({
  activeTab,
  onSelectTab,
  onBackHome,
  user,
  onLogin,
  profile,
  setProfile,
  analyses,
  resumeReviews,
  onSaveProfile,
  onSaveAnalysis,
  onToggleRoadmapStep,
  onDeleteAnalysis,
  onSaveResumeReview,
}) => {
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [gapFilter, setGapFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');

  const [analyzingCareer, setAnalyzingCareer] = useState(false);
  const [careerError, setCareerError] = useState<string | null>(null);
  const [guestAnalysis, setGuestAnalysis] = useState<CareerAnalysisResult | null>(null);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  // Resume state
  const [resumeTargetRole, setResumeTargetRole] = useState(profile.targetRole || 'Software Engineer');
  const [resumeText, setResumeText] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumePdfBase64, setResumePdfBase64] = useState('');
  const [analyzingResume, setAnalyzingResume] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [guestResumeReview, setGuestResumeReview] = useState<ResumeReviewResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Active analysis resolution: user's selected/latest cloud analysis -> guest live analysis -> clearly marked sample preview
  const activeAnalysis: CareerAnalysisResult = useMemo(() => {
    if (analyses.length > 0) {
      if (selectedAnalysisId) {
        const match = analyses.find((a) => a.id === selectedAnalysisId);
        if (match) return match;
      }
      return analyses[0];
    }
    if (guestAnalysis) return guestAnalysis;
    return SAMPLE_PERSONAS[0].analysis;
  }, [analyses, selectedAnalysisId, guestAnalysis]);

  const activeResumeReview: ResumeReviewResult | null = useMemo(() => {
    if (guestResumeReview) return guestResumeReview;
    if (resumeReviews.length > 0) return resumeReviews[0];
    return null;
  }, [guestResumeReview, resumeReviews]);

  const addSkill = (raw: string) => {
    const clean = raw.trim().slice(0, 60);
    if (!clean) return;
    if (profile.skills.some((s) => s.toLowerCase() === clean.toLowerCase())) return;
    if (profile.skills.length >= 40) return;
    setProfile((prev) => ({ ...prev, skills: [...prev.skills, clean] }));
    setSkillInput('');
  };

  const removeSkill = (skill: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const addInterest = (raw: string) => {
    const clean = raw.trim().slice(0, 60);
    if (!clean) return;
    if (profile.interests.some((s) => s.toLowerCase() === clean.toLowerCase())) return;
    if (profile.interests.length >= 25) return;
    setProfile((prev) => ({ ...prev, interests: [...prev.interests, clean] }));
    setInterestInput('');
  };

  const removeInterest = (interest: string) => {
    setProfile((prev) => ({
      ...prev,
      interests: prev.interests.filter((s) => s !== interest),
    }));
  };

  const handleSaveProfileOnly = async () => {
    if (!user) {
      onLogin();
      return;
    }
    await onSaveProfile(profile);
    setProfileSavedToast(true);
    setTimeout(() => setProfileSavedToast(false), 2500);
  };

  const runGeminiCareerAnalysis = async (overrideTargetRole?: string) => {
    setCareerError(null);
    setAnalyzingCareer(true);
    const effectiveProfile: StudentProfile = overrideTargetRole
      ? { ...profile, targetRole: overrideTargetRole }
      : profile;

    if (overrideTargetRole) {
      setProfile(effectiveProfile);
    }

    try {
      const response = await fetch('/api/analyze-career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          education: effectiveProfile.education,
          skills: effectiveProfile.skills,
          interests: effectiveProfile.interests,
          careerGoal: effectiveProfile.careerGoal,
          targetRole: effectiveProfile.targetRole,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Career analysis failed.');
      }

      const result: CareerAnalysisResult = {
        targetRole: data.targetRole || effectiveProfile.targetRole,
        summary: data.summary || '',
        recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
        skillGaps: Array.isArray(data.skillGaps) ? data.skillGaps : [],
        roadmap: Array.isArray(data.roadmap) ? data.roadmap : [],
        projects: Array.isArray(data.projects) ? data.projects : [],
        completedStepIds: [],
        isSamplePreview: false,
        createdAt: new Date().toISOString(),
      };

      setGuestAnalysis(result);

      if (user) {
        const savedId = await onSaveAnalysis(result, effectiveProfile);
        if (savedId) setSelectedAnalysisId(savedId);
      }

      if (activeTab === 'overview') {
        onSelectTab('recommendations');
      }
    } catch (err: unknown) {
      setCareerError(err instanceof Error ? err.message : 'Unable to complete career analysis.');
    } finally {
      setAnalyzingCareer(false);
    }
  };

  const handleToggleStep = async (stepId: string) => {
    if (activeAnalysis.isSamplePreview) {
      // Allow interactive preview toggling locally on a cloned non-sample-claiming copy
      const current = activeAnalysis.completedStepIds || [];
      const next = current.includes(stepId)
        ? current.filter((id) => id !== stepId)
        : [...current, stepId];
      setGuestAnalysis({ ...activeAnalysis, completedStepIds: next });
      return;
    }

    const current = activeAnalysis.completedStepIds || [];
    const next = current.includes(stepId)
      ? current.filter((id) => id !== stepId)
      : [...current, stepId];

    if (activeAnalysis.id && user) {
      await onToggleRoadmapStep(activeAnalysis.id, next);
    } else if (guestAnalysis) {
      setGuestAnalysis({ ...guestAnalysis, completedStepIds: next });
    }
  };

  const handleResumeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeError(null);

    if (file.size > 5 * 1024 * 1024) {
      setResumeError('Please upload a resume file smaller than 5 MB.');
      return;
    }

    setResumeFileName(file.name);

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        setResumePdfBase64(base64);
        setResumeText('');
      };
      reader.readAsDataURL(file);
    } else {
      const text = await file.text();
      setResumeText(text.slice(0, 20000));
      setResumePdfBase64('');
    }
  };

  const runGeminiResumeAnalysis = async () => {
    setResumeError(null);
    if (!resumeText.trim() && !resumePdfBase64) {
      setResumeError('Paste your resume text or upload a PDF/TXT resume first.');
      return;
    }

    setAnalyzingResume(true);
    try {
      const target = resumeTargetRole.trim() || profile.targetRole || 'Software Engineer';
      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole: target,
          fileName: resumeFileName || 'Pasted Resume',
          resumeText,
          pdfBase64: resumePdfBase64,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Resume analysis failed.');
      }

      const review: ResumeReviewResult = {
        targetRole: target,
        fileName: resumeFileName || 'Pasted Resume',
        readinessScore: Number(data.readinessScore || 0),
        overallSummary: String(data.overallSummary || ''),
        strengths: Array.isArray(data.strengths) ? data.strengths : [],
        missingKeywords: Array.isArray(data.missingKeywords) ? data.missingKeywords : [],
        suggestedSkills: Array.isArray(data.suggestedSkills) ? data.suggestedSkills : [],
        improvements: Array.isArray(data.improvements) ? data.improvements : [],
        createdAt: new Date().toISOString(),
      };

      setGuestResumeReview(review);

      if (user) {
        await onSaveResumeReview(review, profile);
      }
    } catch (err: unknown) {
      setResumeError(err instanceof Error ? err.message : 'Unable to analyze resume.');
    } finally {
      setAnalyzingResume(false);
    }
  };

  const completedCount = activeAnalysis.completedStepIds?.length ?? 0;
  const totalRoadmapSteps = activeAnalysis.roadmap.length || 1;
  const roadmapProgressPct = Math.round((completedCount / totalRoadmapSteps) * 100);
  const totalGapHours = activeAnalysis.skillGaps.reduce((acc, g) => acc + (g.estimatedHours || 0), 0);

  const filteredGaps =
    gapFilter === 'All'
      ? activeAnalysis.skillGaps
      : activeAnalysis.skillGaps.filter((g) => g.priority === gapFilter);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-blue-50/50 via-indigo-50/30 to-purple-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Workspace Header Strip */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-indigo-100 mb-8">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Homepage
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              CareerBridge AI Workspace
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                <Cloud className="w-4 h-4 text-emerald-600" />
                <span>Synced to Firestore · {user.displayName || user.email}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:border-indigo-300 hover:text-indigo-700 transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in with Google to Save Progress
              </button>
            )}

            <button
              type="button"
              disabled={analyzingCareer}
              onClick={() => runGeminiCareerAnalysis()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold shadow-xs hover:opacity-95 disabled:opacity-60 transition-opacity whitespace-nowrap cursor-pointer"
            >
              {analyzingCareer && <Loader2 className="w-4 h-4 animate-spin" />}
              {analyzingCareer ? 'Analyzing with Gemini...' : 'Run Gemini Career Analysis'}
            </button>
          </div>
        </div>

        {/* Sample vs Live Banner */}
        {activeAnalysis.isSamplePreview && (
          <div className="mb-6 rounded-xl bg-indigo-50/80 border border-indigo-200/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-indigo-950">
              <span className="font-semibold">Showing sample preview data:</span> Update your student profile below and click <span className="font-semibold">Run Gemini Career Analysis</span> to generate your own personalized AI results.
            </p>
            <button
              type="button"
              onClick={() => onSelectTab('overview')}
              className="text-xs font-semibold text-indigo-700 hover:text-purple-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Edit Profile
            </button>
          </div>
        )}

        {careerError && (
          <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{careerError}</span>
          </div>
        )}

        {/* Workspace Shell: Sidebar + Main Viewport */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <nav
              aria-label="Workspace modules"
              className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xs'
                        : 'bg-white border border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* TAB 1: PROFILE & OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Quick KPI Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-5 shadow-sm">
                    <p className="text-xs font-medium text-blue-100">
                      {activeAnalysis.isSamplePreview ? 'Sample Top Match' : 'Top AI Career Match'}
                    </p>
                    <p className="font-display text-lg font-bold mt-1 truncate">
                      {activeAnalysis.recommendations[0]?.roleTitle || profile.targetRole}
                    </p>
                    <p className="font-mono text-xs text-cyan-200 mt-1 tabular-nums">
                      {activeAnalysis.recommendations[0]?.matchScore ?? 0}% compatibility
                    </p>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white p-5 shadow-sm">
                    <p className="text-xs font-medium text-purple-100">Skills Listed</p>
                    <p className="font-display text-2xl font-bold mt-1 tabular-nums">
                      {profile.skills.length}
                    </p>
                    <p className="text-xs text-purple-100 mt-1 tabular-nums">
                      {activeAnalysis.skillGaps.length} gaps identified
                    </p>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-5 shadow-sm">
                    <p className="text-xs font-medium text-emerald-50">Roadmap Progress</p>
                    <p className="font-display text-2xl font-bold mt-1 tabular-nums">
                      {roadmapProgressPct}%
                    </p>
                    <p className="text-xs text-emerald-50 mt-1 tabular-nums">
                      {completedCount} of {activeAnalysis.roadmap.length} milestones complete
                    </p>
                  </div>
                </div>

                {/* Student Profile Form */}
                <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        Student Profile & Career Goals
                      </h2>
                      <p className="text-sm text-slate-600 mt-0.5">
                        Customize your background before running Gemini career analysis.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {profileSavedToast && (
                        <span className="text-xs font-medium text-emerald-700">Saved to Firestore</span>
                      )}
                      <button
                        type="button"
                        onClick={handleSaveProfileOnly}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors cursor-pointer"
                      >
                        {user ? 'Save Profile' : 'Sign In to Save'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Education & Major
                      </label>
                      <input
                        type="text"
                        maxLength={160}
                        value={profile.education}
                        onChange={(e) => setProfile((p) => ({ ...p, education: e.target.value }))}
                        placeholder="e.g., B.Tech Computer Science, 3rd Year"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Target Career Role
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={profile.targetRole}
                        onChange={(e) => setProfile((p) => ({ ...p, targetRole: e.target.value }))}
                        placeholder="e.g., AI Application Engineer, Backend Developer"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Technical Skills */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Current Technical Skills ({profile.skills.length}/40)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkill(skillInput);
                          }
                        }}
                        placeholder="Add a skill (e.g., Python, React, PostgreSQL) and press Enter"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => addSkill(skillInput)}
                        className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {profile.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200/70 text-xs font-medium"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeSkill(skill)}
                            aria-label={`Remove ${skill}`}
                            className="text-indigo-500 hover:text-indigo-900 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>Quick add:</span>
                      {PRESET_SKILLS.filter((s) => !profile.skills.includes(s)).slice(0, 6).map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => addSkill(preset)}
                          className="px-2 py-0.5 rounded-md border border-slate-200 hover:border-indigo-300 hover:text-indigo-700 transition-colors cursor-pointer"
                        >
                          + {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interests */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Domain Interests ({profile.interests.length}/25)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={interestInput}
                        onChange={(e) => setInterestInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addInterest(interestInput);
                          }
                        }}
                        placeholder="Add an interest (e.g., Healthcare AI, FinTech, Cloud Infrastructure)"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => addInterest(interestInput)}
                        className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {profile.interests.map((interest) => (
                        <span
                          key={interest}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200/80 text-xs font-medium"
                        >
                          {interest}
                          <button
                            type="button"
                            onClick={() => removeInterest(interest)}
                            aria-label={`Remove ${interest}`}
                            className="text-purple-400 hover:text-purple-800 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Career Goal */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Career Goal & Timeline
                    </label>
                    <textarea
                      rows={3}
                      maxLength={400}
                      value={profile.careerGoal}
                      onChange={(e) => setProfile((p) => ({ ...p, careerGoal: e.target.value }))}
                      placeholder="Describe your target graduation timeline, internship goals, or companies you want to prepare for..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-slate-500">
                      Gemini evaluates your profile to output role matches, missing skills, roadmap steps, and project briefs.
                    </p>
                    <button
                      type="button"
                      disabled={analyzingCareer}
                      onClick={() => runGeminiCareerAnalysis()}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold shadow-xs hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
                    >
                      {analyzingCareer && <Loader2 className="w-4 h-4 animate-spin" />}
                      {analyzingCareer ? 'Generating AI Plan...' : 'Analyze Career with Gemini'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CAREER RECOMMENDATIONS */}
            {activeTab === 'recommendations' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      {activeAnalysis.isSamplePreview ? 'Sample Career Recommendations' : 'Personalized Career Recommendations'}
                    </h2>
                    <span className="text-xs font-medium text-indigo-700">
                      {activeAnalysis.isSamplePreview ? 'Sample Preview Data' : 'Generated by Google Gemini'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{activeAnalysis.summary}</p>
                </div>

                {analyzingCareer ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="rounded-2xl bg-white border border-slate-200 p-6 animate-pulse space-y-3">
                        <div className="h-5 w-2/3 bg-slate-200 rounded" />
                        <div className="h-3 w-full bg-slate-100 rounded" />
                        <div className="h-3 w-4/5 bg-slate-100 rounded" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {activeAnalysis.recommendations.map((rec) => (
                      <div
                        key={rec.roleTitle}
                        className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between space-y-5"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-display text-lg font-bold text-slate-900">
                                {rec.roleTitle}
                              </h3>
                              <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                                {rec.salaryRange} · {rec.growthOutlook}
                              </p>
                            </div>
                            <span className="font-mono text-sm font-bold text-indigo-700 tabular-nums shrink-0">
                              {rec.matchScore}%
                            </span>
                          </div>

                          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
                              style={{ width: `${rec.matchScore}%` }}
                            />
                          </div>

                          <p className="text-sm text-slate-600 leading-relaxed">{rec.fitReason}</p>

                          <div className="pt-2 space-y-2 text-xs">
                            <p className="text-slate-700">
                              <span className="font-semibold text-emerald-700">Matched:</span>{' '}
                              {rec.matchedSkills.join(' · ') || 'Foundational coursework'}
                            </p>
                            <p className="text-slate-700">
                              <span className="font-semibold text-amber-700">Skills to build:</span>{' '}
                              {rec.missingSkills.join(' · ')}
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => runGeminiCareerAnalysis(rec.roleTitle)}
                            className="text-xs font-semibold text-indigo-600 hover:text-purple-600 cursor-pointer"
                          >
                            Focus Analysis on This Role
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectTab('skill-gaps')}
                            className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                          >
                            View Skill Gaps →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: SKILL GAP ANALYSIS */}
            {activeTab === 'skill-gaps' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Skill Gap Analysis · {activeAnalysis.targetRole}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1 tabular-nums">
                      Estimated {totalGapHours} total learning hours across {activeAnalysis.skillGaps.length} competencies.
                    </p>
                  </div>

                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 self-start">
                    {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setGapFilter(level)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          gapFilter === level
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredGaps.map((gap) => (
                    <div
                      key={gap.skill}
                      className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-bold text-slate-900">
                            {gap.skill}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {gap.category} · Priority: <span className="font-semibold text-slate-800">{gap.priority}</span> ·{' '}
                            <span className="font-mono tabular-nums">{gap.estimatedHours} hrs est.</span>
                          </p>
                        </div>
                        <div className="font-mono text-xs text-slate-600 tabular-nums">
                          Current {gap.currentLevel}% / Target {gap.targetLevel}%
                        </div>
                      </div>

                      <div className="relative h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 rounded-full bg-indigo-200"
                          style={{ width: `${gap.targetLevel}%` }}
                        />
                        <div
                          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
                          style={{ width: `${gap.currentLevel}%` }}
                        />
                      </div>

                      <p className="text-sm text-slate-600">{gap.whyItMatters}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: PERSONALISED LEARNING ROADMAP */}
            {activeTab === 'roadmap' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Personalised Learning Roadmap
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Check off milestones as you complete them to update your readiness progress.
                    </p>
                  </div>
                  <div className="text-right font-mono text-sm font-bold text-indigo-700 tabular-nums">
                    {completedCount}/{activeAnalysis.roadmap.length} Complete ({roadmapProgressPct}%)
                  </div>
                </div>

                <div className="space-y-4">
                  {activeAnalysis.roadmap.map((step, index) => {
                    const isDone = (activeAnalysis.completedStepIds || []).includes(step.id);
                    return (
                      <div
                        key={step.id}
                        className={`rounded-2xl border p-6 transition-colors ${
                          isDone
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <button
                            type="button"
                            onClick={() => handleToggleStep(step.id)}
                            aria-label={isDone ? `Mark ${step.title} incomplete` : `Mark ${step.title} complete`}
                            className="mt-0.5 text-indigo-600 hover:text-purple-600 shrink-0 cursor-pointer"
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                            ) : (
                              <Circle className="w-6 h-6 text-slate-300 hover:text-indigo-500" />
                            )}
                          </button>

                          <div className="flex-1 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-indigo-700">
                                0{index + 1}. {step.phase} · {step.duration}
                              </span>
                              <span className="text-xs text-slate-500">
                                {step.resourceType}: {step.resourceTitle}
                              </span>
                            </div>
                            <h3
                              className={`font-display text-lg font-bold ${
                                isDone ? 'text-slate-600 line-through' : 'text-slate-900'
                              }`}
                            >
                              {step.title}
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {step.description}
                            </p>
                            <p className="text-xs text-slate-500">
                              <span className="font-semibold text-slate-700">Skills covered:</span>{' '}
                              {step.skillsCovered.join(' · ')}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 5: AI RESUME ANALYSIS */}
            {activeTab === 'resume' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      AI Resume Analysis
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Upload a PDF/text resume or paste your resume content below for Gemini ATS keyword alignment and impact feedback.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Target Role for Resume Review
                      </label>
                      <input
                        type="text"
                        value={resumeTargetRole}
                        onChange={(e) => setResumeTargetRole(e.target.value)}
                        placeholder="e.g., Software Engineer Intern"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="flex flex-col justify-end">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.txt,.md"
                        onChange={handleResumeFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        {resumeFileName ? `Uploaded: ${resumeFileName}` : 'Upload Resume (PDF, TXT, MD)'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Resume Text (or upload a PDF above)
                    </label>
                    <textarea
                      rows={6}
                      value={resumeText}
                      onChange={(e) => {
                        setResumeText(e.target.value);
                        if (e.target.value.trim()) setResumePdfBase64('');
                      }}
                      placeholder="Paste your resume education, projects, experience, and skills here..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {resumeError && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
                      {resumeError}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={analyzingResume}
                      onClick={runGeminiResumeAnalysis}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold shadow-xs hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
                    >
                      {analyzingResume && <Loader2 className="w-4 h-4 animate-spin" />}
                      {analyzingResume ? 'Reviewing Resume...' : 'Analyze Resume with Gemini'}
                    </button>
                  </div>
                </div>

                {activeResumeReview && (
                  <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <p className="text-xs text-slate-500">
                          {activeResumeReview.fileName} · Target: {activeResumeReview.targetRole}
                        </p>
                        <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                          Gemini Resume Evaluation
                        </h3>
                      </div>
                      <div className="font-mono text-2xl font-bold text-indigo-700 tabular-nums">
                        {activeResumeReview.readinessScore}/100
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed">
                      {activeResumeReview.overallSummary}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-display text-sm font-bold text-slate-900 mb-2">
                          Observed Strengths
                        </h4>
                        <ul className="space-y-2 text-sm text-slate-600">
                          {activeResumeReview.strengths.map((s, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-display text-sm font-bold text-slate-900 mb-2">
                          Missing Keywords (Click to add to profile)
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {activeResumeReview.missingKeywords.map((kw) => (
                            <button
                              key={kw}
                              type="button"
                              onClick={() => addSkill(kw)}
                              className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium hover:bg-amber-100 transition-colors cursor-pointer"
                            >
                              + {kw}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <h4 className="font-display text-sm font-bold text-slate-900 mb-3">
                        Recommended Improvements
                      </h4>
                      <ul className="space-y-2.5 text-sm text-slate-600">
                        {activeResumeReview.improvements.map((imp, i) => (
                          <li key={i} className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3">
                            {imp}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: PROJECT RECOMMENDATIONS */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 p-6">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Recommended Capstone Projects
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Practical portfolio builds selected to bridge your missing technical skills for {activeAnalysis.targetRole}.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {activeAnalysis.projects.map((proj) => (
                    <div
                      key={proj.title}
                      className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          {proj.title}
                        </h3>
                        <span className="text-xs font-mono text-indigo-700 tabular-nums">
                          {proj.difficulty} · {proj.estimatedDuration}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{proj.description}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
                        <div>
                          <span className="font-semibold text-slate-800">Tech Stack:</span>{' '}
                          {proj.techStack.join(' · ')}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-800">Skills Bridged:</span>{' '}
                          {proj.skillsBridged.join(' · ')}
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 bg-slate-50 rounded-xl px-4 py-2.5 border border-slate-200/70">
                        <span className="font-semibold">Portfolio Deliverable:</span> {proj.deliverable}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 7: PROGRESS TRACKING & SAVED HISTORY */}
            {activeTab === 'progress' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        Progress Tracking & Saved Analyses
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">
                        {user
                          ? 'Your career analyses, roadmap completion, and resume reviews sync automatically to Cloud Firestore.'
                          : 'Sign in with Google to persist your analyses and roadmap progress across devices.'}
                      </p>
                    </div>
                    <div className="font-mono text-2xl font-bold text-indigo-700 tabular-nums">
                      {roadmapProgressPct}%
                    </div>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
                      style={{ width: `${roadmapProgressPct}%` }}
                    />
                  </div>
                </div>

                {!user ? (
                  <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-4">
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      Connect your Google account to store unlimited Gemini career analyses, resume reviews, and roadmap milestones in Firestore.
                    </p>
                    <button
                      type="button"
                      onClick={onLogin}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      Login with Google
                    </button>
                  </div>
                ) : analyses.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-4">
                    <p className="text-sm text-slate-600">
                      No saved Gemini career analyses yet. Run your first analysis to save it to your Firestore timeline.
                    </p>
                    <button
                      type="button"
                      onClick={() => runGeminiCareerAnalysis()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold cursor-pointer"
                    >
                      Run First Career Analysis
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {analyses.map((item) => {
                      const done = item.completedStepIds?.length || 0;
                      const total = item.roadmap?.length || 0;
                      const isSelected = activeAnalysis.id === item.id;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-2xl bg-white border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            isSelected ? 'border-indigo-400 ring-1 ring-indigo-200' : 'border-slate-200'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span className="font-semibold text-indigo-700">{item.targetRole}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {done}/{total} steps complete
                              </span>
                            </div>
                            <p className="text-sm text-slate-700 line-clamp-2">{item.summary}</p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (item.id) setSelectedAnalysisId(item.id);
                                onSelectTab('roadmap');
                              }}
                              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 cursor-pointer"
                            >
                              {isSelected ? 'Active Plan' : 'Open Plan'}
                            </button>
                            {item.id && (
                              <button
                                type="button"
                                onClick={() => onDeleteAnalysis(item.id!)}
                                aria-label="Delete saved analysis"
                                className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
