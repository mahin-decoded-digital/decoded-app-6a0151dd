import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AppShell } from '@/components/AppShell';
import { BookAppointmentDialog } from '@/components/BookAppointmentDialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAppointmentStore } from '@/stores/useAppointmentStore';
import { Calendar, Video, Plus, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
];

export default function AppointmentsPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchAppointments = useAppointmentStore((s) => s.fetchAppointments);
  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);
  // === end auto fetch-on-mount ===

  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const appointments = useAppointmentStore((s) => s.appointments);
  const cancelAppointment = useAppointmentStore((s) => s.cancelAppointment);
  const filterStatus = useAppointmentStore((s) => s.filterStatus);
  const setFilterStatus = useAppointmentStore((s) => s.setFilterStatus);

  const [bookOpen, setBookOpen] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);

  const userId = currentUser?.id ?? '';

  const myAppointments = useMemo(
    () => appointments.filter((a) => a.patientId === userId),
    [appointments, userId]
  );

  const filtered = useMemo(() => {
    if (filterStatus === 'upcoming') {
      return myAppointments.filter(
        (a) => a.status === 'scheduled' || a.status === 'confirmed'
      );
    }
    if (filterStatus === 'past') {
      return myAppointments.filter(
        (a) => a.status === 'cancelled' || a.status === 'completed'
      );
    }
    return myAppointments;
  }, [myAppointments, filterStatus]);

  const upcomingCount = useMemo(
    () => myAppointments.filter((a) => a.status === 'scheduled' || a.status === 'confirmed').length,
    [myAppointments]
  );

  const confirmCancel = () => {
    if (!cancelId) return;
    cancelAppointment(cancelId);
    toast.success('Appointment cancelled.');
    setCancelId(null);
  };

  const cancelTarget = cancelId ? appointments.find((a) => a.id === cancelId) : null;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-foreground">Appointments</h1>
              {upcomingCount > 0 && (
                <span
                  className="flex h-6 items-center rounded-full px-2.5 text-xs font-bold"
                  style={{ background: 'hsl(155, 30%, 45%)', color: 'hsl(0,0%,98%)' }}
                >
                  {upcomingCount} upcoming
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">Manage your visits with your care team</p>
          </div>
          <Button onClick={() => setBookOpen(true)}>
            <Plus className="mr-1 h-4 w-4" />
            + Book appointment
          </Button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 rounded-xl border border-border bg-muted p-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={cn(
                'flex-1 rounded-lg py-2 text-sm font-medium transition-colors',
                filterStatus === tab.key
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="brand-card py-16 text-center">
            <Calendar className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <h3 className="font-display text-base font-semibold text-foreground">No appointments scheduled</h3>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
              Your calendar is clear. Book your next visit and we'll send you a reminder the day before.
            </p>
            <Button className="mt-4" onClick={() => setBookOpen(true)}>
              + Book appointment
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((appt) => {
              const isUpcoming = appt.status === 'scheduled' || appt.status === 'confirmed';
              return (
                <div key={appt.id} className="brand-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                        style={{
                          background: appt.type === 'telehealth' ? 'var(--indigo-50)' : 'var(--sage-100)',
                          color: appt.type === 'telehealth' ? 'var(--indigo-600)' : 'var(--sage-700)',
                        }}
                      >
                        {appt.type === 'telehealth' ? (
                          <Video className="h-5 w-5" />
                        ) : (
                          <Calendar className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <p className="font-display font-semibold text-foreground">{appt.providerName}</p>
                        <p className="text-sm text-muted-foreground">{appt.specialty}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span className={cn('status-badge', `status-${appt.type === 'telehealth' ? 'scheduled' : 'confirmed'}`)}>
                            {appt.type === 'telehealth' ? 'Telehealth' : 'In-Person'}
                          </span>
                          <span className={cn('status-badge', `status-${appt.status}`)}>
                            {appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-right">
                        <p className="font-medium text-foreground">{formatDate(appt.date)}</p>
                        <p className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" /> {appt.time}
                        </p>
                      </div>
                      {isUpcoming && (
                        <div className="flex gap-2">
                          {appt.type === 'telehealth' && (
                            <Button
                              size="sm"
                              onClick={() => navigate(`/telehealth/${appt.id}`)}
                            >
                              <Video className="mr-1 h-3 w-3" /> Join call
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
                            onClick={() => setCancelId(appt.id)}
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                  {appt.notes && (
                    <p className="mt-3 rounded-lg p-3 text-sm text-muted-foreground" style={{ background: 'var(--surface-tint)' }}>
                      {appt.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BookAppointmentDialog open={bookOpen} onOpenChange={setBookOpen} />

      <Dialog open={!!cancelId} onOpenChange={() => setCancelId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Cancel appointment?</DialogTitle>
          </DialogHeader>
          {cancelTarget && (
            <p className="text-sm text-muted-foreground">
              Are you sure you want to cancel your appointment with{' '}
              <strong className="text-foreground">{cancelTarget.providerName}</strong> on{' '}
              <strong className="text-foreground">{formatDate(cancelTarget.date)}</strong>?
            </p>
          )}
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">Keep appointment</Button>
            </DialogClose>
            <Button variant="destructive" onClick={confirmCancel}>
              Yes, cancel appointment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}