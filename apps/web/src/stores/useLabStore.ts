import { create } from 'zustand';
import { apiUrl } from '@/lib/api';
import { toast } from 'sonner';
import type { LabResult } from '@/types';

interface LabState {
  labResults: LabResult[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchLabResults: () => Promise<void>;
  addLabResult: (input: Omit<LabResult, 'id' | 'createdAt'>) => Promise<void>;
  markReviewed: (id: string) => Promise<void>;
}

export const useLabStore = create<LabState>()(
  (set, get) => ({
    labResults: [],
    loading: false,
    error: null,
    loaded: false,

    fetchLabResults: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/labresults'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const labResults = await res.json();
        set({ labResults, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load lab results';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    addLabResult: async (input) => {
      try {
        const res = await fetch(apiUrl('/api/labresults'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newResult: LabResult = await res.json();
        set((state) => ({
          labResults: [newResult, ...state.labResults],
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add lab result';
        set({ error: message });
        toast.error(message);
      }
    },

    markReviewed: async (id) => {
      const previous = get().labResults;
      set({
        labResults: previous.map((r) =>
          r.id === id ? { ...r, status: 'reviewed' } : r
        ),
      });
      try {
        const res = await fetch(apiUrl(`/api/labresults/${id}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'reviewed' }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: LabResult = await res.json();
        set((state) => ({
          labResults: state.labResults.map((r) => (r.id === id ? updated : r)),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to mark as reviewed';
        set({ labResults: previous, error: message });
        toast.error(message);
      }
    },
  })
);