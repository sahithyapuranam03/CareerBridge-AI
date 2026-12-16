export interface StudentProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  education: string;
  skills: string[];
  interests: string[];
  careerGoal: string;
  targetRole: string;
}

export interface CareerRecommendation {
  roleTitle: string;
  matchScore: number;
  salaryRange: string;
  growthOutlook: string;
  fitReason: string;
  matchedSkills: string[];
  missingSkills: string[];
}

export interface SkillGapItem {
  skill: string;
  category: string;
  currentLevel: number;
  targetLevel: number;
  priority: 'High' | 'Medium' | 'Low';
  estimatedHours: number;
  whyItMatters: string;
}

export interface RoadmapStep {
  id: string;
  phase: string;
  title: string;
  description: string;
  duration: string;
  skillsCovered: string[];
  resourceTitle: string;
  resourceType: string;
  completed?: boolean;
}

export interface ProjectRecommendation {
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedDuration: string;
  description: string;
  techStack: string[];
  skillsBridged: string[];
  deliverable: string;
}

export interface CareerAnalysisResult {
  id?: string;
  targetRole: string;
  summary: string;
  recommendations: CareerRecommendation[];
  skillGaps: SkillGapItem[];
  roadmap: RoadmapStep[];
  projects: ProjectRecommendation[];
  completedStepIds: string[];
  isSamplePreview?: boolean;
  createdAt?: string;
}

export interface ResumeReviewResult {
  id?: string;
  targetRole: string;
  fileName: string;
  readinessScore: number;
  overallSummary: string;
  strengths: string[];
  missingKeywords: string[];
  suggestedSkills: string[];
  improvements: string[];
  createdAt?: string;
}

export type WorkspaceTab =
  | 'overview'
  | 'recommendations'
  | 'skill-gaps'
  | 'roadmap'
  | 'resume'
  | 'projects'
  | 'progress';
