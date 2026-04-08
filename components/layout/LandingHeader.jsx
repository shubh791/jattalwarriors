'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { SignInButton, SignUpButton, useAuth } from '@clerk/nextjs';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Zap } from 'lucide-react';

export default function LandingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isSignedIn } = useAuth();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled
          ? 'rgba(4,8,15,0.92)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(245,158,11,0.15)' : '1px solid transparent',
      }}
    >
      {/* Gold top accent line */}
      <div
        className="h-0.5 w-full"
        style={{ background: 'linear-gradient(90deg, transparent, #f59e0b, #10b981, transparent)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
          >
            <Zap size={16} color="#0a0f1e" fill="#0a0f1e" />
          </div>
          <span className="font-teko text-xl font-bold tracking-wide text-white group-hover:text-amber-400 transition-colors">
            JATTAL WARRIORS
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-2">
          <Link
            href="#features"
            className="px-4 py-2 text-slate-400 hover:text-white text-sm font-medium transition-colors"
          >
            Features
          </Link>
          <Link
            href="#teams"
            className="px-4 py-2 text-slate-400 hover:text-white text-sm font-medium transition-colors"
          >
            Teams
          </Link>
          <div className="w-px h-5 bg-white/10 mx-1" />
          {isSignedIn ? (
            <Link
              href="/home"
              className="btn-gold text-sm px-5 py-2"
            >
              Go to App →
            </Link>
          ) : (
            <>
              <SignInButton mode="modal">
                <button className="px-5 py-2 rounded-lg border border-white/15 text-slate-300 text-sm font-semibold hover:border-amber-500/50 hover:text-amber-400 transition-all duration-200">
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="btn-gold text-sm px-5 py-2">
                  Join Now →
                </button>
              </SignUpButton>
            </>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden"
            style={{ background: 'rgba(4,8,15,0.97)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="flex flex-col gap-3 px-4 py-5">
              <Link
                href="#features"
                className="text-slate-400 hover:text-white text-sm font-medium py-2"
                onClick={() => setMobileOpen(false)}
              >
                Features
              </Link>
              <Link
                href="#teams"
                className="text-slate-400 hover:text-white text-sm font-medium py-2"
                onClick={() => setMobileOpen(false)}
              >
                Teams
              </Link>
              <div className="h-px bg-white/10 my-1" />
              {isSignedIn ? (
                <Link
                  href="/home"
                  className="w-full btn-gold text-sm text-center"
                  onClick={() => setMobileOpen(false)}
                >
                  Go to App →
                </Link>
              ) : (
                <>
                  <SignInButton mode="modal">
                    <button
                      className="w-full px-5 py-2.5 rounded-lg border border-white/15 text-slate-300 text-sm font-semibold text-left"
                      onClick={() => setMobileOpen(false)}
                    >
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button
                      className="w-full btn-gold text-sm"
                      onClick={() => setMobileOpen(false)}
                    >
                      Join the Battle →
                    </button>
                  </SignUpButton>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
