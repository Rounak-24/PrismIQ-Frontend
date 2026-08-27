import { create } from 'zustand';

export const useChatStore = create((set, get) => ({
  sessions: [],
  currentSessionId: null,
  messages: {}, // Keyed by sessionId
  typingStates: {}, // Keyed by sessionId
  newSessionIds: [],

  setSessions: (sessions) => {
    set({ sessions });
  },

  setCurrentSessionId: (sessionId) => {
    set({ currentSessionId: sessionId });
  },

  addSession: (session) => {
    set((state) => ({
      sessions: [session, ...state.sessions],
      messages: { ...state.messages, [session.id]: [] },
      currentSessionId: session.id,
      newSessionIds: [...state.newSessionIds, session.id],
    }));
  },

  markSessionAsActive: (sessionId) => {
    set((state) => ({
      newSessionIds: state.newSessionIds.filter((id) => id !== sessionId),
    }));
  },

  setMessages: (sessionId, messageList) => {
    set((state) => ({
      messages: { ...state.messages, [sessionId]: messageList },
    }));
  },

  clearAllMessages: () => {
    set({ messages: {} });
  },

  addMessage: (sessionId, message) => {
    const currentMessages = get().messages[sessionId] || [];
    set((state) => ({
      messages: {
        ...state.messages,
        [sessionId]: [...currentMessages, message],
      },
    }));
  },

  setTyping: (sessionId, isTyping) => {
    if (typeof sessionId === 'boolean') {
      const activeId = get().currentSessionId;
      if (activeId) {
        set((state) => ({
          typingStates: { ...state.typingStates, [activeId]: sessionId },
        }));
      }
    } else {
      set((state) => ({
        typingStates: { ...state.typingStates, [sessionId]: isTyping },
      }));
    }
  },

  deleteSession: (sessionId) => {
    set((state) => {
      const { [sessionId]: deleted, ...remainingMessages } = state.messages;
      const remainingSessions = state.sessions.filter((s) => s.id !== sessionId);
      const nextSessionId =
        state.currentSessionId === sessionId
          ? remainingSessions[0]?.id || null
          : state.currentSessionId;

      return {
        sessions: remainingSessions,
        messages: remainingMessages,
        currentSessionId: nextSessionId,
      };
    });
  },

  updateSession: (sessionId, updatedData) => {
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === sessionId ? { ...s, ...updatedData } : s
      ),
    }));
  },
}));

export default useChatStore;
