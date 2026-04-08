'use client';

import { useEffect } from 'react';
import useTeamStore from '@/lib/store/teamStore';

function getMemberName(member) {
  const fallback = member?.email?.split('@')[0] || 'Warrior';
  return member?.username || fallback;
}

export default function TeamsPage() {
  const { teams, fetchTeams, loading } = useTeamStore();

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 py-5">
      <div className="max-w-5xl mx-auto">
        <div className="mb-5">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Teams</h1>
          <p className="text-slate-400 text-sm mt-1">
            Generated and joined members from both teams.
          </p>
        </div>

        {loading ? (
          <p className="text-slate-500 text-sm">Loading teams...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams.map((team) => (
              <section
                key={team.id}
                className="rounded-2xl border p-4"
                style={{
                  borderColor: `${team.color}55`,
                  background: '#090f1d',
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{team.emoji}</span>
                    <div>
                      <h2 className="text-white font-semibold">{team.name}</h2>
                      <p className="text-xs text-slate-400">
                        {team._count?.users || 0} joined members
                      </p>
                    </div>
                  </div>
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase"
                    style={{
                      color: team.color,
                      background: `${team.color}18`,
                      border: `1px solid ${team.color}45`,
                    }}
                  >
                    Team
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  {team.users?.length ? (
                    team.users.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center gap-2 rounded-lg border px-3 py-2"
                        style={{
                          borderColor: 'rgba(255,255,255,0.08)',
                          background: 'rgba(255,255,255,0.02)',
                        }}
                      >
                        <div className="w-7 h-7 rounded-full bg-slate-700 overflow-hidden flex items-center justify-center text-xs font-bold text-white">
                          {member.imageUrl ? (
                            <img
                              src={member.imageUrl}
                              alt={getMemberName(member)}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            getMemberName(member)?.[0]?.toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm text-slate-200 truncate">
                            {getMemberName(member)}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{member.email || '-'}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500 text-sm">No joined members yet.</p>
                  )}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
