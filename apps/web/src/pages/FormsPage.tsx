import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useAuthStore } from '@/stores/useAuthStore';
import { useIntakeStore } from '@/stores/useIntakeStore';
import { FileText, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { IntakeForm } from '@/types';

const FORM_TYPE_LABELS: Record<IntakeForm['formType'], string> = {
  'new-patient': 'New Patient Intake',
  'medical-history': 'Medical History',
  'consent': 'Consent Form',
  'insurance': 'Insurance Information',
};

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function FormsPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchIntakeForms = useIntakeStore((s) => s.fetchIntakeForms);
  useEffect(() => {
    fetchIntakeForms();
  }, [fetchIntakeForms]);
  // === end auto fetch-on-mount ===

  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const forms = useIntakeStore((s) => s.forms);
  const createForm = useIntakeStore((s) => s.createForm);

  const [typeDialogOpen, setTypeDialogOpen] = useState(false);
  const [viewForm, setViewForm] = useState<IntakeForm | null>(null);

  const userId = currentUser?.id ?? '';

  const myForms = useMemo(
    () => forms.filter((f) => f.patientId === userId),
    [forms, userId]
  );

  const pendingCount = useMemo(
    () => myForms.filter((f) => f.status !== 'submitted' && f.status !== 'signed').length,
    [myForms]
  );

  const handleCreateForm = (formType: IntakeForm['formType']) => {
    const newId = crypto.randomUUID();
    createForm({
      patientId: userId,
      formType,
      status: 'draft',
      responses: {},
    });
    setTypeDialogOpen(false);
    // Navigate to the form — since createForm appends, we find it by matching newId approach;
    // instead simply navigate after a tick so store updates flush
    const storeState = useIntakeStore.getState();
    const allUserForms = storeState.forms.filter((f) => f.patientId === userId);
    const newest = allUserForms.at(-1);
    if (newest) {
      navigate(`/forms/${newest.id}`);
    }
  };

  const statusGroups: Record<string, IntakeForm[]> = {
    pending: myForms.filter((f) => f.status === 'draft'),
    signed: myForms.filter((f) => f.status === 'signed' || f.status === 'submitted'),
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-foreground">Forms</h1>
              {pendingCount > 0 && (
                <span
                  className="flex h-6 items-center rounded-full px-2.5 text-xs font-bold"
                  style={{ background: 'hsl(38, 85%, 50%)', color: 'hsl(0,0%,98%)' }}
                >
                  {pendingCount} pending
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Forms are encrypted and legally binding once signed.
            </p>
          </div>
          <Button onClick={() => setTypeDialogOpen(true)}>
            <Plus className="mr-1 h-4 w-4" />
            + Start new form
          </Button>
        </div>

        {myForms.length === 0 ? (
          <div className="brand-card py-16 text-center">
            <FileText className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <h3 className="font-display text-base font-semibold text-foreground">No forms waiting</h3>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
              Your care team may send intake or consent forms before your visit. When they do, you'll find and sign them right here.
            </p>
            <Button variant="outline" className="mt-4" onClick={() => navigate('/messages')}>
              Contact your provider
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {statusGroups.pending.length > 0 && (
              <div>
                <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  In Progress
                </h2>
                <div className="space-y-3">
                  {statusGroups.pending.map((form) => (
                    <div key={form.id} className="brand-card flex items-center gap-4 p-5">
                      <div
                        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                        style={{ background: 'hsl(38, 100%, 95%)', color: 'hsl(38, 85%, 38%)' }}
                      >
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="font-display font-semibold text-foreground">
                          {FORM_TYPE_LABELS[form.formType]}
                        </p>
                        <p className="text-sm text-muted-foreground">Started {formatDate(form.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={cn('status-badge', `status-${form.status}`)}>
                          {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
                        </span>
                        <Button size="sm" onClick={() => navigate(`/forms/${form.id}`)}>
                          {form.status === 'draft' ? 'Continue' : 'Start'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {statusGroups.signed.length > 0 && (
              <div>
                <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Completed
                </h2>
                <div className="space-y-3">
                  {statusGroups.signed.map((form) => (
                    <div key={form.id} className="brand-card flex items-center gap-4 p-5">
                      <div
                        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                        style={{ background: 'var(--indigo-50)', color: 'var(--indigo-600)' }}
                      >
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="font-display font-semibold text-foreground">
                          {FORM_TYPE_LABELS[form.formType]}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Submitted {form.signedAt ? formatDate(new Date(form.signedAt)) : formatDate(form.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={cn('status-badge', `status-${form.status}`)}>
                          {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
                        </span>
                        <Button size="sm" variant="outline" onClick={() => setViewForm(form)}>
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Form type selector dialog */}
      <Dialog open={typeDialogOpen} onOpenChange={setTypeDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Start a new form</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            {(Object.entries(FORM_TYPE_LABELS) as [IntakeForm['formType'], string][]).map(
              ([type, label]) => (
                <button
                  key={type}
                  onClick={() => handleCreateForm(type)}
                  className="flex w-full items-center gap-3 rounded-xl border border-border p-4 text-left transition-colors hover:bg-muted"
                >
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
                  >
                    <FileText className="h-4 w-4" />
                  </div>
                  <span className="font-medium text-foreground">{label}</span>
                </button>
              )
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View signed form dialog */}
      <Dialog open={!!viewForm} onOpenChange={() => setViewForm(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {viewForm ? FORM_TYPE_LABELS[viewForm.formType] : ''}
            </DialogTitle>
          </DialogHeader>
          {viewForm && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <span className={cn('status-badge', `status-${viewForm.status}`)}>
                  {viewForm.status}
                </span>
                {viewForm.signedAt && (
                  <span className="text-xs text-muted-foreground">
                    Signed {formatDate(new Date(viewForm.signedAt))}
                  </span>
                )}
              </div>
              {Object.entries(viewForm.responses).length > 0 ? (
                <div className="space-y-2 rounded-xl p-4" style={{ background: 'var(--surface-tint)' }}>
                  {Object.entries(viewForm.responses).map(([key, val]) => (
                    <div key={key}>
                      <p className="text-xs font-medium text-muted-foreground">{key}</p>
                      <p className="text-sm text-foreground">{val}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No responses on file.</p>
              )}
              {viewForm.signatureData && (
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted-foreground">Signature</p>
                  <p className="font-display text-base font-semibold text-foreground">{viewForm.signatureData}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}