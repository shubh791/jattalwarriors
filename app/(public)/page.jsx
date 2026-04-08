'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SignUpButton, SignInButton, useAuth } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { MessageCircle, Bell, Users, Zap, Shield, Trophy } from 'lucide-react';

/* ─── Demo messages ─── */
const DEMO_MESSAGES = [
  { id: 1, user: 'Pannu Fan', team: 'Team Pannu', color: '#3b82f6', text: '⚔️ Team Pannu on FIRE today! Unstoppable batting!', side: 'left' },
  { id: 2, user: 'Gourav Rider', team: 'Team Gourav', color: '#f97316', text: '👑 Team Gourav coming back strong! Watch this!', side: 'right' },
  { id: 3, user: 'Asad K', team: 'Team Pannu', color: '#3b82f6', text: 'SIX! Did you see that cover drive?? 🏏🔥', side: 'left' },
  { id: 4, user: 'Rahul G', team: 'Team Gourav', color: '#f97316', text: 'Our bowlers will clean sweep next over 💪', side: 'right' },
  { id: 5, user: 'Zara', team: 'Team Pannu', color: '#3b82f6', text: '50-run partnership! Blue army RISE! ⚔️⚔️', side: 'left' },
];

const STATS = [
  { value: '2K+', label: 'Warriors Online' },
  { value: '50K+', label: 'Messages Sent' },
  { value: '2', label: 'Rival Teams' },
  { value: '100%', label: 'Live & Real-time' },
];

const FEATURES = [
  {
    icon: MessageCircle,
    title: 'Real-Time Chat',
    desc: 'Zero-lag messages via Socket.io. Every six, wicket, and boundary — reacted to instantly.',
    color: '#3b82f6',
  },
  {
    icon: Shield,
    title: 'Team Loyalty',
    desc: 'Pick Team Pannu or Team Gourav. Your badge, your identity, your side — forever.',
    color: '#f59e0b',
  },
  {
    icon: Bell,
    title: 'Live Notifications',
    desc: 'Playing XI drops, match events, big wickets — pushed straight to your bell.',
    color: '#10b981',
  },
  {
    icon: Trophy,
    title: 'Fan Standings',
    desc: 'See which team has the most loyal warriors. The numbers don\'t lie.',
    color: '#f97316',
  },
  {
    icon: Users,
    title: 'Team Rooms',
    desc: 'Private team chat rooms, plus the open General war zone for all fans.',
    color: '#8b5cf6',
  },
  {
    icon: Zap,
    title: 'Instant Access',
    desc: 'Sign up in 10 seconds, pick your team, and you\'re in the battle.',
    color: '#ec4899',
  },
];

/* ─── Animated counter ─── */
function AnimatedStat({ value, label }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="text-center"
    >
      <div className="font-teko text-4xl md:text-5xl font-bold shimmer-text mb-1">{value}</div>
      <div className="text-slate-500 text-xs uppercase tracking-widest">{label}</div>
    </motion.div>
  );
}

/* ─── Teams Section ─── */
function BattleSection({ isSignedIn }) {
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    fetch('/api/teams').then((r) => r.json()).then(setTeams).catch(() => {});
  }, []);

  const fallback = [
    { id: '1', name: 'Team Pannu', emoji: '⚔️', color: '#3b82f6', _count: { users: 0 } },
    { id: '2', name: 'Team Gourav', emoji: '👑', color: '#f97316', _count: { users: 0 } },
  ];
  const display = teams.length >= 2 ? teams : fallback;

  return (
    <section id="teams" className="py-28 px-4 relative">
      {/* Section bg glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(245,158,11,0.04) 0%, transparent 70%)' }}
      />

      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4 uppercase tracking-widest"
            style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b' }}
          >
            Choose Your Side
          </div>
          <h2 className="font-teko text-5xl md:text-7xl font-bold text-white leading-none">
            THE ULTIMATE <span className="gradient-text">RIVALRY</span>
          </h2>
          <p className="text-slate-500 mt-4 max-w-md mx-auto">
            Two teams. One arena. No neutral ground. Which side are you on?
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 md:gap-6 items-center">
          {display.slice(0, 2).map((team, i) => (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, x: i === 0 ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 * i }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="relative rounded-3xl overflow-hidden cursor-pointer group"
              style={{ border: `1px solid ${team.color}25` }}
            >
              {/* Background */}
              <div
                className="absolute inset-0 transition-opacity duration-500 opacity-0 group-hover:opacity-100"
                style={{ background: `radial-gradient(ellipse at 50% 0%, ${team.color}18, transparent 70%)` }}
              />

              {/* Top color bar */}
              <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${team.color}, ${team.color}80)` }} />

              <div className="relative p-8 text-center" style={{ background: 'rgba(10,17,32,0.9)' }}>
                {/* Emoji */}
                <div className="text-7xl mb-4 float" style={{ animationDelay: `${i * 0.5}s` }}>
                  {team.emoji}
                </div>

                <h3 className="font-teko text-4xl font-bold mb-1" style={{ color: team.color }}>
                  {team.name}
                </h3>

                <div className="flex items-center justify-center gap-1 mb-6">
                  <Users size={12} className="text-slate-500" />
                  <span className="text-slate-500 text-xs">
                    {team._count?.users || 0} warriors
                  </span>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 gap-2 mb-6">
                  {['Fan Base', 'Messages'].map((label, j) => (
                    <div key={label} className="rounded-xl py-2 px-3"
                      style={{ background: `${team.color}0f`, border: `1px solid ${team.color}20` }}
                    >
                      <div className="font-teko text-xl font-bold" style={{ color: team.color }}>
                        {j === 0 ? (team._count?.users || '0') : '∞'}
                      </div>
                      <div className="text-slate-600 text-xs">{label}</div>
                    </div>
                  ))}
                </div>

                {isSignedIn ? (
                  <Link
                    href="/home"
                    className="w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 group-hover:shadow-lg flex items-center justify-center"
                    style={{
                      background: `linear-gradient(135deg, ${team.color}, ${team.color}cc)`,
                      color: '#fff',
                      boxShadow: `0 4px 20px ${team.color}30`,
                    }}
                  >
                    Go to App →
                  </Link>
                ) : (
                  <SignUpButton mode="modal">
                    <button
                      className="w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 group-hover:shadow-lg"
                      style={{
                        background: `linear-gradient(135deg, ${team.color}, ${team.color}cc)`,
                        color: '#fff',
                        boxShadow: `0 4px 20px ${team.color}30`,
                      }}
                    >
                      Join {team.name} →
                    </button>
                  </SignUpButton>
                )}
              </div>
            </motion.div>
          ))}

          {/* VS divider */}
          <div className="flex items-center justify-center py-4 md:py-0">
            <div className="relative">
              <div className="font-teko text-6xl md:text-7xl font-bold text-transparent"
                style={{ WebkitTextStroke: '2px rgba(245,158,11,0.4)' }}
              >
                VS
              </div>
              <div className="absolute inset-0 font-teko text-6xl md:text-7xl font-bold text-amber-500/20 blur-xl">
                VS
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Live Chat Demo ─── */
function ChatDemo() {
  const [count, setCount] = useState(1);

  useEffect(() => {
    const t = setInterval(() => setCount((c) => c >= DEMO_MESSAGES.length ? 1 : c + 1), 2800);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="py-28 px-4 relative">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(16,185,129,0.04) 0%, transparent 70%)' }}
      />
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4 uppercase tracking-widest"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981' }}
          >
            Live Preview
          </div>
          <h2 className="font-teko text-5xl md:text-6xl font-bold text-white leading-none">
            FEEL THE <span className="gradient-text">BATTLE</span>
          </h2>
          <p className="text-slate-500 mt-4">Real messages. Real energy. Real-time.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-8 items-center">
          {/* Phone mockup */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative mx-auto"
            style={{ maxWidth: 300 }}
          >
            {/* Phone frame */}
            <div
              className="relative rounded-[2.5rem] overflow-hidden"
              style={{
                background: '#0a1120',
                border: '2px solid rgba(255,255,255,0.12)',
                boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 40px rgba(245,158,11,0.1)',
                padding: '12px',
              }}
            >
              {/* Notch */}
              <div className="w-20 h-5 mx-auto rounded-full mb-3" style={{ background: '#020508' }} />

              {/* Chat header */}
              <div className="flex items-center gap-2 px-3 pb-3 mb-2"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
              >
                <span className="w-2 h-2 rounded-full bg-green-400 pulse-dot" />
                <span className="text-xs text-slate-400 font-medium">#general · LIVE</span>
              </div>

              {/* Messages */}
              <div className="space-y-3 min-h-[260px] px-1">
                {DEMO_MESSAGES.slice(0, count).map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-2 ${msg.side === 'right' ? 'flex-row-reverse' : ''}`}
                  >
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background: msg.color }}
                    >
                      {msg.user[0]}
                    </div>
                    <div
                      className="rounded-2xl px-3 py-1.5 text-xs max-w-[75%]"
                      style={
                        msg.side === 'right'
                          ? { background: '#f59e0b', color: '#0a0f1e', fontWeight: 600 }
                          : { background: '#161f33', color: '#e2e8f0' }
                      }
                    >
                      <div className="text-[9px] opacity-60 mb-0.5">{msg.user}</div>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Input bar */}
              <div className="mt-3 flex items-center gap-2 px-2 py-2 rounded-xl"
                style={{ background: '#161f33' }}
              >
                <span className="text-[10px] text-slate-600 flex-1">Type your battle cry…</span>
                <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: '#f59e0b' }}>
                  <Zap size={10} color="#0a0f1e" />
                </div>
              </div>
            </div>

            {/* Glow under phone */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-40 h-10 rounded-full blur-2xl opacity-40"
              style={{ background: '#f59e0b' }}
            />
          </motion.div>

          {/* Features list */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            {[
              { emoji: '⚡', label: 'Zero-lag delivery', desc: 'Socket.io pushes messages in under 50ms' },
              { emoji: '🏏', label: 'Match-synced rooms', desc: 'Team rooms + general war zone open all day' },
              { emoji: '👥', label: 'Fan identity', desc: 'Your avatar, team badge, and color on every message' },
              { emoji: '🔔', label: 'Smart notifications', desc: 'XI announcements and match events pushed live' },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/3 transition-colors group"
                style={{ border: '1px solid rgba(255,255,255,0.05)' }}
              >
                <span className="text-2xl">{item.emoji}</span>
                <div>
                  <div className="font-semibold text-white text-sm group-hover:text-amber-400 transition-colors">{item.label}</div>
                  <div className="text-slate-500 text-xs mt-0.5">{item.desc}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ─── Main landing page ─── */
export default function LandingPage() {
  const { isSignedIn } = useAuth();
  return (
    <div style={{ background: '#04080f' }}>
      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 pt-20 overflow-hidden bg-grid">
        {/* Radial spotlight */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full opacity-25"
            style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.3) 0%, transparent 70%)', filter: 'blur(60px)' }}
          />
          <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.6) 0%, transparent 70%)', filter: 'blur(60px)' }}
          />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, rgba(249,115,22,0.6) 0%, transparent 70%)', filter: 'blur(60px)' }}
          />
        </div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 max-w-4xl mx-auto"
        >
          {/* Live badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-sm font-medium mb-10"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8' }}
          >
            <span className="w-2 h-2 rounded-full bg-green-400 pulse-dot" />
            Live matches · Real-time battles · Fan wars
          </div>

          {/* Headline */}
          <h1 className="font-teko leading-none mb-2">
            <span
              className="block text-[56px] sm:text-[80px] md:text-[120px] lg:text-[160px] font-bold"
              style={{
                background: 'linear-gradient(180deg, #ffffff 40%, rgba(255,255,255,0.4) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              JATTAL
            </span>
            <span className="block text-[56px] sm:text-[80px] md:text-[120px] lg:text-[160px] font-bold shimmer-text">
              WARRIORS
            </span>
          </h1>

          {/* Teams teaser */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-4 mb-8">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
              style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)', color: '#60a5fa' }}
            >
              ⚔️ Team Pannu
            </div>
            <div className="font-teko text-xl font-bold text-slate-600">VS</div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
              style={{ background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.25)', color: '#fb923c' }}
            >
              👑 Team Gourav
            </div>
          </div>

          <p className="text-slate-400 text-lg md:text-xl max-w-lg mx-auto mb-10 leading-relaxed">
            Real-time cricket fan chat. <strong className="text-white">Pick your team.</strong> Battle it out.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {isSignedIn ? (
              <Link href="/home" className="btn-gold btn-glow-pulse text-base px-9 py-3.5 rounded-xl font-bold">
                ⚡ Go to App
              </Link>
            ) : (
              <SignUpButton mode="modal">
                <button className="btn-gold btn-glow-pulse text-base px-9 py-3.5 rounded-xl font-bold">
                  ⚡ Join the Battle
                </button>
              </SignUpButton>
            )}
            <Link
              href="#teams"
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-slate-300 text-base font-semibold hover:text-white transition-colors"
              style={{ border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.03)' }}
            >
              Choose Your Team
            </Link>
          </div>

          {/* Bouncing ball */}
          <div className="mt-16 text-5xl cricket-bounce select-none">🏏</div>
        </motion.div>
      </section>

      {/* ── STATS BAR ── */}
      <section
        className="py-10 px-4"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}
      >
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/5">
          {STATS.map((s) => <AnimatedStat key={s.label} {...s} />)}
        </div>
      </section>

      {/* ── BATTLE SECTION ── */}
      <BattleSection isSignedIn={isSignedIn} />

      {/* ── FEATURES GRID ── */}
      <section id="features" className="py-28 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4 uppercase tracking-widest"
              style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', color: '#a78bfa' }}
            >
              Built for fans
            </div>
            <h2 className="font-teko text-5xl md:text-6xl font-bold text-white leading-none">
              EVERYTHING YOU NEED TO <span className="gradient-text">WIN</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -4 }}
                  className="p-6 rounded-2xl group transition-all duration-300"
                  style={{
                    background: 'rgba(10,17,32,0.8)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${feat.color}40`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                    style={{ background: `${feat.color}15`, border: `1px solid ${feat.color}25` }}
                  >
                    <Icon size={20} style={{ color: feat.color }} />
                  </div>
                  <h3 className="font-semibold text-white text-base mb-2">{feat.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{feat.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CHAT DEMO ── */}
      <ChatDemo />

      {/* ── FINAL CTA ── */}
      <section className="py-28 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center relative overflow-hidden rounded-3xl py-14 sm:py-20 px-5 sm:px-8"
          style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(16,185,129,0.08) 50%, rgba(249,115,22,0.1) 100%)',
            border: '1px solid rgba(245,158,11,0.25)',
          }}
        >
          {/* Bg blur circles */}
          <div className="absolute top-0 left-0 w-64 h-64 rounded-full opacity-20 -translate-x-1/2 -translate-y-1/2"
            style={{ background: '#3b82f6', filter: 'blur(80px)' }}
          />
          <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full opacity-20 translate-x-1/2 translate-y-1/2"
            style={{ background: '#f97316', filter: 'blur(80px)' }}
          />

          <div className="relative z-10">
            <div className="text-5xl mb-6">🏆</div>
            <h2 className="font-teko text-5xl sm:text-6xl md:text-8xl font-bold text-white leading-none mb-4">
              PICK YOUR <span className="gradient-text">SIDE</span>
            </h2>
            <p className="text-slate-400 text-lg mb-10 max-w-sm mx-auto">
              The battle is live. Your team needs you. Sign up and represent.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isSignedIn ? (
                <Link href="/home" className="btn-gold text-lg px-10 py-4 rounded-xl font-bold">
                  Enter the Arena →
                </Link>
              ) : (
                <>
                  <SignUpButton mode="modal">
                    <button className="btn-gold text-lg px-10 py-4 rounded-xl font-bold">
                      Sign Up Free — It's War 🔥
                    </button>
                  </SignUpButton>
                  <SignInButton mode="modal">
                    <button
                      className="px-8 py-4 rounded-xl text-slate-300 font-semibold text-base hover:text-white transition-colors"
                      style={{ border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.04)' }}
                    >
                      Already a Warrior? →
                    </button>
                  </SignInButton>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
