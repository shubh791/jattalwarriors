import { create } from "zustand";
import { persist } from "zustand/middleware";

const useUserStore = create(
  persist(
    (set, get) => ({
      dbUser: null,

      // ✅ Set full user
      setDbUser: (dbUser) => set({ dbUser }),

      // ✅ Update only team (instant UI update)
      updateUserTeam: (team) =>
        set((state) => ({
          dbUser: state.dbUser
            ? { ...state.dbUser, team, teamId: team?.id }
            : null,
        })),

      // ✅ Clear user on logout
      clearUser: () => set({ dbUser: null }),
    }),
    {
      name: "user-storage", // localStorage key
    }
  )
);

export default useUserStore;