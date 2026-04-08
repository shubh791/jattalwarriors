export default function AppFooter() {
  return (
    <footer
      className="hidden md:flex items-center justify-between px-5 py-2.5 text-xs text-slate-700 flex-shrink-0"
      style={{ borderTop: '1px solid rgba(255,255,255,0.04)', background: 'rgba(6,9,15,0.8)' }}
    >
      <span>© {new Date().getFullYear()} Jattal Warriors</span>
      <div className="flex items-center gap-4">
        <span className="text-slate-600">⚔️ Team Pannu  vs  👑 Team Gourav</span>
        <span className="flex items-center gap-1.5 text-green-700">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 pulse-dot" />
          Live
        </span>
      </div>
    </footer>
  );
}
