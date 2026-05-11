import { create } from 'zustand';
import { apiUrl } from '@/lib/api';
import { toast } from 'sonner';
import type { RefillRequest } from '@/types';

interface RefillState {
  requests: RefillRequest[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchRefillRequests: () => Promise<void>;
  submitRefillRequest: (input: Omit<RefillRequest, 'id' | 'createdAt' | 'status' | 'providerNote'>) => Promise<void>;
  updateRefillStatus: (id: string, status: RefillRequest['status'], providerNote?: string) => Promise<void>;
}

export const useRefillStore = create<RefillState>()(
  (set, get) => ({
    requests: [],
    loading: false,
    error: null,
    loaded: false,

    fetchRefillRequests: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/refillrequests'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const requests = await res.json();
        set({ requests, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load refill requests';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    submitRefillRequest: async (input) => {
      try {
        const res = await fetch(apiUrl('/api/refillrequests'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newRequest: RefillRequest = await res.json();
        set((state) => ({
          requests: [newRequest, ...state.requests],
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to submit refill request';
        set({ error: message });
        toast.error(message);
      }
    },

    updateRefillStatus: async (id, status, providerNote) => {
      const previous = get().requests;
      set({
        requests: previous.map((r) =>
          r.id === id
            ? { ...r, status, ...(providerNote !== undefined ? { providerNote } : {}) }
            : r
        ),
      });
      try {
        const res = await fetch(apiUrl(`/api/refillrequests/${id}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status, ...(providerNote !== undefined ? { providerNote } : {}) }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: RefillRequest = await res.json();
        set((state) => ({
          requests: state.requests.map((r) => (r.id === id ? updated : r)),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update refill status';
        set({ requests: previous, error: message });
        toast.error(message);
      }
    },
  })
);