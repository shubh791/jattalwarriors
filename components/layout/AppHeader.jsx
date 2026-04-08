'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { Home, MessageCircle, Users, Zap } from 'lucide-react';
import NotificationBell from './NotificationBell';

const NAV = [
  { label: 'Home',  href: '/home', icon: Home },
  { label: 'Teams', href: '/teams', icon: Users },
];

export default function AppHeader() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop / tablet header */}
      <header
        className="sticky top-0 z-40 h-14 flex-shrink-0"
        style={{
          background: 'rgba(6,9,15,0.95)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Gold top accent */}
        <div
          className="h-0.5 w-full absolute top-0 left-0"
          style={{ background: 'linear-gradient(90deg, #f59e0b, #10b981, #f97316)' }}
        />

        <div className="h-full max-w-7xl mx-auto px-4 flex items-center justify-between">
          {/* Logo */}
          <Link href="/home" className="flex items-center gap-2 group">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
            >
              <Zap size={14} color="#0a0f1e" fill="#0a0f1e" />
            </div>
            <span className="font-teko text-lg font-bold text-white group-hover:text-amber-400 transition-colors hidden sm:block">
              JATTAL WARRIORS
            </span>
            <span className="font-teko text-lg font-bold text-white group-hover:text-amber-400 transition-colors sm:hidden">
              JW
            </span>
          </Link>

          {/* Center nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="relative px-4 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5"
                  style={{ color: active ? '#f59e0b' : '#64748b' }}
                >
                  {active && (
                    <motion.div
                      layoutId="appNav"
                      className="absolute inset-0 rounded-lg"
                      style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                    />
                  )}
                  <item.icon size={14} className="relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: team badge + bell + avatar */}
          <div className="flex items-center gap-2">
            <NotificationBell />
            <UserButton
              appearance={{ elements: { avatarBox: 'w-8 h-8 ring-1 ring-amber-500/30' } }}
            />
          </div>
        </div>
      </header>

    </>
  );
}
