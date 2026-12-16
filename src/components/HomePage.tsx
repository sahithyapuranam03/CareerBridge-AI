import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Layers,
  Map,
  FileSearch,
  FolderGit2,
  TrendingUp,
  ChevronRight,
  CheckCircle2,
  Briefcase,
} from 'lucide-react';
import { EXPLORE_CAREER_TRACKS, SAMPLE_PERSONAS } from '../data/sampleData';
import { WorkspaceTab } from '../types/career';

interface HomePageProps {
  onGetStarted: (targetRole?: string) => void;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
}

const FEATURE_CARDS: {
  id: WorkspaceTab;
  title: string;
  description: string;
  actionLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  iconGradient: string;
  cardHoverBorder: string;
  tintBg: string;
  linkColor: string;
}[] = [
  {
    id: 'recommendations',
    title: 'Career Recommendations',
    description:
      'Discover roles aligned with your degree, coursework, technical strengths, and long-term ambitions.',
    actionLabel: 'Explore Role Matches',
    icon: Compass,
    iconGradient: 'from-blue-500 to-cyan-500',
    cardHoverBorder: 'hover:border-blue-300',
    tintBg: 'from-blue-50/70 to-white',
    linkColor: 'text-blue-600 group-hover:text-cyan-600',
  },
  {
    id: 'skill-gaps',
    title: 'Skill Gap Analysis',
    description:
      'Compare your current competencies against entry-level hiring benchmarks and prioritize missing skills.',
    actionLabel: 'Analyze Skill Gaps',
    icon: Layers,
    iconGradient: 'from-indigo-500 to-purple-600',
    cardHoverBorder: 'hover:border-indigo-300',
    tintBg: 'from-indigo-50/70 to-white',
    linkColor: 'text-indigo-600 group-hover:text-purple-600',
  },
  {
    id: 'roadmap',
    title: 'Personalised Learning Roadmap',
    description:
      'Follow a week-by-week structured learning plan tailored to your target role and semester schedule.',
    actionLabel: 'View Roadmap Builder',
    icon: Map,
    iconGradient: 'from-emerald-500 to-teal-500',
    cardHoverBorder: 'hover:border-emerald-300',
    tintBg: 'from-emerald-50/60 to-white',
    linkColor: 'text-emerald-600 group-hover:text-teal-600',
  },
  {
    id: 'resume',
    title: 'AI Resume Analysis',
    description:
      'Evaluate your resume against target roles to uncover missing keywords and stronger impact phrasing.',
    actionLabel: 'Review My Resume',
    icon: FileSearch,
    iconGradient: 'from-purple-600 to-fuchsia-500',
    cardHoverBorder: 'hover:border-purple-300',
    tintBg: 'from-purple-50/70 to-white',
    linkColor: 'text-purple-600 group-hover:text-fuchsia-600',
  },
  {
    id: 'projects',
    title: 'Project Recommendations',
    description:
      'Build portfolio-ready capstone projects engineered specifically to close your highest-priority skill gaps.',
    actionLabel: 'See Capstone Ideas',
    icon: FolderGit2,
    iconGradient: 'from-amber-500 to-orange-500',
    cardHoverBorder: 'hover:border-amber-300',
    tintBg: 'from-amber-50/60 to-white',
    linkColor: 'text-amber-600 group-hover:text-orange-600',
  },
  {
    id: 'progress',
    title: 'Progress Tracking',
    description:
      'Check off completed roadmap milestones and monitor real-time career readiness saved to your account.',
    actionLabel: 'Track Readiness',
    icon: TrendingUp,
    iconGradient: 'from-sky-500 to-indigo-600',
    cardHoverBorder: 'hover:border-sky-300',
    tintBg: 'from-sky-50/70 to-white',
    linkColor: 'text-sky-600 group-hover:text-indigo-600',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Share Your Academic & Skill Profile',
    description:
      'Add your major, technical skills, coursework, interests, and the internships or full-time roles you want to target.',
    badgeGradient: 'from-blue-600 to-cyan-500',
    cardBg: 'from-blue-50/70 to-white border-blue-200/70',
  },
  {
    step: '02',
    title: 'Run Gemini Skill Gap Analysis',
    description:
      'Google Gemini evaluates your background against industry expectations to rank career compatibility and pinpoint missing skills.',
    badgeGradient: 'from-indigo-600 to-purple-600',
    cardBg: 'from-indigo-50/70 to-white border-indigo-200/70',
  },
  {
    step: '03',
    title: 'Follow Your Personalised Roadmap',
    description:
      'Receive a phased study plan, resume keyword feedback, and concrete portfolio projects calibrated to close those exact gaps.',
    badgeGradient: 'from-purple-600 to-fuchsia-500',
    cardBg: 'from-purple-50/70 to-white border-purple-200/70',
  },
  {
    step: '04',
    title: 'Track Milestones & Stay Ready',
    description:
      'Sync your roadmap progress and resume reviews in real time with Cloud Firestore as you prepare for interviews.',
    badgeGradient: 'from-emerald-500 to-teal-500',
    cardBg: 'from-emerald-50/70 to-white border-emerald-200/70',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  onGetStarted,
  onOpenWorkspaceTab,
}) => {
  const [selectedPersonaId, setSelectedPersonaId] = useState(SAMPLE_PERSONAS[0].id);
  const [careerFilter, setCareerFilter] = useState<'All' | 'Engineering' | 'AI & Data' | 'Product & Cloud'>('All');

  const activePersona =
    SAMPLE_PERSONAS.find((p) => p.id === selectedPersonaId) ?? SAMPLE_PERSONAS[0];
  const topRecommendation = activePersona.analysis.recommendations[0];
  const completedCount = activePersona.analysis.completedStepIds.length;
  const totalSteps = activePersona.analysis.roadmap.length;

  const filteredCareers =
    careerFilter === 'All'
      ? EXPLORE_CAREER_TRACKS
      : EXPLORE_CAREER_TRACKS.filter((c) => c.category === careerFilter);

  const scrollToExplore = () => {
    const el = document.getElementById('explore-careers');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main id="top" className="bg-white">
      {/* 1. HERO + CAREER COMPATIBILITY DASHBOARD PREVIEW */}
      <section className="relative overflow-hidden border-b border-indigo-100 bg-gradient-to-br from-blue-50/80 via-indigo-50/50 to-purple-50/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full bg-blue-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 w-[560px] h-[560px] rounded-full bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-fuchsia-500/15 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-sm font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent tracking-tight">
                AI Career Guidance for College Students
              </p>

              <h1
                className="font-display font-extrabold tracking-tight text-slate-900 text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.65rem)' }}
              >
                Discover Your Future.{' '}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
                  Build Your Career.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl">
                CareerBridge AI maps your degree, technical skills, interests, and goals against real industry expectations. Identify missing skills, review your resume, and generate a personalized learning roadmap powered by Google Gemini.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onGetStarted()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/25 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollToExplore}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-indigo-200 text-indigo-700 text-sm font-semibold hover:bg-indigo-50/70 hover:border-indigo-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Careers
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
                <span className="text-blue-700">Powered by Google Gemini</span>
                <span aria-hidden="true" className="text-indigo-300">·</span>
                <span className="text-indigo-700">Real-time Cloud Firestore Sync</span>
                <span aria-hidden="true" className="text-indigo-300">·</span>
                <span className="text-purple-700">Tailored to University Majors</span>
              </div>
            </div>

            {/* Hero Right: Interactive Career Compatibility Dashboard Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white border border-indigo-200/80 shadow-xl shadow-indigo-900/10 overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-fuchsia-500" />
                <div className="p-5 sm:p-6">
                  {/* Preview Header + Clear Sample Label */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="font-display text-sm font-bold text-slate-900">
                        Career Compatibility Preview
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Sample data only · Run Gemini analysis in Workspace for your real scores
                      </p>
                    </div>
                    <span className="text-xs font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent whitespace-nowrap shrink-0">
                      Sample Preview
                    </span>
                  </div>

                  {/* Interactive Persona Selector */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-indigo-50/80 border border-indigo-100">
                    {SAMPLE_PERSONAS.map((persona) => (
                      <button
                        key={persona.id}
                        type="button"
                        onClick={() => setSelectedPersonaId(persona.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                          selectedPersonaId === persona.id
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-indigo-700'
                        }`}
                      >
                        {persona.label}
                      </button>
                    ))}
                  </div>

                  {/* Sample Student Summary */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="font-medium text-slate-700">{activePersona.education}</span>
                    <span className="font-mono text-indigo-600 tabular-nums">
                      {activePersona.skills.length} listed skills
                    </span>
                  </div>

                  {/* Compatibility Match Bars */}
                  <div className="mt-4 space-y-3.5">
                    {activePersona.analysis.recommendations.map((rec, idx) => (
                      <div key={rec.roleTitle} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold text-slate-900">
                            {rec.roleTitle}
                          </span>
                          <span
                            className={`font-mono font-bold tabular-nums ${
                              idx === 0
                                ? 'text-blue-600'
                                : idx === 1
                                ? 'text-purple-600'
                                : 'text-teal-600'
                            }`}
                          >
                            {rec.matchScore}% sample fit
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              idx === 0
                                ? 'bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500'
                                : idx === 1
                                ? 'bg-gradient-to-r from-indigo-500 to-fuchsia-500'
                                : 'bg-gradient-to-r from-emerald-500 to-teal-500'
                            }`}
                            style={{ width: `${rec.matchScore}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500">
                          Missing focus: {rec.missingSkills.slice(0, 3).join(' · ')}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Preview Bottom Action Strip */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-slate-600 tabular-nums">
                      <span className="font-semibold text-slate-900">Top match:</span>{' '}
                      {topRecommendation.roleTitle} ({topRecommendation.salaryRange}) ·{' '}
                      {completedCount}/{totalSteps} sample roadmap steps
                    </div>
                    <button
                      type="button"
                      onClick={() => onGetStarted(topRecommendation.roleTitle)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-fuchsia-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Analyze My Own Profile
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SIX CORE FEATURE CARDS */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Everything you need to go from coursework to{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                career-ready
              </span>
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Six connected AI modules work together inside your student workspace—turning your academic background into a clear, measurable execution plan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURE_CARDS.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.id}
                  className={`group rounded-2xl bg-gradient-to-b ${feature.tintBg} border border-slate-200 ${feature.cardHoverBorder} p-6 shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between`}
                >
                  <div>
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.iconGradient} text-white flex items-center justify-center mb-5 shadow-sm group-hover:scale-105 transition-transform duration-200`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  <div className="pt-5 mt-5 border-t border-slate-200/60">
                    <button
                      type="button"
                      onClick={() => onOpenWorkspaceTab(feature.id)}
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${feature.linkColor} transition-colors cursor-pointer`}
                    >
                      {feature.actionLabel}
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. EXPLORE CAREERS DIRECTORY */}
      <section
        id="explore-careers"
        className="py-20 bg-gradient-to-b from-indigo-50/70 via-blue-50/40 to-purple-50/60 border-y border-indigo-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                Explore high-growth student career tracks
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Compare typical entry-level skill requirements and click any track to run a tailored Gemini fit analysis against your own profile.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/90 border border-indigo-100 shadow-xs self-start">
              {(['All', 'Engineering', 'AI & Data', 'Product & Cloud'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCareerFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    careerFilter === tab
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-indigo-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCareers.map((track, idx) => {
              const accentBar =
                track.category === 'AI & Data'
                  ? 'from-blue-500 to-purple-600'
                  : track.category === 'Engineering'
                  ? 'from-indigo-500 to-cyan-500'
                  : 'from-purple-500 to-fuchsia-500';
              const categoryText =
                track.category === 'AI & Data'
                  ? 'text-purple-700'
                  : track.category === 'Engineering'
                  ? 'text-blue-700'
                  : 'text-fuchsia-700';

              return (
                <div
                  key={track.id}
                  className="rounded-2xl bg-white border border-indigo-100/90 overflow-hidden shadow-xs hover:shadow-lg hover:border-indigo-300 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className={`h-1.5 w-full bg-gradient-to-r ${accentBar}`} />
                    {track.image && (
                      <div className="aspect-[4/3] w-full bg-gradient-to-br from-blue-950 to-indigo-950 overflow-hidden">
                        <img
                          src={track.image}
                          alt={track.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className={`font-semibold ${categoryText}`}>{track.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-emerald-700 font-medium tabular-nums">
                          {track.avgEntrySalary}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                        {track.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed mb-4">
                        {track.summary}
                      </p>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        <span className="font-semibold text-slate-700">Core stack:</span>{' '}
                        {track.coreSkills.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3 ${
                      idx % 2 === 0 ? 'bg-blue-50/40' : 'bg-purple-50/40'
                    }`}
                  >
                    <span className="text-xs text-slate-600 truncate">{track.demandTrend}</span>
                    <button
                      type="button"
                      onClick={() => onGetStarted(track.title)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-fuchsia-600 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      Analyze Fit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              How CareerBridge AI works
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Four straightforward steps transform scattered coursework into a focused job-readiness plan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className={`rounded-2xl bg-gradient-to-b ${item.cardBg} border p-6 flex flex-col justify-between shadow-xs`}
              >
                <div>
                  <span
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${item.badgeGradient} text-white font-mono text-sm font-bold tabular-nums shadow-xs`}
                  >
                    {item.step}
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-4 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ABOUT US */}
      <section id="about" className="py-20 bg-gradient-to-b from-slate-50 to-indigo-50/40 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 rounded-2xl p-1 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 shadow-lg shadow-indigo-900/10 min-h-[280px]">
              <div className="w-full h-full rounded-[13px] overflow-hidden bg-slate-900">
                <img
                  src="/src/assets/images/about_student_collab_1797409307509.jpg"
                  alt="College students collaborating on career projects"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                Built to close the gap between university classrooms and industry hiring
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Most students graduate with strong foundational theory yet struggle to translate coursework into the exact toolchains, system design skills, and portfolio proof recruiters look for. CareerBridge AI bridges that divide with transparent, structured AI guidance.
              </p>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <span>Honest skill gap analysis showing what you already know versus what target roles expect.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <span>Actionable project briefs and resume keyword feedback powered by Google Gemini.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                  <span>Private, real-time progress tracking persisted in Cloud Firestore under your student account.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FINAL CALL-TO-ACTION */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 px-6 py-12 sm:px-12 sm:py-16 text-white shadow-xl shadow-indigo-900/15 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 blur-2xl"
            />
            <div className="relative max-w-2xl space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                Ready to discover your best-fit career path?
              </h2>
              <p className="text-base text-blue-50 leading-relaxed">
                Enter your major, current skills, and goals to generate a real Gemini skill gap analysis, learning roadmap, and capstone project plan in seconds.
              </p>
            </div>
            <div className="relative flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onGetStarted()}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-white text-indigo-700 text-sm font-bold shadow-md hover:bg-blue-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                Get Started Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
