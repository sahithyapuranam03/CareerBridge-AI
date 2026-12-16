import React, { useState } from 'react';
import { Menu, X, LogOut, LayoutDashboard, LogIn } from 'lucide-react';
import { User } from 'firebase/auth';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  activeView: 'home' | 'workspace';
  onNavigateHomeSection: (sectionId?: string) => void;
  onOpenWorkspace: () => void;
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigateHomeSection,
  onOpenWorkspace,
  user,
  onLogin,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Home', sectionId: 'top' },
    { label: 'Features', sectionId: 'features' },
    { label: 'About', sectionId: 'about' },
    { label: 'Explore Careers', sectionId: 'explore-careers' },
  ];

  const handleLinkClick = (sectionId?: string) => {
    setMobileOpen(false);
    onNavigateHomeSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-indigo-100">
      <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <BrandLogo variant="light" onClick={() => handleLinkClick('top')} />

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLinkClick(item.sectionId)}
              className="relative py-1 text-slate-600 hover:text-indigo-600 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-0.5 after:bg-gradient-to-r after:from-blue-600 after:to-purple-600 hover:after:w-full after:transition-all after:duration-200"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={activeView === 'workspace' ? () => handleLinkClick('top') : onOpenWorkspace}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold shadow-xs hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                {activeView === 'workspace' ? 'Back to Home' : 'Dashboard'}
              </button>
              <button
                type="button"
                onClick={onLogout}
                title={`Signed in as ${user.displayName || user.email}`}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold shadow-xs hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Login
            </button>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLinkClick(item.sectionId)}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenWorkspace();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold text-center cursor-pointer"
            >
              {activeView === 'workspace' ? 'Career Workspace' : 'Get Started'}
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium text-center cursor-pointer"
              >
                Sign Out ({user.displayName || 'Account'})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogin();
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-slate-800 text-sm font-medium text-center cursor-pointer"
              >
                Login with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
