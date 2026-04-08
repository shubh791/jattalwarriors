'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Users, Megaphone, CheckCircle } from 'lucide-react';
import { getSocket } from '@/lib/socket';
import useTeamStore from '@/lib/store/teamStore';
import useUserStore from '@/lib/store/userStore';
import Spinner from '@/components/ui/Spinner';

export default function TeamPanel() {
  const { teams, fetchTeams, updateTeam } = useTeamStore(); // 🔥 added
  const { dbUser, updateUserTeam } = useUserStore();

  const [joining, setJoining] = useState(null);
  const [announcing, setAnnouncing] = useState(false);

  const isAdmin = dbUser?.email?.includes('admin');

  // ✅ 1. Fetch teams on mount
  useEffect(() => {
    fetchTeams();
  }, []);

  // ✅ 2. 🔥 Listen to socket for real-time updates
  useEffect(() => {
    const socket = getSocket();

    socket.on('team-update', (updatedTeam) => {
      updateTeam(updatedTeam); // 🔥 instant UI update
    });

    return () => {
      socket.off('team-update');
    };
  }, [updateTeam]);

  async function joinTeam(teamId) {
    if (joining) return;
    setJoining(teamId);

    try {
      const res = await fetch('/api/teams/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId }),
      });

      if (!res.ok) throw new Error();

      const updated = await res.json();

      // ✅ 3. Update BOTH stores
      updateUserTeam(updated.team);
      updateTeam(updated.team); // 🔥 THIS WAS MISSING

      // ✅ 4. Emit for others
      getSocket().emit('team-update', updated.team);

      toast.success(`⚡ Joined ${updated.team?.name}!`);
    } catch {
      toast.error('Failed to join team');
    } finally {
      setJoining(null);
    }
  }

  async function announcePlayingXI() {
    if (announcing) return;
    setAnnouncing(true);

    try {
      const res = await fetch('/api/admin/announce', { method: 'POST' });
      if (!res.ok) throw new Error();

      toast.success('📢 Playing XI announced!');
    } catch {
      toast.error('Failed to announce');
    } finally {
      setAnnouncing(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{
            background: 'rgba(245,158,11,0.12)',
            border: '1px solid rgba(245,158,11,0.2)',
          }}
        >
          <Users size={14} className="text-amber-400" />
        </div>
        <span className="font-teko text-lg font-bold text-white tracking-wide">
          Teams
        </span>
      </div>

      {/* Team cards */}
      {teams.map((team, i) => {
        const isMember = dbUser?.teamId === team.id;
        const hasTeam = !!dbUser?.teamId;

        return (
          <motion.div
            key={team.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="rounded-2xl overflow-hidden transition-all duration-300"
            style={{
              border: `1px solid ${
                isMember ? team.color + '50' : 'rgba(255,255,255,0.07)'
              }`,
              boxShadow: isMember ? `0 0 20px ${team.color}15` : 'none',
            }}
          >
            <div
              className="h-1"
              style={{
                background: `linear-gradient(90deg, ${team.color}, ${team.color}60)`,
              }}
            />

            <div
              className="p-4"
              style={{ background: isMember ? `${team.color}06` : '#080d18' }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{team.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-sm truncate">
                      {team.name}
                    </h4>
                    {isMember && (
                      <CheckCircle
                        size={13}
                        style={{ color: team.color, flexShrink: 0 }}
                      />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {team._count?.users || 0} warriors
                  </p>
                </div>

                {isMember && (
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide"
                    style={{
                      background: `${team.color}15`,
                      color: team.color,
                    }}
                  >
                    YOUR TEAM
                  </span>
                )}
              </div>

              {!hasTeam && (
                <button
                  onClick={() => joinTeam(team.id)}
                  disabled={!!joining}
                  className="w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 hover:brightness-110 active:scale-98"
                  style={{
                    background: `linear-gradient(135deg, ${team.color}, ${team.color}cc)`,
                    color: '#fff',
                    opacity: joining === team.id ? 0.7 : 1,
                    boxShadow: `0 4px 16px ${team.color}30`,
                  }}
                >
                  {joining === team.id ? <Spinner size={13} /> : null}
                  Join {team.name}
                </button>
              )}
            </div>
          </motion.div>
        );
      })}

      {teams.length > 0 && !dbUser?.teamId && (
        <p className="text-center text-slate-600 text-xs py-2">
          Pick a side — there's no neutral ground 🏏
        </p>
      )}

      {isAdmin && (
        <button
          onClick={announcePlayingXI}
          disabled={announcing}
          className="w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 hover:bg-amber-500/15 mt-2"
          style={{
            background: 'rgba(245,158,11,0.08)',
            border: '1px solid rgba(245,158,11,0.25)',
            color: '#f59e0b',
          }}
        >
          {announcing ? <Spinner size={13} /> : <Megaphone size={14} />}
          Announce Playing XI
        </button>
      )}
    </div>
  );
}