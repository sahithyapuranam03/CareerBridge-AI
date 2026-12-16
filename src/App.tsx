import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { CareerWorkspace } from './components/CareerWorkspace';
import { Footer } from './components/Footer';
import { SupportDialogType, SupportModal } from './components/SupportModal';
import { useCareerSync } from './hooks/useCareerSync';
import { WorkspaceTab } from './types/career';

function CareerBridgeApp() {
  const [activeView, setActiveView] = useState<'home' | 'workspace'>('home');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('overview');
  const [supportDialog, setSupportDialog] = useState<SupportDialogType>(null);

  const {
    user,
    authError,
    profile,
    setProfile,
    analyses,
    resumeReviews,
    signInWithGoogle,
    signOutUser,
    ensureProfileSaved,
    saveAnalysisToCloud,
    toggleRoadmapStepInCloud,
    deleteAnalysisFromCloud,
    saveResumeReviewToCloud,
  } = useCareerSync();

  const handleNavigateHomeSection = (sectionId?: string) => {
    setActiveView('home');
    if (!sectionId || sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  const handleGetStarted = (targetRole?: string) => {
    if (targetRole) {
      setProfile((prev) => ({ ...prev, targetRole }));
    }
    setWorkspaceTab('overview');
    setActiveView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWorkspaceTab = (tab: WorkspaceTab) => {
    setWorkspaceTab(tab);
    setActiveView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        activeView={activeView}
        onNavigateHomeSection={handleNavigateHomeSection}
        onOpenWorkspace={() => handleOpenWorkspaceTab('overview')}
        user={user}
        onLogin={signInWithGoogle}
        onLogout={signOutUser}
      />

      {authError && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-2.5 text-center text-xs text-rose-800">
          {authError}
        </div>
      )}

      <div className="flex-1">
        {activeView === 'home' ? (
          <HomePage
            onGetStarted={handleGetStarted}
            onOpenWorkspaceTab={handleOpenWorkspaceTab}
          />
        ) : (
          <CareerWorkspace
            activeTab={workspaceTab}
            onSelectTab={setWorkspaceTab}
            onBackHome={() => handleNavigateHomeSection('top')}
            user={user}
            onLogin={signInWithGoogle}
            profile={profile}
            setProfile={setProfile}
            analyses={analyses}
            resumeReviews={resumeReviews}
            onSaveProfile={ensureProfileSaved}
            onSaveAnalysis={saveAnalysisToCloud}
            onToggleRoadmapStep={toggleRoadmapStepInCloud}
            onDeleteAnalysis={deleteAnalysisFromCloud}
            onSaveResumeReview={saveResumeReviewToCloud}
          />
        )}
      </div>

      <Footer
        onNavigateHomeSection={handleNavigateHomeSection}
        onOpenWorkspaceTab={handleOpenWorkspaceTab}
        onOpenSupport={setSupportDialog}
      />

      <SupportModal dialog={supportDialog} onClose={() => setSupportDialog(null)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CareerBridgeApp />
    </ErrorBoundary>
  );
}
