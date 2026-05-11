import { create } from 'zustand';
import { apiUrl } from '@/lib/api';
import { toast } from 'sonner';
import type { IntakeForm } from '@/types';

interface IntakeState {
  forms: IntakeForm[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchIntakeForms: () => Promise<void>;
  createForm: (input: Omit<IntakeForm, 'id' | 'createdAt' | 'signedAt' | 'signatureData'>) => Promise<void>;
  updateFormResponses: (id: string, responses: Record<string, string>) => Promise<void>;
  signForm: (id: string, signatureData: string) => Promise<void>;
  submitForm: (id: string) => Promise<void>;
}

export const useIntakeStore = create<IntakeState>()(
  (set, get) => ({
    forms: [],
    loading: false,
    error: null,
    loaded: false,

    fetchIntakeForms: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/intakeforms'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const forms = await res.json();
        set({ forms, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load intake forms';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    createForm: async (input) => {
      try {
        const res = await fetch(apiUrl('/api/intakeforms'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newForm: IntakeForm = await res.json();
        set((state) => ({ forms: [...state.forms, newForm] }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create intake form';
        set({ error: message });
        toast.error(message);
      }
    },

    updateFormResponses: async (id, responses) => {
      const previous = get().forms;
      set((state) => ({
        forms: state.forms.map((f) =>
          f.id === id
            ? { ...f, responses: { ...f.responses, ...responses }, status: 'draft' }
            : f
        ),
      }));
      try {
        const res = await fetch(apiUrl(`/api/intakeforms/${id}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ responses, status: 'draft' }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: IntakeForm = await res.json();
        set((state) => ({
          forms: state.forms.map((f) => (f.id === id ? updated : f)),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update form responses';
        set({ forms: previous, error: message });
        toast.error(message);
      }
    },

    signForm: async (id, signatureData) => {
      const previous = get().forms;
      set((state) => ({
        forms: state.forms.map((f) =>
          f.id === id
            ? { ...f, signatureData, signedAt: new Date().toISOString(), status: 'signed' }
            : f
        ),
      }));
      try {
        const res = await fetch(apiUrl(`/api/intakeforms/${id}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ signatureData, signedAt: new Date().toISOString(), status: 'signed' }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: IntakeForm = await res.json();
        set((state) => ({
          forms: state.forms.map((f) => (f.id === id ? updated : f)),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to sign form';
        set({ forms: previous, error: message });
        toast.error(message);
      }
    },

    submitForm: async (id) => {
      const previous = get().forms;
      set((state) => ({
        forms: state.forms.map((f) =>
          f.id === id ? { ...f, status: 'submitted' } : f
        ),
      }));
      try {
        const res = await fetch(apiUrl(`/api/intakeforms/${id}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'submitted' }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: IntakeForm = await res.json();
        set((state) => ({
          forms: state.forms.map((f) => (f.id === id ? updated : f)),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to submit form';
        set({ forms: previous, error: message });
        toast.error(message);
      }
    },
  })
);