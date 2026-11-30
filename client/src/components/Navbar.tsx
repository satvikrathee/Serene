import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Sun, Moon, Menu, X, User as UserIcon, LogOut, ShieldCheck, HeartHandshake } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { APP_CONFIG } from '../config/appConfig';

interface NavbarProps {
  onOpenAccount: () => void;
  onOpenHelp: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAccount, onOpenHelp }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, promptAuthModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navLinks = [
    { label: 'Breathing', href: '#breathing' },
    { label: 'Mood', href: '#mood' },
    { label: 'Habits', href: '#habits' },
    { label: 'Journal', href: '#journal' },
    { label: 'Soundscape', href: '#soundscape' },
    { label: 'Understand Mind', href: '#mind' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-8 py-3.5 transition-all">
      <div className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/20 dark:border-white/10 bg-white/70 dark:bg-serene-surfaceDark/70 px-5 py-2.5 shadow-lg shadow-black/[0.03] backdrop-blur-xl">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-serene-lavender to-serene-teal text-slate-900 shadow-sm transition group-hover:scale-105">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="font-serif text-2xl font-medium tracking-tight text-slate-800 dark:text-slate-100">
            {APP_CONFIG.name}
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-300">
          {navLinks.map(link => (
            <a
              key={link.label}
              href={link.href}
              className="hover:text-serene-lavender transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Get Support Crisis Pill */}
          <button
            onClick={onOpenHelp}
            className="flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/10 dark:bg-rose-500/20 px-3.5 py-1.5 text-xs font-medium text-rose-500 dark:text-rose-400 hover:bg-rose-500/20 transition"
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Get Support</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/60 dark:border-white/10 bg-slate-100/50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700 transition"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Auth State Button or Avatar */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 rounded-full border border-serene-lavender/40 bg-serene-lavender/10 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 transition hover:bg-serene-lavender/20"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-serene-lavender text-slate-900 font-bold text-[10px]">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[80px] truncate">{user.name}</span>
              </button>

              <AnimatePresence>
                {userDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-48 rounded-2xl border border-white/20 dark:border-white/10 bg-white/95 dark:bg-serene-surfaceDark/95 p-1.5 shadow-xl backdrop-blur-xl z-50 text-xs"
                  >
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenAccount();
                      }}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <UserIcon className="h-3.5 w-3.5" />
                      <span>Account & Data</span>
                    </button>
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-left text-rose-500 hover:bg-rose-500/10 transition"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={() => promptAuthModal()}
              className="rounded-full bg-gradient-to-r from-serene-lavender to-serene-teal px-4 py-1.5 text-xs font-medium text-slate-900 shadow-sm hover:opacity-90 transition"
            >
              Sign In
            </button>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/60 dark:border-white/10 text-slate-700 dark:text-slate-200"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden mt-2 rounded-3xl border border-white/20 dark:border-white/10 bg-white/90 dark:bg-serene-surfaceDark/90 p-5 shadow-xl backdrop-blur-xl"
          >
            <nav className="flex flex-col gap-3 text-sm">
              {navLinks.map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1 text-slate-600 dark:text-slate-300 hover:text-serene-lavender"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800 flex flex-col gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenHelp();
                  }}
                  className="w-full text-left py-1 text-rose-500 font-medium"
                >
                  Crisis Support Lines (14416)
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
