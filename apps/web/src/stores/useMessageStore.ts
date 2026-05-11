import { create } from 'zustand';
import { apiUrl } from '@/lib/api';
import { toast } from 'sonner';
import type { Message } from '@/types';

interface MessageState {
  messages: Message[];
  activeThreadId: string | null;
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchMessages: () => Promise<void>;
  sendMessage: (input: Omit<Message, 'id' | 'createdAt' | 'isRead'>) => Promise<void>;
  markThreadRead: (threadId: string, userId: string) => Promise<void>;
  setActiveThread: (threadId: string | null) => void;
}

export const useMessageStore = create<MessageState>()(
  (set, get) => ({
    messages: [],
    activeThreadId: null,
    loading: false,
    error: null,
    loaded: false,

    fetchMessages: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/messages'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const messages = await res.json();
        set({ messages, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load messages';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    sendMessage: async (input) => {
      try {
        const res = await fetch(apiUrl('/api/messages'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newMessage: Message = await res.json();
        set((state) => ({
          messages: [...state.messages, newMessage],
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to send message';
        set({ error: message });
        toast.error(message);
      }
    },

    markThreadRead: async (threadId, userId) => {
      const previous = get().messages;
      set({
        messages: previous.map((m) =>
          m.threadId === threadId && m.recipientId === userId
            ? { ...m, isRead: true }
            : m
        ),
      });
      try {
        const res = await fetch(apiUrl(`/api/messages/${threadId}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ threadId, userId, isRead: true }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: Message = await res.json();
        set((state) => ({
          messages: state.messages.map((m) => (m.id === updated.id ? updated : m)),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to mark thread as read';
        set({ messages: previous, error: message });
        toast.error(message);
      }
    },

    setActiveThread: (threadId) => {
      set({ activeThreadId: threadId });
    },
  })
);