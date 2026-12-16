import React from 'react';
import { Github, Linkedin, Mail, Globe } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { WorkspaceTab } from '../types/career';
import { SupportDialogType } from './SupportModal';

interface FooterProps {
  onNavigateHomeSection: (sectionId?: string) => void;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
  onOpenSupport: (dialog: SupportDialogType) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateHomeSection,
  onOpenWorkspaceTab,
  onOpenSupport,
}) => {
  const linkClass =
    'text-sm text-slate-300 hover:text-transparent hover:bg-gradient-to-r hover:from-blue-400 hover:to-purple-400 hover:bg-clip-text transition-all duration-200 text-left cursor-pointer';

  return (
    <footer className="relative bg-[#0B1120] text-slate-300">
      <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-fuchsia-500" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-slate-800">
          {/* COLUMN 1 - BRAND */}
          <div className="space-y-4">
            <BrandLogo variant="dark" onClick={() => onNavigateHomeSection('top')} />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Bridging the gap between education and employment.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenSupport('contact')}
                aria-label="Contact via Email"
                className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-slate-300 hover:text-white hover:border-indigo-500/70 hover:bg-gradient-to-br hover:from-blue-600/30 hover:to-purple-600/30 transition-all duration-200 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
              </button>
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-slate-300 hover:text-white hover:border-indigo-500/70 hover:bg-gradient-to-br hover:from-blue-600/30 hover:to-purple-600/30 transition-all duration-200"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-slate-300 hover:text-white hover:border-indigo-500/70 hover:bg-gradient-to-br hover:from-blue-600/30 hover:to-purple-600/30 transition-all duration-200"
              >
                <Github className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => onNavigateHomeSection('explore-careers')}
                aria-label="Explore Career Tracks"
                className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-slate-300 hover:text-white hover:border-indigo-500/70 hover:bg-gradient-to-br hover:from-blue-600/30 hover:to-purple-600/30 transition-all duration-200 cursor-pointer"
              >
                <Globe className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* COLUMN 2 - QUICK LINKS */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white tracking-wide mb-4">
              Quick Links
            </h3>
            <ul className="space-y-3">
              <li>
                <button type="button" onClick={() => onNavigateHomeSection('top')} className={linkClass}>
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateHomeSection('about')} className={linkClass}>
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateHomeSection('features')} className={linkClass}>
                  Features
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateHomeSection('how-it-works')} className={linkClass}>
                  How It Works
                </button>
              </li>
            </ul>
          </div>

          {/* COLUMN 3 - OUR SERVICES */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white tracking-wide mb-4">
              Our Services
            </h3>
            <ul className="space-y-3">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('recommendations')}
                  className={linkClass}
                >
                  Career Recommendations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('skill-gaps')}
                  className={linkClass}
                >
                  Skill Gap Analysis
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('roadmap')}
                  className={linkClass}
                >
                  Learning Roadmap
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('resume')}
                  className={linkClass}
                >
                  AI Resume Analysis
                </button>
              </li>
            </ul>
          </div>

          {/* COLUMN 4 - SUPPORT */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white tracking-wide mb-4">
              Support
            </h3>
            <ul className="space-y-3">
              <li>
                <button type="button" onClick={() => onOpenSupport('contact')} className={linkClass}>
                  Contact Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenSupport('help')} className={linkClass}>
                  Help Center
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenSupport('privacy')} className={linkClass}>
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenSupport('terms')} className={linkClass}>
                  Terms and Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* FOOTER BOTTOM */}
        <div className="pt-8 space-y-3 text-xs text-slate-400">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
              <span>Copyright © 2026 CareerBridge AI.</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>All Rights Reserved.</span>
            </div>
            <p className="text-slate-400 text-center sm:text-right">
              Made with care for students and future professionals.
            </p>
          </div>
          <div className="pt-3 border-t border-slate-800/70 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs">
            <span className="text-slate-400 font-medium">Developers</span>
            <p className="text-slate-300 text-center sm:text-right">
              P. Sahithya · A. Akshaya · P. Chatrapathi · S. Saikiran · P. Saketh
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
