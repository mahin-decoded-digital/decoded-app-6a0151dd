import { create } from 'zustand';
import { toast } from 'sonner';
import { apiUrl } from '@/lib/api';
import type { Appointment } from '@/types';

interface AppointmentState {
  appointments: Appointment[];
  filterStatus: string;
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchAppointments: () => Promise<void>;
  bookAppointment: (input: Omit<Appointment, 'id' | 'createdAt' | 'status' | 'reminderSent'>) => Promise<void>;
  cancelAppointment: (id: string) => Promise<void>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => Promise<void>;
  setFilterStatus: (status: string) => void;
}

export const useAppointmentStore = create<AppointmentState>()(
  (set, get) => ({
    appointments: [],
    filterStatus: 'all',
    loading: false,
    error: null,
    loaded: false,

    fetchAppointments: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/appointments'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const appointments = await res.json();
        set({ appointments, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load appointments';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    bookAppointment: async (input) => {
      try {
        const res = await fetch(apiUrl('/api/appointments'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newAppointment: Appointment = await res.json();
        set((state) => ({
          appointments: [newAppointment, ...state.appointments],
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to book appointment';
        set({ error: message });
        toast.error(message);
      }
    },

    cancelAppointment: async (id) => {
      const previous = get().appointments;
      set({
        appointments: previous.map((a) =>
          a.id === id ? { ...a, status: 'cancelled' } : a
        ),
      });
      try {
        const res = await fetch(apiUrl(`/api/appointments/${id}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'cancelled' }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: Appointment = await res.json();
        set((state) => ({
          appointments: state.appointments.map((a) => (a.id === id ? updated : a)),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to cancel appointment';
        set({ appointments: previous, error: message });
        toast.error(`Could not cancel the appointment — restoring it`);
      }
    },

    updateAppointment: async (id, updates) => {
      const previous = get().appointments;
      set({
        appointments: previous.map((a) =>
          a.id === id ? { ...a, ...updates } : a
        ),
      });
      try {
        const res = await fetch(apiUrl(`/api/appointments/${id}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const updated: Appointment = await res.json();
        set((state) => ({
          appointments: state.appointments.map((a) => (a.id === id ? updated : a)),
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update appointment';
        set({ appointments: previous, error: message });
        toast.error(`Could not update the appointment — restoring previous state`);
      }
    },

    setFilterStatus: (status) => {
      set({ filterStatus: status });
    },
  })
);