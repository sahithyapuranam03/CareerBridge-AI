import React, { useState } from 'react';
import { X, CheckCircle2, Mail, HelpCircle, ShieldCheck, FileText } from 'lucide-react';

export type SupportDialogType = 'contact' | 'help' | 'privacy' | 'terms' | null;

interface SupportModalProps {
  dialog: SupportDialogType;
  onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ dialog, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!dialog) return null;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 sm:p-8 shadow-xl relative max-h-[85vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {dialog === 'contact' && (
          <div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-1">Contact Us</h3>
            <p className="text-sm text-slate-600 mb-6">
              Questions about university partnerships, student accounts, or career roadmaps? Send our team a note.
            </p>
            {submitted ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="font-semibold text-slate-900 text-sm">Message received</p>
                <p className="text-xs text-slate-600 mt-1">
                  Thank you, {name}. We will reply to {email} within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                    onClose();
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">University or Personal Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@university.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can CareerBridge AI help?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        )}

        {dialog === 'help' && (
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-2">Help Center</h3>
            <div className="space-y-4 text-sm text-slate-600">
              <div>
                <h4 className="font-semibold text-slate-900">How does Gemini Career Analysis work?</h4>
                <p className="mt-1">
                  Enter your degree program, current technical skills, interests, and career goals. Our backend sends your profile to Google Gemini to evaluate role fit, highlight missing competencies, and sequence a multi-week learning roadmap.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">How is my progress saved?</h4>
                <p className="mt-1">
                  Sign in with Google to sync your student profile, saved career analyses, roadmap checkboxes, and resume reviews to Cloud Firestore in real time across devices.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">What resume formats are supported?</h4>
                <p className="mt-1">
                  You can paste your resume text directly or upload a PDF, TXT, or Markdown resume file in the AI Resume Analysis tab.
                </p>
              </div>
            </div>
          </div>
        )}

        {dialog === 'privacy' && (
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-2">Privacy Policy</h3>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                CareerBridge AI stores your student profile, generated career roadmaps, and resume feedback strictly under your authenticated Firebase user record.
              </p>
              <p>
                Firestore security rules restrict read and write access to your verified user ID only. Other users cannot query, list, or view your profile, skills, or resume documents.
              </p>
              <p>
                AI analysis prompts are processed securely on our server without retaining your inputs for model training.
              </p>
            </div>
          </div>
        )}

        {dialog === 'terms' && (
          <div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-4">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-2">Terms and Conditions</h3>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                CareerBridge AI provides educational guidance, skill gap estimates, and roadmap recommendations powered by Google Gemini.
              </p>
              <p>
                Salary ranges, compatibility scores, and hiring trends are advisory estimates designed to help students plan coursework and portfolio projects, not guarantees of employment.
              </p>
              <p>
                You retain full ownership of any resume text, project plans, and profile information you submit.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
