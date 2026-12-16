import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('429') || msg.includes('503') || msg.includes('UNAVAILABLE');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

function formatApiError(error: unknown): { status: number; message: string } {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: 'Server Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.' };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return { status: 403, message: 'Gemini API authentication failed. Please verify GEMINI_API_KEY in Settings > Secrets.' };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return { status: 429, message: 'AI analysis rate limit reached. Please wait a moment and try again.' };
  }
  return { status: 500, message: msg || 'Failed to run Gemini career analysis.' };
}

const careerAnalysisSchema = {
  type: 'object',
  properties: {
    targetRole: { type: 'string' },
    summary: { type: 'string' },
    recommendations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          roleTitle: { type: 'string' },
          matchScore: { type: 'integer' },
          salaryRange: { type: 'string' },
          growthOutlook: { type: 'string' },
          fitReason: { type: 'string' },
          matchedSkills: { type: 'array', items: { type: 'string' } },
          missingSkills: { type: 'array', items: { type: 'string' } },
        },
        required: ['roleTitle', 'matchScore', 'salaryRange', 'growthOutlook', 'fitReason', 'matchedSkills', 'missingSkills'],
      },
    },
    skillGaps: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          category: { type: 'string' },
          currentLevel: { type: 'integer' },
          targetLevel: { type: 'integer' },
          priority: { type: 'string', enum: ['High', 'Medium', 'Low'] },
          estimatedHours: { type: 'integer' },
          whyItMatters: { type: 'string' },
        },
        required: ['skill', 'category', 'currentLevel', 'targetLevel', 'priority', 'estimatedHours', 'whyItMatters'],
      },
    },
    roadmap: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          phase: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          duration: { type: 'string' },
          skillsCovered: { type: 'array', items: { type: 'string' } },
          resourceTitle: { type: 'string' },
          resourceType: { type: 'string' },
        },
        required: ['id', 'phase', 'title', 'description', 'duration', 'skillsCovered', 'resourceTitle', 'resourceType'],
      },
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          difficulty: { type: 'string', enum: ['Beginner', 'Intermediate', 'Advanced'] },
          estimatedDuration: { type: 'string' },
          description: { type: 'string' },
          techStack: { type: 'array', items: { type: 'string' } },
          skillsBridged: { type: 'array', items: { type: 'string' } },
          deliverable: { type: 'string' },
        },
        required: ['title', 'difficulty', 'estimatedDuration', 'description', 'techStack', 'skillsBridged', 'deliverable'],
      },
    },
  },
  required: ['targetRole', 'summary', 'recommendations', 'skillGaps', 'roadmap', 'projects'],
};

const resumeAnalysisSchema = {
  type: 'object',
  properties: {
    readinessScore: { type: 'integer' },
    overallSummary: { type: 'string' },
    strengths: { type: 'array', items: { type: 'string' } },
    missingKeywords: { type: 'array', items: { type: 'string' } },
    suggestedSkills: { type: 'array', items: { type: 'string' } },
    improvements: { type: 'array', items: { type: 'string' } },
  },
  required: ['readinessScore', 'overallSummary', 'strengths', 'missingKeywords', 'suggestedSkills', 'improvements'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'careerbridge-ai', timestamp: new Date().toISOString() });
  });

  app.post('/api/analyze-career', async (req, res) => {
    try {
      const body = req.body ?? {};
      const education = typeof body.education === 'string' ? body.education.trim().slice(0, 160) : '';
      const targetRole = typeof body.targetRole === 'string' ? body.targetRole.trim().slice(0, 120) : '';
      const careerGoal = typeof body.careerGoal === 'string' ? body.careerGoal.trim().slice(0, 400) : '';
      const skills: string[] = Array.isArray(body.skills)
        ? body.skills.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 40).map((s: string) => s.trim().slice(0, 80))
        : [];
      const interests: string[] = Array.isArray(body.interests)
        ? body.interests.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 25).map((s: string) => s.trim().slice(0, 80))
        : [];

      if (!education && skills.length === 0 && !careerGoal && !targetRole) {
        res.status(400).json({ error: 'Please provide at least your education, technical skills, or target career goal.' });
        return;
      }

      const ai = getGeminiClient();
      const prompt = [
        'Analyze this college student profile and generate a realistic, actionable career guidance plan.',
        `Education: ${education || 'Undergraduate College Student'}`,
        `Current Technical Skills: ${skills.length > 0 ? skills.join(', ') : 'None listed yet'}`,
        `Interests: ${interests.length > 0 ? interests.join(', ') : 'Software & Technology'}`,
        `Preferred Target Role: ${targetRole || 'Recommend best fit based on profile'}`,
        `Career Goal: ${careerGoal || 'Secure a competitive internship or entry-level engineering role'}`,
        '',
        'Instructions:',
        '- Provide exactly 4 Career Recommendations ranked by realistic matchScore (0-100).',
        '- Provide 5 to 7 concrete Skill Gaps comparing currentLevel (0-100) vs targetLevel (0-100) for entry-level readiness in the primary target role.',
        '- Provide 6 sequential Learning Roadmap steps with unique short id strings ("step-1", "step-2", etc.), phase labels ("Weeks 1-2", "Weeks 3-4", etc.), concrete resources, and clear descriptions.',
        '- Provide 3 practical Portfolio Project Recommendations that directly close the student\'s missing skills.',
        '- Keep all text concise, specific, encouraging, and grounded in real industry hiring expectations.',
      ].join('\n');

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: prompt,
          system_instruction: 'You are an expert university career advisor and technical hiring mentor. Produce structured, realistic, honest career compatibility scores, skill gap breakdowns, learning roadmaps, and capstone project ideas tailored to college students.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: careerAnalysisSchema,
          },
        }),
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/analyze-resume', async (req, res) => {
    try {
      const body = req.body ?? {};
      const targetRole = typeof body.targetRole === 'string' ? body.targetRole.trim().slice(0, 120) : 'Software Engineer';
      const resumeText = typeof body.resumeText === 'string' ? body.resumeText.trim().slice(0, 20000) : '';
      const pdfBase64 = typeof body.pdfBase64 === 'string' ? body.pdfBase64.trim() : '';

      if (!resumeText && !pdfBase64) {
        res.status(400).json({ error: 'Please paste your resume text or upload a PDF/text resume file.' });
        return;
      }

      const ai = getGeminiClient();
      const instructionText = [
        `Evaluate this student resume for the target role: "${targetRole}".`,
        'Return:',
        '- readinessScore (integer 0-100) reflecting ATS keyword alignment, measurable impact, and technical readiness.',
        '- overallSummary (2-3 sentences of honest, actionable feedback).',
        '- strengths (3-5 strong points observed in the resume).',
        '- missingKeywords (5-10 high-value technical skills or keywords missing for this target role).',
        '- suggestedSkills (4-6 skills to add to their CareerBridge learning profile).',
        '- improvements (4-6 concrete, specific rewrite suggestions for bullets, metrics, or project descriptions).',
      ].join('\n');

      const inputPayload = pdfBase64
        ? [
            { type: 'document' as const, mime_type: 'application/pdf', data: pdfBase64 },
            { type: 'text' as const, text: instructionText },
          ]
        : `${instructionText}\n\nRESUME CONTENT:\n${resumeText}`;

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: inputPayload,
          system_instruction: 'You are an experienced technical recruiter and university career coach reviewing college student resumes.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: resumeAnalysisSchema,
          },
        }),
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response while reviewing your resume.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerBridge AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerBridge AI server:', err);
  process.exit(1);
});
