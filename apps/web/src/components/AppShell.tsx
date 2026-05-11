import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMessageStore } from '@/stores/useMessageStore';
import { useIntakeStore } from '@/stores/useIntakeStore';
import { useAppointmentStore } from '@/stores/useAppointmentStore';
import {Home, Calendar, Mail, Snowflake, FileText, PenLine, Settings, LogOut, Menu, X, Video, ChevronDown} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/appointments', label: 'Appointments', icon: Calendar },
  { to: '/messages', label: 'Messages', icon: Mail },
  { to: '/lab-results', label: 'Lab Results', icon: Snowflake },
  { to: '/forms', label: 'Forms', icon: FileText },
  { to: '/prescriptions', label: 'Prescriptions', icon: PenLine },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const logout = useAuthStore((s) => s.logout);
  const messages = useMessageStore((s) => s.messages);
  const forms = useIntakeStore((s) => s.forms);
  const appointments = useAppointmentStore((s) => s.appointments);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = messages.filter(
    (m) => !m.isRead && currentUser && m.recipientId === currentUser.id
  ).length;

  const pendingFormsCount = forms.filter(
    (f) => currentUser && f.patientId === currentUser.id && (f.status === 'draft' || (f.status !== 'submitted' && f.status !== 'signed'))
  ).length;

  const upcomingApptCount = appointments.filter(
    (a) =>
      currentUser &&
      a.patientId === currentUser.id &&
      (a.status === 'scheduled' || a.status === 'confirmed')
  ).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getBadge = (to: string) => {
    if (to === '/messages' && unreadCount > 0) return unreadCount;
    if (to === '/forms' && pendingFormsCount > 0) return pendingFormsCount;
    if (to === '/appointments' && upcomingApptCount > 0) return upcomingApptCount;
    return null;
  };

  const initials = currentUser
    ? `${currentUser.firstName?.[0] ?? ''}${currentUser.lastName?.[0] ?? ''}`.toUpperCase()
    : '?';

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-foreground/20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'sidebar-nav fixed inset-y-0 left-0 z-30 flex w-64 flex-col transition-transform duration-300 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand */}
        <div className="flex h-16 items-center gap-3 border-b border-border px-5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: 'hsl(155, 30%, 45%)' }}
          >
            <Video className="h-4 w-4" style={{ color: 'hsl(0,0%,98%)' }} />
          </div>
          <span className="font-display text-base font-bold text-foreground">MediConnect</span>
          <button
            className="ml-auto lg:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Navigation
          </p>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const badge = getBadge(to);
            return (
              <NavLink
                key={to}
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors mb-0.5',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )
                }
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="flex-1">{label}</span>
                {badge !== null && (
                  <span
                    className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold"
                    style={{
                      background: 'hsl(230, 50%, 55%)',
                      color: 'hsl(0,0%,98%)',
                    }}
                  >
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User profile */}
        <div className="border-t border-border p-3">
          <div className="relative">
            <button
              className="flex w-full items-center gap-3 rounded-lg p-2 hover:bg-muted transition-colors"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <div
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold"
                style={{ background: 'hsl(155, 30%, 45%)', color: 'hsl(0,0%,98%)' }}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-medium text-foreground">
                  {currentUser?.firstName} {currentUser?.lastName}
                </p>
                <p className="truncate text-xs text-muted-foreground">{currentUser?.email}</p>
              </div>
              <ChevronDown
                className={cn(
                  'h-4 w-4 text-muted-foreground transition-transform',
                  profileOpen && 'rotate-180'
                )}
              />
            </button>
            {profileOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-1 rounded-lg border border-border bg-card shadow-lg">
                <NavLink
                  to="/settings"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-t-lg transition-colors"
                  onClick={() => setProfileOpen(false)}
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </NavLink>
                <button
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-b-lg transition-colors"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile topbar */}
        <header className="flex h-16 items-center gap-4 border-b border-border bg-card px-4 lg:hidden">
          <button
            className="text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-lg"
              style={{ background: 'hsl(155, 30%, 45%)' }}
            >
              <Video className="h-3.5 w-3.5" style={{ color: 'hsl(0,0%,98%)' }} />
            </div>
            <span className="font-display text-sm font-bold text-foreground">MediConnect</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto" style={{ background: 'var(--surface-tint)' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
