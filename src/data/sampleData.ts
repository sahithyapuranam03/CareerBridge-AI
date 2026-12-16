import { CareerAnalysisResult } from '../types/career';

export interface SamplePersona {
  id: string;
  label: string;
  education: string;
  skills: string[];
  analysis: CareerAnalysisResult;
}

export interface ExploreCareerTrack {
  id: string;
  title: string;
  category: 'Engineering' | 'AI & Data' | 'Product & Cloud';
  summary: string;
  avgEntrySalary: string;
  demandTrend: string;
  coreSkills: string[];
  sampleProject: string;
  image?: string;
}

export const SAMPLE_PERSONAS: SamplePersona[] = [
  {
    id: 'cs-ai-junior',
    label: 'CS Junior · AI & Backend',
    education: 'B.S. Computer Science (Junior)',
    skills: ['Python', 'JavaScript', 'SQL', 'Git', 'Data Structures'],
    analysis: {
      targetRole: 'AI Application Engineer',
      summary:
        'Sample preview: With Python, SQL, and CS fundamentals, your strongest entry path bridges backend APIs with applied LLM integration and evaluation.',
      isSamplePreview: true,
      completedStepIds: ['step-1', 'step-2'],
      recommendations: [
        {
          roleTitle: 'AI Application Engineer',
          matchScore: 84,
          salaryRange: '$95k – $128k',
          growthOutlook: 'High demand across product startups & enterprise AI teams',
          fitReason: 'Strong Python and SQL foundation pairs directly with API orchestration and RAG systems.',
          matchedSkills: ['Python', 'SQL', 'Git', 'Data Structures'],
          missingSkills: ['TypeScript', 'FastAPI', 'Vector Search', 'Docker'],
        },
        {
          roleTitle: 'Backend Software Engineer',
          matchScore: 79,
          salaryRange: '$92k – $122k',
          growthOutlook: 'Steady hiring for cloud-native API and database roles',
          fitReason: 'Solid algorithmic base; adding distributed caching and container deployment closes the gap.',
          matchedSkills: ['Python', 'SQL', 'Git'],
          missingSkills: ['Docker', 'PostgreSQL Tuning', 'Redis', 'Unit Testing'],
        },
        {
          roleTitle: 'Data Engineer (Associate)',
          matchScore: 73,
          salaryRange: '$88k – $115k',
          growthOutlook: 'Strong pipeline modernization demand',
          fitReason: 'SQL fluency gives you a head start on ETL pipelines and warehouse modeling.',
          matchedSkills: ['Python', 'SQL'],
          missingSkills: ['Apache Airflow', 'dbt', 'Cloud Storage', 'PySpark'],
        },
      ],
      skillGaps: [
        {
          skill: 'TypeScript & Node/Express',
          category: 'Full-Stack APIs',
          currentLevel: 35,
          targetLevel: 80,
          priority: 'High',
          estimatedHours: 24,
          whyItMatters: 'Required for modern type-safe AI product backends and full-stack internships.',
        },
        {
          skill: 'Vector Embeddings & Retrieval',
          category: 'Applied AI',
          currentLevel: 20,
          targetLevel: 75,
          priority: 'High',
          estimatedHours: 18,
          whyItMatters: 'Core mechanism behind grounded Q&A, semantic search, and enterprise copilots.',
        },
        {
          skill: 'Docker & Cloud Run Deployment',
          category: 'Cloud & DevOps',
          currentLevel: 15,
          targetLevel: 70,
          priority: 'Medium',
          estimatedHours: 14,
          whyItMatters: 'Shows recruiters you can ship containerized services rather than local notebooks.',
        },
        {
          skill: 'Automated Testing (Pytest / Vitest)',
          category: 'Engineering Rigor',
          currentLevel: 30,
          targetLevel: 75,
          priority: 'Medium',
          estimatedHours: 10,
          whyItMatters: 'Frequently tested in internship take-home assessments.',
        },
      ],
      roadmap: [
        {
          id: 'step-1',
          phase: 'Weeks 1–2',
          title: 'Build Type-Safe REST APIs',
          description: 'Master TypeScript fundamentals, request validation, and structured error handling.',
          duration: '2 weeks',
          skillsCovered: ['TypeScript', 'REST APIs'],
          resourceTitle: 'TypeScript Handbook & Express Patterns',
          resourceType: 'Interactive Docs',
        },
        {
          id: 'step-2',
          phase: 'Weeks 3–4',
          title: 'Structured AI Outputs & Prompt Evaluation',
          description: 'Build reliable JSON schema pipelines and automated evals for LLM prompts.',
          duration: '2 weeks',
          skillsCovered: ['Gemini API', 'JSON Schema'],
          resourceTitle: 'Google AI Structured Output Guide',
          resourceType: 'Lab Project',
        },
        {
          id: 'step-3',
          phase: 'Weeks 5–6',
          title: 'Semantic Search & Embeddings',
          description: 'Index academic notes or documentation using embeddings and cosine retrieval.',
          duration: '2 weeks',
          skillsCovered: ['Vector Search', 'Embeddings'],
          resourceTitle: 'Retrieval Architecture Workshop',
          resourceType: 'Guided Build',
        },
        {
          id: 'step-4',
          phase: 'Weeks 7–8',
          title: 'Containerize & Deploy on Cloud Run',
          description: 'Package your backend service in Docker and deploy with health checks and secrets.',
          duration: '2 weeks',
          skillsCovered: ['Docker', 'Cloud Run'],
          resourceTitle: 'Cloud Run Container Deployment Guide',
          resourceType: 'Deployment Lab',
        },
      ],
      projects: [
        {
          title: 'Campus Course & Syllabus Semantic Advisor',
          difficulty: 'Intermediate',
          estimatedDuration: '3 weeks',
          description: 'Index university course catalogs and build a grounded degree-planning API with prerequisite validation.',
          techStack: ['TypeScript', 'React', 'Gemini API', 'Firestore'],
          skillsBridged: ['Vector Search', 'TypeScript', 'Cloud Run'],
          deliverable: 'Live deployed web app with evaluation test suite',
        },
      ],
    },
  },
  {
    id: 'data-sophomore',
    label: 'Data Science Sophomore',
    education: 'B.S. Data Science & Statistics (Sophomore)',
    skills: ['Python', 'Pandas', 'Excel', 'Statistics'],
    analysis: {
      targetRole: 'Product Data Analyst',
      summary:
        'Sample preview: Your statistics and Pandas foundation translates quickly into product analytics once paired with SQL window functions and experiment design.',
      isSamplePreview: true,
      completedStepIds: ['step-1'],
      recommendations: [
        {
          roleTitle: 'Product Data Analyst',
          matchScore: 81,
          salaryRange: '$78k – $104k',
          growthOutlook: 'High internship conversion rate across SaaS companies',
          fitReason: 'Statistical literacy and Pandas manipulation fit funnel and A/B testing workflows.',
          matchedSkills: ['Python', 'Pandas', 'Statistics'],
          missingSkills: ['SQL Window Functions', 'A/B Testing', 'Tableau / BI', 'dbt'],
        },
        {
          roleTitle: 'Machine Learning Intern',
          matchScore: 72,
          salaryRange: '$85k – $112k',
          growthOutlook: 'Competitive; rewards strong portfolio benchmarks',
          fitReason: 'Requires adding scikit-learn feature engineering and model evaluation rigor.',
          matchedSkills: ['Python', 'Pandas', 'Statistics'],
          missingSkills: ['Scikit-Learn', 'Feature Engineering', 'MLflow'],
        },
      ],
      skillGaps: [
        {
          skill: 'Advanced SQL (CTEs & Window Functions)',
          category: 'Data Querying',
          currentLevel: 25,
          targetLevel: 85,
          priority: 'High',
          estimatedHours: 20,
          whyItMatters: 'Tested in almost every data analyst and data science technical screen.',
        },
        {
          skill: 'Experimentation & A/B Hypothesis Design',
          category: 'Product Analytics',
          currentLevel: 40,
          targetLevel: 80,
          priority: 'High',
          estimatedHours: 14,
          whyItMatters: 'Bridges academic statistics with real business product decisions.',
        },
      ],
      roadmap: [
        {
          id: 'step-1',
          phase: 'Weeks 1–2',
          title: 'SQL Retention & Cohort Queries',
          description: 'Practice joins, CTEs, and window functions on public SaaS datasets.',
          duration: '2 weeks',
          skillsCovered: ['SQL', 'Cohorts'],
          resourceTitle: 'Mode Analytics SQL Tutorial',
          resourceType: 'Interactive Exercises',
        },
        {
          id: 'step-2',
          phase: 'Weeks 3–4',
          title: 'A/B Testing & Power Analysis',
          description: 'Design sample-size calculations and interpret p-values for conversion funnels.',
          duration: '2 weeks',
          skillsCovered: ['A/B Testing', 'Statistics'],
          resourceTitle: 'Trustworthy Online Controlled Experiments',
          resourceType: 'Case Study',
        },
      ],
      projects: [
        {
          title: 'Student Retention & Course Completion Funnel Study',
          difficulty: 'Intermediate',
          estimatedDuration: '2 weeks',
          description: 'Analyze open MOOC completion data using SQL cohorts and interactive retention charts.',
          techStack: ['SQL', 'Python', 'Pandas', 'Plotly'],
          skillsBridged: ['SQL Window Functions', 'A/B Testing'],
          deliverable: 'Reproducible notebook + executive summary deck',
        },
      ],
    },
  },
  {
    id: 'fullstack-senior',
    label: 'ECE Senior · Cloud & Full-Stack',
    education: 'B.Tech Electronics & Computer Eng. (Senior)',
    skills: ['JavaScript', 'React', 'HTML/CSS', 'C++'],
    analysis: {
      targetRole: 'Full-Stack Cloud Engineer',
      summary:
        'Sample preview: Strong frontend React skills and systems background position you well for full-stack product engineering once backend auth and cloud databases are added.',
      isSamplePreview: true,
      completedStepIds: ['step-1', 'step-2', 'step-3'],
      recommendations: [
        {
          roleTitle: 'Full-Stack Software Engineer',
          matchScore: 86,
          salaryRange: '$94k – $126k',
          growthOutlook: 'Broadest entry-level demand across tech companies',
          fitReason: 'React proficiency combined with C++ problem-solving accelerates full-stack delivery.',
          matchedSkills: ['JavaScript', 'React', 'HTML/CSS'],
          missingSkills: ['Node.js', 'PostgreSQL / Firestore', 'Authentication', 'CI/CD'],
        },
      ],
      skillGaps: [
        {
          skill: 'Database Modeling & Security Rules',
          category: 'Backend Systems',
          currentLevel: 30,
          targetLevel: 80,
          priority: 'High',
          estimatedHours: 16,
          whyItMatters: 'Essential for shipping production multi-user web applications.',
        },
      ],
      roadmap: [
        {
          id: 'step-1',
          phase: 'Weeks 1–2',
          title: 'Express & TypeScript Backend',
          description: 'Build authenticated REST endpoints with input validation.',
          duration: '2 weeks',
          skillsCovered: ['Node.js', 'TypeScript'],
          resourceTitle: 'Full-Stack TypeScript Track',
          resourceType: 'Guided Build',
        },
        {
          id: 'step-2',
          phase: 'Weeks 3–4',
          title: 'Real-Time Database & Auth',
          description: 'Implement role-based access rules and live data synchronization.',
          duration: '2 weeks',
          skillsCovered: ['Firestore', 'Firebase Auth'],
          resourceTitle: 'Firebase Security Rules Architecture',
          resourceType: 'Documentation Lab',
        },
        {
          id: 'step-3',
          phase: 'Weeks 5–6',
          title: 'CI/CD & Cloud Deployment',
          description: 'Automate linting, type checks, and zero-downtime Cloud Run builds.',
          duration: '2 weeks',
          skillsCovered: ['CI/CD', 'Cloud Run'],
          resourceTitle: 'Cloud Run CI/CD Pipeline',
          resourceType: 'Workshop',
        },
      ],
      projects: [
        {
          title: 'Real-Time Lab Equipment Booking Portal',
          difficulty: 'Intermediate',
          estimatedDuration: '3 weeks',
          description: 'Campus reservation platform with Google Auth, conflict checks, and live availability.',
          techStack: ['React', 'TypeScript', 'Express', 'Firestore'],
          skillsBridged: ['Authentication', 'Database Modeling', 'CI/CD'],
          deliverable: 'Production web app + architecture README',
        },
      ],
    },
  },
];

export const EXPLORE_CAREER_TRACKS: ExploreCareerTrack[] = [
  {
    id: 'ai-app-engineer',
    title: 'AI Application Engineer',
    category: 'AI & Data',
    summary: 'Design reliable LLM-powered products, evaluation suites, and structured reasoning APIs.',
    avgEntrySalary: '$95k – $128k',
    demandTrend: '+34% YoY Entry Openings',
    coreSkills: ['Python', 'TypeScript', 'Gemini / LLM APIs', 'Vector Search', 'Docker'],
    sampleProject: 'Academic Research Copilot with Citation Grounding',
    image: '/src/assets/images/career_ai_engineering_1797409307509.jpg',
  },
  {
    id: 'fullstack-engineer',
    title: 'Full-Stack Software Engineer',
    category: 'Engineering',
    summary: 'Architect responsive React interfaces paired with scalable APIs and real-time databases.',
    avgEntrySalary: '$90k – $124k',
    demandTrend: 'High Demand Across All Industries',
    coreSkills: ['TypeScript', 'React', 'Node.js', 'SQL / Firestore', 'Testing'],
    sampleProject: 'Multi-User Campus Collaboration & Project Tracker',
  },
  {
    id: 'product-data-analyst',
    title: 'Product Data Analyst',
    category: 'AI & Data',
    summary: 'Turn user telemetry into experiment hypotheses, retention models, and executive insights.',
    avgEntrySalary: '$78k – $105k',
    demandTrend: '+22% Entry Hiring Growth',
    coreSkills: ['SQL', 'Python', 'Pandas', 'A/B Testing', 'Data Visualization'],
    sampleProject: 'SaaS Funnel & Cohort Retention Analysis Suite',
    image: '/src/assets/images/career_product_data_1797409307947.jpg',
  },
  {
    id: 'cloud-devops-engineer',
    title: 'Cloud & Platform Engineer',
    category: 'Product & Cloud',
    summary: 'Automate container deployments, observability, and resilient serverless infrastructure.',
    avgEntrySalary: '$92k – $125k',
    demandTrend: '+28% Cloud Infrastructure Demand',
    coreSkills: ['Linux', 'Docker', 'Google Cloud Run', 'CI/CD', 'Terraform'],
    sampleProject: 'Automated Zero-Downtime Microservice Pipeline',
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Application Security Analyst',
    category: 'Engineering',
    summary: 'Audit authentication flows, cloud permissions, and API surfaces before deployment.',
    avgEntrySalary: '$86k – $116k',
    demandTrend: '+26% Security Role Openings',
    coreSkills: ['OWASP Top 10', 'IAM', 'Networking', 'Python', 'Threat Modeling'],
    sampleProject: 'Automated API Vulnerability & Auth Policy Scanner',
  },
  {
    id: 'product-manager-tech',
    title: 'Associate Product Manager (Tech)',
    category: 'Product & Cloud',
    summary: 'Bridge engineering, design, and user research to scope and ship high-impact features.',
    avgEntrySalary: '$88k – $118k',
    demandTrend: 'Competitive Rotational Programs',
    coreSkills: ['User Research', 'SQL Basics', 'PRDs', 'Metrics Design', 'Wireframing'],
    sampleProject: 'AI Onboarding Flow Teardown & Experiment Spec',
  },
];
