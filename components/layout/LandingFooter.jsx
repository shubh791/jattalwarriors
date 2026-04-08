import Link from 'next/link';
import { Zap, Globe, Send, Camera } from 'lucide-react';

const LINKS = {
  Product: ['Features', 'Teams', 'Live Chat', 'Notifications'],
  Community: ['Discord', 'Twitter', 'Instagram', 'Blog'],
  Support: ['FAQ', 'Contact', 'Privacy', 'Terms'],
};

export default function LandingFooter() {
  return (
    <footer
      style={{
        background: 'linear-gradient(to top, #020508, #04080f)',
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4 group w-fit">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
              >
                <Zap size={18} color="#0a0f1e" fill="#0a0f1e" />
              </div>
              <span className="font-teko text-2xl font-bold text-white group-hover:text-amber-400 transition-colors">
                JATTAL WARRIORS
              </span>
            </Link>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
              The ultimate real-time cricket fan battle arena. Pick your side,
              chat live, and prove your loyalty match by match.
            </p>

            <div className="flex items-center gap-3 mt-6">
              {[Send, Camera, Globe].map((Icon, i) => (
                <button
                  key={i}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-white transition-all duration-200 hover:bg-white/8"
                  style={{ border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <Icon size={16} />
                </button>
              ))}
            </div>

            {/* Live badge */}
            <div className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-green-400"
              style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" />
              All systems live
            </div>
          </div>

          {/* Links */}
          {Object.entries(LINKS).map(([section, items]) => (
            <div key={section}>
              <h4 className="text-white font-semibold text-sm mb-4 tracking-wide">{section}</h4>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item}>
                    <Link
                      href="#"
                      className="text-slate-500 hover:text-slate-300 text-sm transition-colors"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Team battle ticker */}
      <div
        className="border-t border-white/5 py-3 overflow-hidden"
        style={{ background: 'rgba(245,158,11,0.03)' }}
      >
        <div className="flex whitespace-nowrap ticker-track">
          {Array(6).fill(null).map((_, i) => (
            <span key={i} className="mx-6 text-xs text-slate-600 flex items-center gap-4">
              <span style={{ color: '#3b82f6' }}>⚔️ Team Pannu</span>
              <span className="text-amber-500/50 font-bold">VS</span>
              <span style={{ color: '#f97316' }}>👑 Team Gourav</span>
              <span className="text-slate-700 mx-2">·</span>
              <span>Real-time Cricket Fan Chat</span>
              <span className="text-slate-700 mx-2">·</span>
              <span className="text-green-500">🟢 LIVE</span>
            </span>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className="border-t border-white/5 py-5"
        style={{ background: 'rgba(0,0,0,0.3)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <span>© {new Date().getFullYear()} Jattal Warriors. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link href="#" className="hover:text-slate-400 transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-slate-400 transition-colors">Terms</Link>
            <span className="flex items-center gap-1.5 text-green-600">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 pulse-dot" />
              Live
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
