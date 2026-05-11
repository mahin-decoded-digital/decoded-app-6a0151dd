import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/AppShell';
import { BookAppointmentDialog } from '@/components/BookAppointmentDialog';
import { ComposeMessageDialog } from '@/components/ComposeMessageDialog';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAppointmentStore } from '@/stores/useAppointmentStore';
import { useMessageStore } from '@/stores/useMessageStore';
import { useIntakeStore } from '@/stores/useIntakeStore';
import { useLabStore } from '@/stores/useLabStore';
import {Calendar, Mail, FileText, PenLine, Snowflake, Video, ArrowRight, Plus} from 'lucide-react';
import { cn } from '@/lib/utils';

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function timeAgo(date: Date) {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function DashboardPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchIntakeForms = useIntakeStore((s) => s.fetchIntakeForms);
  useEffect(() => {
    fetchIntakeForms();
  }, [fetchIntakeForms]);
  // === end auto fetch-on-mount ===

  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const appointments = useAppointmentStore((s) => s.appointments);
  const messages = useMessageStore((s) => s.messages);
  const forms = useIntakeStore((s) => s.forms);
  const labResults = useLabStore((s) => s.labResults);

  const [bookOpen, setBookOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);

  const userId = currentUser?.id ?? '';

  const upcomingAppts = useMemo(
    () =>
      appointments
        .filter((a) => a.patientId === userId && (a.status === 'scheduled' || a.status === 'confirmed'))
        .slice(0, 3),
    [appointments, userId]
  );

  const unreadMessages = useMemo(
    () => messages.filter((m) => !m.isRead && m.recipientId === userId),
    [messages, userId]
  );

  const recentThreads = useMemo(() => {
    const seen = new Set<string>();
    const threads: typeof messages = [];
    for (const m of [...messages].reverse()) {
      if (!seen.has(m.threadId)) {
        seen.add(m.threadId);
        threads.push(m);
      }
    }
    return threads.slice(0, 3);
  }, [messages]);

  const pendingForms = useMemo(
    () => forms.filter((f) => f.patientId === userId && f.status !== 'submitted' && f.status !== 'signed'),
    [forms, userId]
  );

  const recentLabs = useMemo(
    () => labResults.filter((r) => r.patientId === userId).slice(0, 2),
    [labResults, userId]
  );

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">
              Good day, {currentUser?.firstName ?? 'there'} 👋
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">{today}</p>
          </div>
        </div>

        {/* Stat tiles */}
        <div className="grid grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/messages')}
            className="brand-card p-4 text-left hover:scale-[1.01] active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center justify-between">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: 'var(--indigo-50)', color: 'var(--indigo-600)' }}
              >
                <Mail className="h-4 w-4" />
              </div>
              {unreadMessages.length > 0 && (
                <span
                  className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold"
                  style={{ background: 'hsl(230, 50%, 55%)', color: 'hsl(0,0%,98%)' }}
                >
                  {unreadMessages.length}
                </span>
              )}
            </div>
            <p className="mt-3 text-2xl font-bold text-foreground">{unreadMessages.length}</p>
            <p className="text-xs text-muted-foreground">Unread messages</p>
          </button>

          <button
            onClick={() => navigate('/appointments')}
            className="brand-card p-4 text-left hover:scale-[1.01] active:scale-[0.99] transition-transform"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
            >
              <Calendar className="h-4 w-4" />
            </div>
            <p className="mt-3 text-2xl font-bold text-foreground">{upcomingAppts.length}</p>
            <p className="text-xs text-muted-foreground">Upcoming appointments</p>
          </button>

          <button
            onClick={() => navigate('/forms')}
            className="brand-card p-4 text-left hover:scale-[1.01] active:scale-[0.99] transition-transform"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ background: 'hsl(38, 100%, 95%)', color: 'hsl(38, 85%, 38%)' }}
            >
              <FileText className="h-4 w-4" />
            </div>
            <p className="mt-3 text-2xl font-bold text-foreground">{pendingForms.length}</p>
            <p className="text-xs text-muted-foreground">Pending forms</p>
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upcoming appointments */}
          <div className="brand-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-foreground">Upcoming Appointments</h2>
              <button
                onClick={() => navigate('/appointments')}
                className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                View all <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            {upcomingAppts.length === 0 ? (
              <div className="py-6 text-center">
                <Calendar className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">No upcoming appointments scheduled.</p>
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={() => setBookOpen(true)}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Book appointment
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppts.map((appt) => (
                  <div
                    key={appt.id}
                    className="flex items-start gap-3 rounded-xl p-3"
                    style={{ background: 'var(--surface-tint)' }}
                  >
                    <div
                      className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg"
                      style={{
                        background: appt.type === 'telehealth' ? 'var(--indigo-50)' : 'var(--sage-100)',
                        color: appt.type === 'telehealth' ? 'var(--indigo-600)' : 'var(--sage-700)',
                      }}
                    >
                      {appt.type === 'telehealth' ? (
                        <Video className="h-4 w-4" />
                      ) : (
                        <Calendar className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{appt.providerName}</p>
                      <p className="text-xs text-muted-foreground">{appt.specialty}</p>
                      <p className="mt-0.5 text-xs font-medium" style={{ color: 'hsl(155, 30%, 45%)' }}>
                        {formatDate(appt.date)} at {appt.time}
                      </p>
                    </div>
                    <span className={cn('status-badge', `status-${appt.status}`)}>
                      {appt.status}
                    </span>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setBookOpen(true)}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Book appointment
                </Button>
              </div>
            )}
          </div>

          {/* Recent messages */}
          <div className="brand-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-foreground">Recent Messages</h2>
              <button
                onClick={() => navigate('/messages')}
                className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                View all <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            {recentThreads.length === 0 ? (
              <div className="py-6 text-center">
                <Mail className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">Your inbox is empty. Send a secure message to your care team whenever you have a question.</p>
                <Button size="sm" className="mt-3" onClick={() => setComposeOpen(true)}>
                  <Plus className="mr-1 h-3 w-3" />
                  New message
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {recentThreads.map((msg) => {
                  const isUnread = !msg.isRead && msg.recipientId === userId;
                  return (
                    <button
                      key={msg.threadId}
                      onClick={() => navigate('/messages')}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors hover:bg-muted',
                        isUnread && 'bg-[var(--sage-50)]'
                      )}
                    >
                      <div
                        className="mt-0.5 h-2 w-2 flex-shrink-0 rounded-full"
                        style={{ background: isUnread ? 'hsl(155, 30%, 45%)' : 'transparent' }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className={cn('truncate text-sm', isUnread ? 'font-semibold text-foreground' : 'font-medium text-foreground')}>
                          {msg.subject}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">{msg.senderName}</p>
                      </div>
                      <span className="flex-shrink-0 text-xs text-muted-foreground">{timeAgo(msg.createdAt)}</span>
                    </button>
                  );
                })}
                <Button variant="outline" size="sm" className="mt-2 w-full" onClick={() => setComposeOpen(true)}>
                  <Plus className="mr-1 h-3 w-3" />
                  New message
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="mb-3 font-display text-base font-semibold text-foreground">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              {
                label: 'Request refill',
                icon: PenLine,
                to: '/prescriptions',
                bg: 'var(--indigo-50)',
                color: 'var(--indigo-600)',
              },
              {
                label: 'View lab results',
                icon: Snowflake,
                to: '/lab-results',
                bg: 'var(--sage-100)',
                color: 'var(--sage-700)',
              },
              {
                label: 'Complete forms',
                icon: FileText,
                to: '/forms',
                bg: 'hsl(38, 100%, 95%)',
                color: 'hsl(38, 85%, 38%)',
              },
              {
                label: 'Telehealth visit',
                icon: Video,
                to: '/appointments',
                bg: 'hsl(280, 50%, 95%)',
                color: 'hsl(280, 45%, 50%)',
              },
            ].map(({ label, icon: Icon, to, bg, color }) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                className="quick-action-tile brand-card"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{ background: bg, color }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>

        {/* Lab results preview */}
        <div className="brand-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-foreground">Recent Lab Results</h2>
            <button
              onClick={() => navigate('/lab-results')}
              className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View all results <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          {recentLabs.length === 0 ? (
            <div className="py-4 text-center">
              <Snowflake className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No lab results on file. Results from your provider will appear here when ready.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentLabs.map((lab) => (
                <button
                  key={lab.id}
                  onClick={() => navigate('/lab-results')}
                  className="flex w-full items-center gap-4 rounded-xl p-3 text-left transition-colors hover:bg-muted"
                  style={{ background: 'var(--surface-tint)' }}
                >
                  <div
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg"
                    style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
                  >
                    <Snowflake className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{lab.testName}</p>
                    <p className="text-xs text-muted-foreground">Ordered by {lab.orderedBy}</p>
                  </div>
                  <span className={cn('status-badge', `status-${lab.status}`)}>{lab.status}</span>
                  {!lab.isNormal && (
                    <span className="status-badge status-cancelled">Abnormal</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <BookAppointmentDialog open={bookOpen} onOpenChange={setBookOpen} />
      <ComposeMessageDialog open={composeOpen} onOpenChange={setComposeOpen} />
    </AppShell>
  );
}