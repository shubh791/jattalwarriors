'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Users, Zap, X } from 'lucide-react';
import { getSocket } from '@/lib/socket';
import useChatStore from '@/lib/store/chatStore';
import useUserStore from '@/lib/store/userStore';
import ChatBox from '@/components/chat/ChatBox';
import TeamPanel from '@/components/teams/TeamPanel';

/* ── helpers ── */
function getTeamRoom(dbUser) {
  const name = dbUser?.team?.name?.toLowerCase() || '';
  if (name.includes('pannu')) return { id: 'team-pannu', label: 'Team Pannu', emoji: '⚔️', color: '#3b82f6' };
  if (name.includes('gourav')) return { id: 'team-gourav', label: 'Team Gourav', emoji: '👑', color: '#f97316' };
  return null;
}

/* ══════════════════════════════════════════
   Desktop Sidebar
══════════════════════════════════════════ */
function DesktopSidebar({ rooms, activeRoom, onRoomChange, unread, dbUser }) {
  return (
    <aside
      className="hidden md:flex flex-col w-56 flex-shrink-0"
      style={{
        background: 'linear-gradient(180deg, #060c1c 0%, #04080f 100%)',
        borderRight: '1px solid rgba(255,255,255,0.055)',
      }}
    >
      {/* Channel list */}
      <div className="flex-1 overflow-y-auto px-2.5 pt-5 pb-3">
        <p className="text-[10px] font-bold text-slate-700 uppercase tracking-[0.15em] px-2.5 mb-2">
          Channels
        </p>

        {rooms.map((room) => {
          const isActive = !!room.id && activeRoom === room.id;
          const count = (room.id && unread[room.id]) ?? 0;

          return (
            <button
              key={room.id ?? room.label}
              onClick={() => !room.locked && room.id && onRoomChange(room.id)}
              disabled={room.locked}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-0.5 text-left transition-colors duration-150 group relative overflow-hidden"
              style={{
                background: isActive ? `${room.color}12` : 'transparent',
                color: isActive ? room.color : room.locked ? '#2d3748' : '#6b7280',
                cursor: room.locked ? 'not-allowed' : 'pointer',
              }}
            >
              {/* Active indicator */}
              {isActive && (
                <motion.div
                  layoutId="desktopActiveRoom"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                  style={{ background: room.color }}
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
                />
              )}

              <span className="text-[17px] leading-none flex-shrink-0">{room.emoji}</span>

              <span
                className="flex-1 truncate text-[13px] font-semibold"
                style={{ color: isActive ? room.color : room.locked ? '#374151' : '#94a3b8' }}
              >
                {room.label}
              </span>

              {room.locked ? (
                <Lock size={11} className="flex-shrink-0 text-slate-700" />
              ) : count > 0 ? (
                <span
                  className="flex-shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none"
                  style={{ background: '#ef4444', color: '#fff' }}
                >
                  {count > 9 ? '9+' : count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* User card */}
      {dbUser && (
        <div
          className="px-3 py-3 flex-shrink-0"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
        >
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 select-none"
              style={{ background: dbUser.team?.color || '#374151' }}
            >
              {(dbUser.username || dbUser.email)?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-300 truncate leading-none">
                {dbUser.username || 'Warrior'}
              </p>
              <p
                className="text-[10px] truncate mt-0.5 leading-none"
                style={{ color: dbUser.team?.color || '#475569' }}
              >
                {dbUser.team?.name || 'No team'}
              </p>
            </div>
            <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
          </div>
        </div>
      )}
    </aside>
  );
}

/* ══════════════════════════════════════════
   Desktop Right Sidebar (no-team users)
══════════════════════════════════════════ */
function DesktopRightSidebar() {
  const { dbUser } = useUserStore();
  if (dbUser?.team) return null;
  return (
    <aside className="hidden lg:flex flex-col w-72 flex-shrink-0 p-5"
      style={{ borderLeft: '1px solid rgba(255,255,255,0.055)', background: '#04080f' }}>
      <div className="flex items-center gap-2 mb-4">
        <Zap size={16} className="text-amber-400" />
        <h2 className="text-white text-sm font-bold">Choose Your Team</h2>
      </div>
      <p className="text-slate-500 text-xs mb-4 leading-relaxed">
        Join a team to unlock your team chat room and represent your warriors.
      </p>
      <TeamPanel />
    </aside>
  );
}

/* ══════════════════════════════════════════
   Mobile Bottom Tab Bar
══════════════════════════════════════════ */
function MobileTabBar({ rooms, activeRoom, onRoomChange, showTeamPanel, onTeamPanelToggle, hasTeam, unread }) {
  return (
    <nav
      className="md:hidden flex-shrink-0 flex items-stretch"
      style={{
        height: 56,
        background: 'rgba(5,8,18,0.98)',
        borderTop: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
      }}
    >
      {rooms.map((room) => {
        const isActive = !showTeamPanel && activeRoom === room.id;
        const count = unread[room.id] ?? 0;

        return (
          <button
            key={room.id}
            onClick={() => {
              if (room.locked) {
                onTeamPanelToggle(true);
                return;
              }
              onTeamPanelToggle(false);
              onRoomChange(room.id);
            }}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 relative transition-colors active:opacity-70"
            style={{ touchAction: 'manipulation' }}
          >
            {isActive && (
              <motion.div
                layoutId="mobileActiveTab"
                className="absolute top-0 left-[22%] right-[22%] h-[2px] rounded-b-full"
                style={{ background: room.color }}
                transition={{ type: 'spring', bounce: 0.25, duration: 0.3 }}
              />
            )}

            <div className="relative">
              <span className="text-[20px] leading-none">{room.emoji}</span>
              {count > 0 && !isActive && (
                <span
                  className="absolute -top-1 -right-2 text-[9px] font-bold px-1 rounded-full min-w-[14px] text-center leading-[14px]"
                  style={{ background: '#ef4444', color: '#fff' }}
                >
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </div>

            <span
              className="text-[10px] font-semibold tracking-wide leading-none"
              style={{ color: isActive ? room.color : '#475569' }}
            >
              {room.label}
            </span>
          </button>
        );
      })}

      {/* Join Team tab — only for users without a team */}
      {!hasTeam && (
        <button
          onClick={() => onTeamPanelToggle(!showTeamPanel)}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 relative active:opacity-70"
          style={{ touchAction: 'manipulation' }}
        >
          {showTeamPanel && (
            <motion.div
              layoutId="mobileActiveTab"
              className="absolute top-0 left-[22%] right-[22%] h-[2px] rounded-b-full"
              style={{ background: '#f59e0b' }}
              transition={{ type: 'spring', bounce: 0.25, duration: 0.3 }}
            />
          )}
          <span className="text-[20px] leading-none">⚡</span>
          <span
            className="text-[10px] font-semibold tracking-wide leading-none"
            style={{ color: showTeamPanel ? '#f59e0b' : '#475569' }}
          >
            Join
          </span>
        </button>
      )}
    </nav>
  );
}

/* ══════════════════════════════════════════
   Mobile Team Panel (full-screen overlay)
══════════════════════════════════════════ */
function MobileTeamOverlay({ onClose }) {
  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto" style={{ background: '#04080f' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4 flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
      >
        <div className="flex items-center gap-2">
          <Zap size={18} className="text-amber-400" />
          <h2 className="text-white font-bold text-lg font-teko tracking-wide">CHOOSE YOUR TEAM</h2>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-white transition-colors"
          style={{ background: 'rgba(255,255,255,0.06)' }}
        >
          <X size={16} />
        </button>
      </div>

      <div className="p-5">
        <p className="text-slate-400 text-sm mb-5 leading-relaxed">
          Pick your side. Once you join, you unlock your team's private chat room and can represent your warriors.
        </p>
        <TeamPanel />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Main HomePage
══════════════════════════════════════════ */
export default function HomePage() {
  const { dbUser } = useUserStore();
  const { setRoom } = useChatStore();

  const teamRoom = getTeamRoom(dbUser);
  const hasTeam = !!dbUser?.team;

  // Build rooms list
  const rooms = [
    { id: 'general', label: 'General', emoji: '#️⃣', color: '#f59e0b', locked: false },
    ...(teamRoom
      ? [{ ...teamRoom, locked: false }]
      : [{ id: null, label: 'Team', emoji: '🏏', color: '#64748b', locked: true }]),
  ];

  const [activeRoom, setActiveRoom] = useState('general');
  const [showMobileTeam, setShowMobileTeam] = useState(false);

  const [unread, setUnread] = useState({
    general: 0,
    'team-pannu': 0,
    'team-gourav': 0,
  });

  const accentMap = {
    general: '#f59e0b',
    'team-pannu': '#3b82f6',
    'team-gourav': '#f97316',
  };

  function switchRoom(roomId) {
    if (!roomId || roomId === activeRoom) return;
    setActiveRoom(roomId);
    setRoom(roomId);
    setUnread((prev) => ({ ...prev, [roomId]: 0 }));
  }

  /* ── Socket: room subscription ── */
  useEffect(() => {
    const socket = getSocket();
    const syncRooms = () => {
      if (!socket.connected) return;
      const r = ['general'];
      if (teamRoom?.id) r.push(teamRoom.id);
      socket.emit('sync-chat-rooms', r);
    };
    if (!socket.connected) socket.connect();
    syncRooms();
    socket.on('connect', syncRooms);
    return () => socket.off('connect', syncRooms);
  }, [teamRoom?.id]);

  /* ── Socket: unread badge ── */
  useEffect(() => {
    const socket = getSocket();
    const onMsg = (msg) => {
      const roomName = msg.room?.name;
      if (!roomName || !dbUser?.id) return;
      if (msg.user?.id === dbUser.id) return;
      if (activeRoom === roomName && !showMobileTeam) return;
      setUnread((prev) => ({ ...prev, [roomName]: (prev[roomName] ?? 0) + 1 }));
    };
    socket.on('receive-message', onMsg);
    return () => socket.off('receive-message', onMsg);
  }, [activeRoom, showMobileTeam, dbUser?.id]);

  /* ── Reset unread when switching rooms ── */
  useEffect(() => {
    setUnread((prev) => ({ ...prev, [activeRoom]: 0 }));
  }, [activeRoom]);

  const activeRoomMeta = rooms.find((r) => r.id === activeRoom) || rooms[0];

  return (
    <div className="h-full flex flex-col">
      {/* ── Content row ── */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Desktop sidebar */}
        <DesktopSidebar
          rooms={rooms}
          activeRoom={activeRoom}
          onRoomChange={switchRoom}
          unread={unread}
          dbUser={dbUser}
        />

        {/* Center: chat area + mobile team panel overlay */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
          {/* ChatBox always rendered */}
          <div className="flex-1 min-h-0">
            <ChatBox
              key={activeRoom}
              roomId={activeRoom}
              accentColor={accentMap[activeRoom] || '#f59e0b'}
              roomLabel={activeRoomMeta?.label}
              roomEmoji={activeRoomMeta?.emoji}
            />
          </div>

          {/* Mobile-only team panel — absolute overlay, hidden on desktop */}
          <AnimatePresence>
            {showMobileTeam && (
              <motion.div
                key="team-panel"
                className="absolute inset-0 md:hidden flex flex-col"
                style={{ background: '#04080f', zIndex: 20 }}
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 28 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <MobileTeamOverlay onClose={() => setShowMobileTeam(false)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Desktop right sidebar */}
        <DesktopRightSidebar />
      </div>

      {/* ── Mobile bottom tab bar ── */}
      <MobileTabBar
        rooms={rooms.filter((r) => r.id)}
        activeRoom={activeRoom}
        onRoomChange={switchRoom}
        showTeamPanel={showMobileTeam}
        onTeamPanelToggle={setShowMobileTeam}
        hasTeam={hasTeam}
        unread={unread}
      />
    </div>
  );
}
