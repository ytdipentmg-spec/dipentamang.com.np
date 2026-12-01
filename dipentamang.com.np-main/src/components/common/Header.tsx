import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  User as UserIcon,
  BarChart3,
  Shield,
  FileText,
  Lock,
  Volume2,
  Moon,
  Sun,
  LogOut,
  LogIn,
  UserPlus,
  Menu,
  X
} from 'lucide-react';
import { User } from '../../types/index.ts';
import { getCurrentUser, setCurrentUser, getThemeMode, setThemeMode } from '../../services/storage.ts';
import { PlanRemainingTimeLiveBadge } from './PlanRemainingTimeLiveBadge.tsx';

interface HeaderProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  onOpenSoundSettings: () => void;
  onOpenThemeCustomizer: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onOpenAboutDev: () => void;
  onOpenProgress: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onNavigate,
  onOpenSoundSettings,
  onOpenThemeCustomizer,
  onOpenAuth,
  onOpenAboutDev,
  onOpenProgress
}) => {
  const [user, setUser] = useState<User | null>(getCurrentUser());
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const handleStorageChange = () => {
      setUser(getCurrentUser());
    };
    window.addEventListener('upskillpro_storage_changed', handleStorageChange);
    return () => window.removeEventListener('upskillpro_storage_changed', handleStorageChange);
  }, []);

  const handleLogout = () => {
    setCurrentUser(null);
    setUser(null);
    setMenuOpen(false);
    onNavigate('home');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo & Tagline */}
        <div
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 cursor-pointer group"
          role="button"
          tabIndex={0}
          aria-label="Upskill Pro Home"
        >
          <div className="flex items-center gap-1.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 via-indigo-600 to-sky-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              UP
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                  UPSKILL <span className="text-amber-500">PRO</span>
                </span>
                <span className="text-amber-500 text-lg">★</span>
              </div>
              <span className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400 block -mt-1">
                Active Learn
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1.5">
          <button
            onClick={() => onNavigate('home')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              currentTab === 'home'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onNavigate('how_it_works')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              currentTab === 'how_it_works'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            How It Works
          </button>
          <button
            onClick={() => onNavigate('practice')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              currentTab === 'practice'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Practice Tests
          </button>
          <button
            onClick={() => onNavigate('plans')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              currentTab === 'plans'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Choose Plan
          </button>
          <button
            onClick={() => onNavigate('my_space')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              currentTab === 'my_space'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            My space
          </button>
          <button
            onClick={() => onNavigate('my_reports')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              currentTab === 'my_reports'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            My Reports
          </button>
          {user?.role === 'admin' && (
            <button
              onClick={() => onNavigate('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                currentTab === 'admin'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 hover:bg-amber-100'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Admin
            </button>
          )}
        </nav>

        {/* User Account & Actions Menu */}
        <div className="flex items-center gap-3">
          {user && user.role === 'candidate' && (
            <div className="hidden sm:block">
              <PlanRemainingTimeLiveBadge user={user} variant="header" />
            </div>
          )}

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                aria-expanded={menuOpen}
                aria-haspopup="true"
                aria-label="User profile menu"
              >
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-blue-600 bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-700 dark:text-slate-200">
                  {user.profilePhoto ? (
                    <img src={user.profilePhoto} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{user.name.charAt(0)}</span>
                  )}
                </div>
              </button>

              {/* Profile Dropdown matching Page 5 of template */}
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Signed in as</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                      <span className="inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 uppercase tracking-wider">
                        {user.role} {user.activePlanName ? `• ${user.activePlanName}` : ''}
                      </span>
                      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/80">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Live Plan Remaining Time</span>
                        <PlanRemainingTimeLiveBadge user={user} variant="badge" />
                      </div>
                    </div>

                    <div className="py-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                      <button
                        onClick={() => { setMenuOpen(false); onNavigate('my_space'); }}
                        className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-left transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-slate-500" />
                        <span>Profile & My Space</span>
                      </button>

                      <button
                        onClick={() => { setMenuOpen(false); onOpenProgress(); }}
                        className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-left text-blue-600 dark:text-blue-400 font-semibold transition-colors"
                      >
                        <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>Learn About Your Progress</span>
                      </button>

                      {user.role === 'admin' && (
                        <button
                          onClick={() => { setMenuOpen(false); onNavigate('admin'); }}
                          className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-left text-amber-700 dark:text-amber-400 font-semibold transition-colors"
                        >
                          <Shield className="w-4 h-4 text-amber-600" />
                          <span>Admin Panel</span>
                        </button>
                      )}

                      <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                      <button
                        onClick={() => { setMenuOpen(false); onNavigate('terms'); }}
                        className="w-full px-4 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-left text-slate-600 dark:text-slate-300 transition-colors"
                      >
                        <FileText className="w-4 h-4 text-slate-400" />
                        <span>Terms and Conditions</span>
                      </button>

                      <button
                        onClick={() => { setMenuOpen(false); onNavigate('privacy'); }}
                        className="w-full px-4 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-left text-slate-600 dark:text-slate-300 transition-colors"
                      >
                        <Lock className="w-4 h-4 text-slate-400" />
                        <span>Privacy Policy</span>
                      </button>

                      <button
                        onClick={() => { setMenuOpen(false); onOpenSoundSettings(); }}
                        className="w-full px-4 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-left text-slate-600 dark:text-slate-300 transition-colors"
                      >
                        <Volume2 className="w-4 h-4 text-slate-400" />
                        <span>Sound Settings</span>
                      </button>

                      <button
                        onClick={() => { setMenuOpen(false); onOpenThemeCustomizer(); }}
                        className="w-full px-4 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-left text-slate-600 dark:text-slate-300 transition-colors"
                      >
                        <Moon className="w-4 h-4 text-slate-400" />
                        <span>Theme Customizer</span>
                      </button>

                      <div className="my-1 border-t border-slate-100 dark:border-slate-700" />

                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 flex items-center gap-3 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left text-rose-600 dark:text-rose-400 font-medium transition-colors"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('signin')}
                className="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="px-4 py-1.5 rounded-lg text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20 transition-all flex items-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Account</span>
              </button>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            aria-label="Toggle mobile menu"
          >
            {mobileNavOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileNavOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-2 pb-6 space-y-1">
          <button
            onClick={() => { onNavigate('home'); setMobileNavOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Home
          </button>
          <button
            onClick={() => { onNavigate('how_it_works'); setMobileNavOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            How It Works
          </button>
          <button
            onClick={() => { onNavigate('practice'); setMobileNavOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Practice Tests
          </button>
          <button
            onClick={() => { onNavigate('plans'); setMobileNavOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Choose Plan to get START
          </button>
          <button
            onClick={() => { onNavigate('my_space'); setMobileNavOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            My space
          </button>
          <button
            onClick={() => { onNavigate('my_reports'); setMobileNavOpen(false); }}
            className="w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            My Reports
          </button>
          {user?.role === 'admin' && (
            <button
              onClick={() => { onNavigate('admin'); setMobileNavOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-base font-bold text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40"
            >
              Admin Panel
            </button>
          )}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              onClick={() => { onOpenSoundSettings(); setMobileNavOpen(false); }}
              className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5 py-1.5"
            >
              <Volume2 className="w-4 h-4" /> Sound Settings
            </button>
            <button
              onClick={() => { onOpenThemeCustomizer(); setMobileNavOpen(false); }}
              className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5 py-1.5"
            >
              <Moon className="w-4 h-4" /> Theme
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
