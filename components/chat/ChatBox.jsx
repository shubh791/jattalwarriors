'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { Send, Pencil, Check, X, ChevronDown } from 'lucide-react';
import { format, isToday, isYesterday, isSameDay } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { getSocket } from '@/lib/socket';
import useChatStore from '@/lib/store/chatStore';
import useUserStore from '@/lib/store/userStore';

const EDIT_WINDOW_MS = 30 * 60 * 1000;
const TYPING_DEBOUNCE_MS = 2500;

function canEditMessage(msg, dbUserId) {
  if (!dbUserId || String(msg.id).startsWith('opt-')) return false;
  if (msg.user?.id !== dbUserId) return false;
  try {
    return Date.now() - new Date(msg.createdAt).getTime() <= EDIT_WINDOW_MS;
  } catch {
    return false;
  }
}

function formatTime(dateStr) {
  try {
    return format(new Date(dateStr), 'hh:mm a');
  } catch {
    return '';
  }
}

/* ── Date separator ── */
function DateSeparator({ date }) {
  let label;
  if (isToday(date)) label = 'Today';
  else if (isYesterday(date)) label = 'Yesterday';
  else label = format(date, 'MMMM d, yyyy');

  return (
    <div className="flex items-center gap-3 my-5 select-none">
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
      <span className="text-[11px] font-semibold text-slate-500 px-2 tracking-wide">{label}</span>
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
    </div>
  );
}

/* ── Typing indicator ── */
function TypingIndicator({ names }) {
  if (!names.length) return null;

  const label =
    names.length === 1
      ? `${names[0]} is typing`
      : names.length === 2
      ? `${names[0]} and ${names[1]} are typing`
      : 'Several people are typing';

  return (
    <motion.div
      key="typing"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.18 }}
      className="flex items-center gap-2.5 px-4 pb-2 select-none"
    >
      <div className="flex items-center gap-0.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="block w-1.5 h-1.5 rounded-full bg-slate-500"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
      <span className="text-xs text-slate-500 italic">{label}…</span>
    </motion.div>
  );
}

/* ── Avatar ── */
function Avatar({ name, color, imageUrl, size = 32 }) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        width={size}
        height={size}
        className="rounded-full object-cover flex-shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="rounded-full flex items-center justify-center font-bold flex-shrink-0 text-white select-none"
      style={{
        width: size,
        height: size,
        background: color || '#374151',
        fontSize: size * 0.38,
      }}
    >
      {name?.[0]?.toUpperCase() || '?'}
    </div>
  );
}

/* ── Team badge ── */
function TeamBadge({ name, color }) {
  if (!name) return null;
  return (
    <span
      className="text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wide"
      style={{ background: `${color}20`, color, border: `1px solid ${color}30` }}
    >
      {name}
    </span>
  );
}

/* ── Message bubble ── */
function MessageBubble({ msg, isOwn, showHeader, accentColor, onEditClick, canEdit }) {
  const teamColor = msg.user?.team?.color || '#64748b';
  const name = msg.user?.username || msg.user?.email?.split('@')[0] || 'Warrior';
  const isOpt = String(msg.id).startsWith('opt-');
  const timeLabel = formatTime(msg.createdAt);

  const bubbleBase = 'px-4 py-3 rounded-2xl text-[15px] leading-relaxed break-words relative';

  if (isOwn) {
    return (
      <div className={`flex flex-col items-end ${showHeader ? 'mt-4' : 'mt-0.5'}`}>
        {showHeader && (
          <div className="flex items-center gap-2 pr-10 mb-1">
            <TeamBadge name={msg.user?.team?.name} color={teamColor} />
            <span className="text-xs font-semibold text-slate-300">{name}</span>
          </div>
        )}
        <div className="flex items-end gap-2 max-w-[85%] sm:max-w-[68%]">
          <div className="flex flex-col items-end gap-0.5 flex-1 min-w-0">
            <div
              className={bubbleBase + ' rounded-br-sm text-white w-full'}
              style={{
                background: `linear-gradient(135deg, ${accentColor}ee, ${accentColor}bb)`,
                boxShadow: `0 4px 20px ${accentColor}30`,
                opacity: isOpt ? 0.7 : 1,
              }}
            >
              <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
              <div className="flex items-center justify-end gap-1 mt-1.5">
                {msg.editedAt && (
                  <span className="text-[9px] text-white/50 italic">edited</span>
                )}
                <span className="text-[10px] text-white/60">{timeLabel}</span>
              </div>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={onEditClick}
                className="flex items-center gap-1 text-[10px] font-medium text-slate-600 hover:text-amber-400 transition-colors"
              >
                <Pencil size={9} />
                Edit
              </button>
            )}
          </div>
          {showHeader ? (
            <Avatar name={name} color={teamColor} imageUrl={msg.user?.imageUrl} size={30} />
          ) : (
            <div style={{ width: 30, flexShrink: 0 }} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-start ${showHeader ? 'mt-4' : 'mt-0.5'}`}>
      {showHeader && (
        <div className="flex items-center gap-2 pl-10 mb-1">
          <span className="text-xs font-semibold text-slate-200">{name}</span>
          <TeamBadge name={msg.user?.team?.name} color={teamColor} />
        </div>
      )}
      <div className="flex items-end gap-2 max-w-[85%] sm:max-w-[68%]">
        {showHeader ? (
          <Avatar name={name} color={teamColor} imageUrl={msg.user?.imageUrl} size={30} />
        ) : (
          <div style={{ width: 30, flexShrink: 0 }} />
        )}
        <div
          className={bubbleBase + ' rounded-bl-sm'}
          style={{
            background: 'linear-gradient(160deg, #111c30, #0d1625)',
            color: '#dde4ee',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
          <div className="flex items-center gap-1 mt-1.5">
            {msg.editedAt && (
              <span className="text-[9px] text-slate-600 italic">edited</span>
            )}
            <span className="text-[10px] text-slate-500">{timeLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Edit form ── */
function EditForm({ draft, onChange, onSave, onCancel, saving, accentColor }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSave();
    }
    if (e.key === 'Escape') onCancel();
  }

  return (
    <div className="flex flex-col items-end gap-2 max-w-[85%] sm:max-w-[70%] ml-auto mt-2 mb-1">
      <textarea
        ref={ref}
        value={draft}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKey}
        rows={2}
        className="w-full rounded-2xl px-4 py-3 text-sm text-white resize-none outline-none"
        style={{
          background: '#0f1a2e',
          border: `1.5px solid ${accentColor}50`,
          maxHeight: 140,
        }}
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={!draft.trim() || saving}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-opacity"
          style={{ background: accentColor, opacity: saving ? 0.65 : 1 }}
        >
          <Check size={12} />
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 border border-white/10 hover:border-white/20 transition-colors"
        >
          <X size={12} />
          Cancel
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Main ChatBox component
══════════════════════════════════════════ */
export default function ChatBox({ roomId = 'general', accentColor = '#f59e0b', roomLabel, roomEmoji }) {
  const { user } = useUser();
  const { dbUser } = useUserStore();
  const { messages, setMessages, addMessage, updateMessage, setRoom } = useChatStore();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Typing indicator
  const [typingUsers, setTypingUsers] = useState(new Map()); // userId -> name
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);

  // Smart scroll
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [unreadBelow, setUnreadBelow] = useState(0);

  const inputRef = useRef(null);
  const color = accentColor;

  const displayLabel =
    roomLabel ||
    (roomId === 'general' ? 'General' : roomId === 'team-pannu' ? 'Team Pannu' : 'Team Gourav');

  /* ── Load messages ── */
  const loadMessages = useCallback(
    async (room) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/messages?roomId=${room}`);
        if (res.ok) setMessages(await res.json());
      } catch {
        toast.error('Failed to load messages');
      } finally {
        setLoading(false);
      }
    },
    [setMessages],
  );

  /* ── Socket setup ── */
  useEffect(() => {
    setRoom(roomId);
    loadMessages(roomId);

    const socket = getSocket();
    if (!socket.connected) socket.connect();

    function onReceive(msg) {
      const name = msg.room?.name;
      if (name && name !== roomId) return;
      addMessage(msg);
    }

    function onUpdated(msg) {
      const name = msg.room?.name;
      if (name && name !== roomId) return;
      updateMessage(msg);
    }

    function onUserTyping({ userId, userName, roomId: room }) {
      if (room !== roomId) return;
      if (userId === dbUser?.id) return;
      setTypingUsers((prev) => new Map(prev).set(userId, userName));
    }

    function onUserStoppedTyping({ userId, roomId: room }) {
      if (room !== roomId) return;
      setTypingUsers((prev) => {
        const next = new Map(prev);
        next.delete(userId);
        return next;
      });
    }

    socket.on('receive-message', onReceive);
    socket.on('message-updated', onUpdated);
    socket.on('user-typing', onUserTyping);
    socket.on('user-stopped-typing', onUserStoppedTyping);

    return () => {
      socket.off('receive-message', onReceive);
      socket.off('message-updated', onUpdated);
      socket.off('user-typing', onUserTyping);
      socket.off('user-stopped-typing', onUserStoppedTyping);
    };
  }, [roomId, setRoom, loadMessages, addMessage, updateMessage, dbUser?.id]);

  /* ── Reset on room change ── */
  useEffect(() => {
    setEditingId(null);
    setEditDraft('');
    setTypingUsers(new Map());
    setUnreadBelow(0);
  }, [roomId]);

  /* ── Smart scroll: track if user is at bottom ── */
  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = dist < 80;
    setIsAtBottom(atBottom);
    if (atBottom) setUnreadBelow(0);
  }

  /* ── Scroll to bottom on new messages ── */
  useEffect(() => {
    if (loading) return;
    if (isAtBottom) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      setUnreadBelow(0);
    } else {
      // Count messages we're not showing
      setUnreadBelow((n) => n + 1);
    }
  }, [messages.length]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Scroll to bottom on initial load ── */
  useEffect(() => {
    if (!loading) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'instant' });
        setIsAtBottom(true);
        setUnreadBelow(0);
      }, 40);
    }
  }, [loading]);

  /* ── Textarea auto-resize ── */
  function autoResize(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }

  /* ── Typing events ── */
  function emitTypingStart() {
    const socket = getSocket();
    const name =
      user?.username ||
      user?.firstName ||
      user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] ||
      'Someone';
    socket.emit('typing-start', { roomId, userId: dbUser?.id, userName: name });
    isTypingRef.current = true;
  }

  function emitTypingStop() {
    const socket = getSocket();
    socket.emit('typing-stop', { roomId, userId: dbUser?.id });
    isTypingRef.current = false;
  }

  function handleInputChange(e) {
    setInput(e.target.value);
    autoResize(e.target);

    if (!isTypingRef.current) emitTypingStart();

    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      if (isTypingRef.current) emitTypingStop();
    }, TYPING_DEBOUNCE_MS);
  }

  /* ── Send message ── */
  function sendMessage() {
    const content = input.trim();
    if (!content || !user) return;

    // Stop typing indicator
    clearTimeout(typingTimerRef.current);
    if (isTypingRef.current) emitTypingStop();

    setInput('');
    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }

    const optimistic = {
      id: `opt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      content,
      roomId,
      createdAt: new Date().toISOString(),
      user: {
        id: dbUser?.id,
        username:
          user.username || user.firstName || user.emailAddresses?.[0]?.emailAddress?.split('@')[0],
        email: user.emailAddresses?.[0]?.emailAddress,
        imageUrl: user.imageUrl,
        team: dbUser?.team,
      },
    };
    addMessage(optimistic);
    inputRef.current?.focus();

    void (async () => {
      try {
        const res = await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content, roomId }),
        });
        if (!res.ok) throw new Error('Failed');
      } catch {
        toast.error('Failed to send message');
      }
    })();
  }

  /* ── Edit ── */
  async function saveEdit() {
    const id = editingId;
    const content = editDraft.trim();
    if (!id || !content || savingEdit) return;

    setSavingEdit(true);
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || 'Could not save edit');
        return;
      }
      const updated = await res.json();
      updateMessage(updated);
      setEditingId(null);
      setEditDraft('');
    } catch {
      toast.error('Could not save edit');
    } finally {
      setSavingEdit(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  /* ── Build message list with date separators ── */
  const rendered = [];
  let lastDate = null;

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const msgDate = (() => {
      try { return new Date(msg.createdAt); } catch { return null; }
    })();

    if (msgDate && (!lastDate || !isSameDay(msgDate, lastDate))) {
      rendered.push({ type: 'separator', date: msgDate, key: `sep-${msg.id}` });
      lastDate = msgDate;
    }

    const isOwn = msg.user?.id === dbUser?.id;
    const prev = messages[i - 1];
    const showHeader =
      i === 0 ||
      prev?.user?.id !== msg.user?.id ||
      (prev && !isSameDay(new Date(prev.createdAt || 0), msgDate || new Date()));

    rendered.push({ type: 'msg', msg, isOwn, showHeader, key: msg.id });
  }

  const typingNames = Array.from(typingUsers.values());

  return (
    <div
      className="flex flex-col h-full relative"
      style={{
        background:
          'radial-gradient(ellipse at top, rgba(245,158,11,0.07) 0%, transparent 45%), #04080f',
      }}
    >
      {/* ── Header ── */}
      <div
        className="flex items-center gap-3 px-5 sm:px-6 py-3.5 flex-shrink-0"
        style={{
          borderBottom: `1px solid ${color}20`,
          background: 'rgba(6,12,24,0.90)',
          backdropFilter: 'blur(14px)',
        }}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {roomEmoji && <span className="text-xl leading-none">{roomEmoji}</span>}
          <div>
            <h2 className="font-teko text-xl font-bold text-white leading-none tracking-wide">
              {displayLabel}
            </h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className="w-1.5 h-1.5 rounded-full pulse-dot"
                style={{ background: '#22c55e' }}
              />
              <span className="text-[11px] text-slate-500">
                Live · {messages.length} message{messages.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>
        <div
          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest"
          style={{ background: `${color}18`, color, border: `1px solid ${color}28` }}
        >
          LIVE
        </div>
      </div>

      {/* ── Messages ── */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 sm:px-5 py-3 min-h-0"
      >
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-7 h-7 rounded-full border-2 animate-spin"
                style={{ borderColor: `${color}50`, borderTopColor: 'transparent' }}
              />
              <span className="text-slate-600 text-sm">Loading messages…</span>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 text-center select-none">
            <div className="text-5xl">🏏</div>
            <div>
              <p className="text-slate-400 font-semibold">No messages yet</p>
              <p className="text-slate-600 text-sm mt-1">Be the first warrior to speak up!</p>
            </div>
            <div
              className="px-4 py-1.5 rounded-full text-sm font-medium"
              style={{ background: `${color}14`, color, border: `1px solid ${color}24` }}
            >
              Start the battle ⚡
            </div>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {rendered.map((item) => {
              if (item.type === 'separator') {
                return <DateSeparator key={item.key} date={item.date} />;
              }

              const { msg, isOwn, showHeader, key } = item;
              const editable = canEditMessage(msg, dbUser?.id);

              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  {editingId === msg.id ? (
                    <EditForm
                      draft={editDraft}
                      onChange={setEditDraft}
                      onSave={saveEdit}
                      onCancel={() => { setEditingId(null); setEditDraft(''); }}
                      saving={savingEdit}
                      accentColor={color}
                    />
                  ) : (
                    <MessageBubble
                      msg={msg}
                      isOwn={isOwn}
                      showHeader={showHeader}
                      accentColor={color}
                      canEdit={editable}
                      onEditClick={() => {
                        setEditingId(msg.id);
                        setEditDraft(msg.content);
                      }}
                    />
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {/* Typing indicator */}
        <AnimatePresence>
          {typingNames.length > 0 && <TypingIndicator names={typingNames} />}
        </AnimatePresence>

        <div ref={bottomRef} className="h-1" />
      </div>

      {/* ── Scroll to bottom button ── */}
      <AnimatePresence>
        {!isAtBottom && (
          <motion.button
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
              setIsAtBottom(true);
              setUnreadBelow(0);
            }}
            className="absolute bottom-20 sm:bottom-24 right-4 sm:right-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg z-10"
            style={{
              background: color,
              color: '#fff',
              boxShadow: `0 4px 16px ${color}50`,
            }}
          >
            <ChevronDown size={14} />
            {unreadBelow > 0 ? `${unreadBelow} new` : 'Latest'}
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Input ── */}
      <div
        className="flex-shrink-0 px-3 sm:px-5 py-2.5 sm:py-3"
        style={{
          borderTop: '1px solid rgba(255,255,255,0.07)',
          background: 'rgba(6,12,24,0.97)',
        }}
      >
        <div
          className="flex items-end gap-2.5 rounded-2xl px-4 py-3 transition-all duration-200"
          style={{
            background: '#0c1625',
            border: `1.5px solid ${input.trim() ? color + '55' : 'rgba(255,255,255,0.08)'}`,
            boxShadow: input.trim() ? `0 0 0 3px ${color}10` : 'none',
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${displayLabel}…`}
            rows={1}
            className="flex-1 bg-transparent text-[15px] text-white placeholder-slate-600 resize-none outline-none leading-relaxed"
            style={{ maxHeight: 120 }}
          />
          <motion.button
            onClick={sendMessage}
            disabled={!input.trim()}
            whileTap={input.trim() ? { scale: 0.9 } : {}}
            className="p-2 rounded-xl transition-all duration-200 flex-shrink-0"
            style={{
              background: input.trim() ? color : 'rgba(255,255,255,0.05)',
              color: input.trim() ? '#fff' : '#374151',
              boxShadow: input.trim() ? `0 4px 14px ${color}45` : 'none',
            }}
          >
            <Send size={16} />
          </motion.button>
        </div>
        <p className="hidden sm:block text-[10px] text-slate-700 mt-1.5 ml-1 select-none">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
