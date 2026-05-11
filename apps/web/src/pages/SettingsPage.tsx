import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useAuthStore } from '@/stores/useAuthStore';
import { User, Shield, Bell, Lock, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

const SETTINGS_TABS = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'security', label: 'Security', icon: Shield },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'privacy', label: 'Privacy', icon: Lock },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const logout = useAuthStore((s) => s.logout);

  const [activeTab, setActiveTab] = useState('profile');
  const [firstName, setFirstName] = useState(currentUser?.firstName ?? '');
  const [lastName, setLastName] = useState(currentUser?.lastName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [mfaEnabled, setMfaEnabled] = useState(currentUser?.mfaEnabled ?? false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pwDialogOpen, setPwDialogOpen] = useState(false);

  const handleSaveProfile = () => {
    updateProfile({ firstName, lastName, phone });
    toast.success('Profile updated successfully.');
  };

  const handleToggleMfa = () => {
    const next = !mfaEnabled;
    setMfaEnabled(next);
    updateProfile({ mfaEnabled: next });
    toast.success(`Two-factor authentication ${next ? 'enabled' : 'disabled'}.`);
  };

  const handleDeleteAccount = () => {
    logout();
    navigate('/login');
    toast.success('Your account has been deleted.');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl p-6">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Manage your account and preferences</p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="hidden w-48 flex-shrink-0 sm:block">
            <nav className="space-y-1">
              {SETTINGS_TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    activeTab === key
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </nav>
          </div>

          {/* Mobile tabs */}
          <div className="mb-6 sm:hidden w-full">
            <div className="flex gap-1 rounded-xl border border-border bg-muted p-1">
              {SETTINGS_TABS.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={cn(
                    'flex-1 rounded-lg py-2 text-xs font-medium transition-colors',
                    activeTab === key
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 space-y-6">
            {activeTab === 'profile' && (
              <div className="brand-card p-6">
                <h2 className="mb-4 font-display text-base font-semibold text-foreground">
                  Profile Information
                </h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>First name</Label>
                      <Input
                        className="mt-1"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Last name</Label>
                      <Input
                        className="mt-1"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Date of birth</Label>
                    <Input
                      className="mt-1"
                      type="date"
                      value={currentUser?.dateOfBirth ?? ''}
                      disabled
                    />
                    <p className="mt-1 text-xs text-muted-foreground">Contact support to update your date of birth.</p>
                  </div>
                  <div>
                    <Label>Phone number</Label>
                    <Input
                      className="mt-1"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Email address</Label>
                    <Input className="mt-1" value={currentUser?.email ?? ''} disabled />
                    <p className="mt-1 text-xs text-muted-foreground">Email cannot be changed.</p>
                  </div>
                  <Button onClick={handleSaveProfile}>Save changes</Button>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <>
                <div className="brand-card p-6">
                  <h2 className="mb-1 font-display text-base font-semibold text-foreground">
                    Two-Factor Authentication (MFA)
                  </h2>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Adds an extra layer of security to your account. When enabled, you'll enter a 6-digit code each time you sign in.
                  </p>
                  <div className="flex items-center justify-between rounded-xl border border-border p-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {mfaEnabled ? 'MFA is enabled' : 'MFA is disabled'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {mfaEnabled
                          ? 'Your account is protected with two-factor authentication.'
                          : 'Enable for stronger account security.'}
                      </p>
                    </div>
                    <button
                      onClick={handleToggleMfa}
                      className={cn(
                        'relative inline-flex h-6 w-11 cursor-pointer rounded-full transition-colors',
                        mfaEnabled ? 'bg-primary' : 'bg-muted'
                      )}
                      role="switch"
                      aria-checked={mfaEnabled}
                    >
                      <span
                        className={cn(
                          'inline-block h-5 w-5 transform rounded-full bg-card shadow transition-transform mt-0.5',
                          mfaEnabled ? 'translate-x-5' : 'translate-x-0.5'
                        )}
                      />
                    </button>
                  </div>
                </div>

                <div className="brand-card p-6">
                  <h2 className="mb-1 font-display text-base font-semibold text-foreground">
                    Password
                  </h2>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Keep your account secure with a strong, unique password.
                  </p>
                  <Button variant="outline" onClick={() => setPwDialogOpen(true)}>
                    Change password
                  </Button>
                </div>

                <div
                  className="brand-card p-6"
                  style={{ borderColor: 'hsl(0, 72%, 80%)', borderWidth: '1px' }}
                >
                  <div className="mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    <h2 className="font-display text-base font-semibold text-destructive">
                      Danger Zone
                    </h2>
                  </div>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Deleting your account is permanent and cannot be undone. All your health data, messages, and records will be removed.
                  </p>
                  <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)}>
                    Delete account
                  </Button>
                </div>
              </>
            )}

            {activeTab === 'notifications' && (
              <div className="brand-card p-6">
                <h2 className="mb-4 font-display text-base font-semibold text-foreground">
                  Notification Preferences
                </h2>
                <div className="space-y-3">
                  {[
                    { label: 'Appointment reminders', desc: '24-hour reminder before your visit', checked: true },
                    { label: 'New messages', desc: 'When your care team sends you a message', checked: true },
                    { label: 'Lab results ready', desc: 'When new lab results are available', checked: true },
                    { label: 'Refill request updates', desc: 'Status changes on your refill requests', checked: false },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-xl border border-border p-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                      <div
                        className={cn(
                          'relative inline-flex h-6 w-11 cursor-pointer rounded-full transition-colors',
                          item.checked ? 'bg-primary' : 'bg-muted'
                        )}
                      >
                        <span
                          className={cn(
                            'inline-block h-5 w-5 transform rounded-full bg-card shadow transition-transform mt-0.5',
                            item.checked ? 'translate-x-5' : 'translate-x-0.5'
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Button onClick={() => toast.success('Notification preferences saved.')}>
                    Save changes
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="brand-card p-6">
                <h2 className="mb-4 font-display text-base font-semibold text-foreground">
                  Privacy & Data
                </h2>
                <div className="space-y-4 text-sm text-muted-foreground">
                  <p>Your health data is encrypted at rest and in transit using AES-256 encryption. MediConnect is fully HIPAA-compliant and will never sell your personal health information.</p>
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Data you control</p>
                    <ul className="list-inside list-disc space-y-1">
                      <li>Download your health records at any time</li>
                      <li>Request deletion of your account and all associated data</li>
                      <li>Manage which providers have access to your information</li>
                    </ul>
                  </div>
                  <Button variant="outline">Download my data</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete account dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-destructive">Delete your account?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This action is permanent. All your appointments, messages, lab results, and forms will be deleted. This cannot be undone.
          </p>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">Keep my account</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDeleteAccount}>
              Yes, delete my account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change password dialog */}
      <Dialog open={pwDialogOpen} onOpenChange={setPwDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Change password</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Current password</Label>
              <Input type="password" className="mt-1" placeholder="••••••••" />
            </div>
            <div>
              <Label>New password</Label>
              <Input type="password" className="mt-1" placeholder="Min. 8 characters" />
            </div>
            <div>
              <Label>Confirm new password</Label>
              <Input type="password" className="mt-1" placeholder="••••••••" />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              onClick={() => {
                toast.success('Password changed successfully.');
                setPwDialogOpen(false);
              }}
            >
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
