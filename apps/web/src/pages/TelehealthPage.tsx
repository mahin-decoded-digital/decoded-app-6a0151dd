import { useState, useMemo, useEffect } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { useAppointmentStore } from '@/stores/useAppointmentStore';
import {
  ChevronLeft,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Phone,
  Send,
  ChevronRight,
  ChevronLeft as ChevronLeftIcon,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TelehealthPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchAppointments = useAppointmentStore((s) => s.fetchAppointments);
  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);
  // === end auto fetch-on-mount ===

  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();
  const appointments = useAppointmentStore((s) => s.appointments);

  // All hooks before any conditional return
  const appointment = useMemo(
    () => (appointmentId ? appointments.find((a) => a.id === appointmentId) : undefined),
    [appointments, appointmentId]
  );

  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [endDialogOpen, setEndDialogOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatLog, setChatLog] = useState<{ text: string; sender: 'me' | 'provider' }[]>([
    { text: 'Hello! Ready whenever you are.', sender: 'provider' },
  ]);

  // Guards after all hooks
  if (!appointmentId) return <Navigate to="/appointments" replace />;
  if (!appointment) return <Navigate to="/appointments" replace />;

  const handleSendChat = () => {
    if (!chatMessage.trim()) return;
    setChatLog((prev) => [...prev, { text: chatMessage, sender: 'me' }]);
    setChatMessage('');
    setTimeout(() => {
      setChatLog((prev) => [
        ...prev,
        { text: "I'm reviewing your notes now.", sender: 'provider' },
      ]);
    }, 1500);
  };

  return (
    <AppShell>
      <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 4rem)' }}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/appointments')}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Appointments
            </button>
            <div className="h-4 w-px bg-border" />
            <div>
              <p className="font-display text-sm font-semibold text-foreground">
                {appointment.providerName}
              </p>
              <p className="text-xs text-muted-foreground">
                {appointment.specialty} &bull; {appointment.date} at {appointment.time}
              </p>
            </div>
          </div>
          <div
            className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
            style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-current" />
            Session in progress
          </div>
        </div>

        {/* Video area */}
        <div className="flex flex-1 overflow-hidden">
          <div
            className="relative flex flex-1 flex-col items-center justify-center"
            style={{ background: 'hsl(220, 20%, 12%)' }}
          >
            {/* Provider video placeholder */}
            <div
              className="flex h-64 w-96 flex-col items-center justify-center rounded-2xl"
              style={{ background: 'hsl(220, 20%, 18%)' }}
            >
              <div
                className="flex h-20 w-20 items-center justify-center rounded-full"
                style={{ background: 'hsl(155, 30%, 45%)' }}
              >
                <User className="h-10 w-10" style={{ color: 'hsl(0,0%,98%)' }} />
              </div>
              <p className="mt-3 text-sm font-medium" style={{ color: 'hsl(0,0%,75%)' }}>
                {appointment.providerName}
              </p>
              <p className="text-xs" style={{ color: 'hsl(0,0%,55%)' }}>
                Provider
              </p>
            </div>

            {/* Self video (PIP) */}
            <div
              className="absolute bottom-6 right-6 flex h-24 w-32 flex-col items-center justify-center rounded-xl border-2"
              style={{ background: 'hsl(220, 20%, 22%)', borderColor: 'hsl(155, 30%, 45%)' }}
            >
              {cameraOff ? (
                <div className="flex flex-col items-center gap-1">
                  <VideoOff className="h-6 w-6" style={{ color: 'hsl(0,0%,60%)' }} />
                  <span className="text-xs" style={{ color: 'hsl(0,0%,60%)' }}>
                    Camera off
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1">
                  <User className="h-8 w-8" style={{ color: 'hsl(0,0%,75%)' }} />
                  <span className="text-xs" style={{ color: 'hsl(0,0%,75%)' }}>
                    You
                  </span>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-4">
              <button
                onClick={() => setMicMuted(!micMuted)}
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-full transition-colors',
                  micMuted ? 'bg-destructive text-destructive-foreground' : ''
                )}
                style={!micMuted ? { background: 'hsl(220, 20%, 28%)', color: 'hsl(0,0%,90%)' } : {}}
                title={micMuted ? 'Unmute' : 'Mute'}
              >
                {micMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
              <button
                onClick={() => setCameraOff(!cameraOff)}
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-full transition-colors',
                  cameraOff ? 'bg-destructive text-destructive-foreground' : ''
                )}
                style={!cameraOff ? { background: 'hsl(220, 20%, 28%)', color: 'hsl(0,0%,90%)' } : {}}
                title={cameraOff ? 'Turn on camera' : 'Turn off camera'}
              >
                {cameraOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
              </button>
              <button
                onClick={() => setEndDialogOpen(true)}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive text-destructive-foreground transition-opacity hover:opacity-90"
                title="End call"
              >
                <Phone className="h-5 w-5 rotate-[135deg]" />
              </button>
            </div>

            {/* Sidebar toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full"
              style={{ background: 'hsl(220, 20%, 28%)', color: 'hsl(0,0%,75%)' }}
            >
              {sidebarOpen ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeftIcon className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Sidebar */}
          {sidebarOpen && (
            <div className="flex w-72 flex-col border-l border-border bg-card">
              <div className="border-b border-border px-4 py-3">
                <p className="font-display text-sm font-semibold text-foreground">Session Chat</p>
                <p className="text-xs text-muted-foreground">Secure in-session messages</p>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {chatLog.map((msg, i) => (
                  <div
                    key={i}
                    className={cn('flex', msg.sender === 'me' ? 'justify-end' : 'justify-start')}
                  >
                    <div
                      className="max-w-[80%] rounded-2xl px-3 py-2 text-sm"
                      style={
                        msg.sender === 'me'
                          ? { background: 'hsl(155, 30%, 45%)', color: 'hsl(0,0%,98%)' }
                          : { background: 'hsl(var(--muted))' }
                      }
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-border p-3">
                <div className="flex gap-2">
                  <input
                    className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Type a message…"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendChat();
                    }}
                  />
                  <Button size="icon" onClick={handleSendChat} className="flex-shrink-0">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* End call dialog */}
      <Dialog open={endDialogOpen} onOpenChange={setEndDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">End this call?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to end this telehealth session with{' '}
            {appointment.providerName}?
          </p>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">Stay in call</Button>
            </DialogClose>
            <Button variant="destructive" onClick={() => navigate('/appointments')}>
              End call
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}