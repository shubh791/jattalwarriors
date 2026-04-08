import { create } from "zustand";

const useTeamStore = create((set, get) => ({
  teams: [],
  loading: false,

  // ✅ Set all teams
  setTeams: (teams) => set({ teams }),

  // ✅ Fetch teams from API
  fetchTeams: async () => {
    try {
      set({ loading: true });

      const res = await fetch("/api/teams");
      const data = await res.json();

      set({ teams: data, loading: false });
    } catch (err) {
      console.error("Fetch teams error:", err);
      set({ loading: false });
    }
  },

  // ✅ Join team (🔥 KEY FIX)
  joinTeam: async (teamId) => {
    try {
      const res = await fetch(`/api/teams/join/${teamId}`, {
        method: "POST",
      });

      const updatedTeam = await res.json();

      // 🔥 Instant UI update (no wait)
      set((state) => ({
        teams: state.teams.map((t) =>
          t.id === updatedTeam.id ? updatedTeam : t
        ),
      }));

      return updatedTeam;
    } catch (err) {
      console.error("Join team error:", err);
    }
  },

  // ✅ Update single team (fallback/manual)
  updateTeam: (updatedTeam) =>
    set((state) => ({
      teams: state.teams.map((t) =>
        t.id === updatedTeam.id ? updatedTeam : t
      ),
    })),
}));

export default useTeamStore;