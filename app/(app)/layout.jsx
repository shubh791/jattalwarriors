'use client';

import { useEffect } from 'react';
import AppHeader from '@/components/layout/AppHeader';
import { getSocket } from '@/lib/socket';
import useNotificationStore from '@/lib/store/notificationStore';
import useTeamStore from '@/lib/store/teamStore';
import useUserStore from '@/lib/store/userStore';

export default function AppLayout({ children }) {
  const { addNotification } = useNotificationStore();
  const { updateTeam, setTeams } = useTeamStore();
  const { setDbUser } = useUserStore();

  useEffect(() => {
    // Sync user to DB
    fetch('/api/user/sync')
      .then((r) => r.json())
      .then((user) => setDbUser(user))
      .catch(() => {});

    // Fetch teams
    fetch('/api/teams')
      .then((r) => r.json())
      .then((teams) => setTeams(teams))
      .catch(() => {});

    // Socket
    const socket = getSocket();
    socket.connect();

    socket.on('notification', (n) => addNotification(n));
    socket.on('team-update', (t) => updateTeam(t));

    return () => {
      socket.off('notification');
      socket.off('team-update');
      socket.disconnect();
    };
  }, []);

  return (
    <div
      className="h-screen flex flex-col overflow-hidden"
      style={{ background: '#04080f' }}
    >
      <AppHeader />
      <div className="flex-1 min-h-0 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
