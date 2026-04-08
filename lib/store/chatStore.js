import { create } from 'zustand';

const useChatStore = create((set) => ({
  messages: [],
  currentRoom: 'general',

  setMessages: (messages) => set({ messages }),

  // Replaces matching optimistic message (opt-*) or deduplicates by id
  addMessage: (msg) =>
    set((state) => {
      const msgId = String(msg.id);

      // If this is a real (server) message, try to swap out the optimistic placeholder
      if (!msgId.startsWith('opt-')) {
        const optIdx = state.messages.findIndex(
          (m) =>
            String(m.id).startsWith('opt-') &&
            m.content === msg.content &&
            m.user?.id === msg.user?.id,
        );
        if (optIdx !== -1) {
          const updated = [...state.messages];
          updated[optIdx] = msg;
          return { messages: updated };
        }
        // Normal dedup
        if (state.messages.some((m) => m.id === msg.id)) return state;
      }

      return { messages: [...state.messages, msg] };
    }),

  updateMessage: (msg) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        String(m.id) === String(msg.id) ? { ...m, ...msg } : m,
      ),
    })),

  setRoom: (roomId) => set({ currentRoom: roomId, messages: [] }),
}));

export default useChatStore;
