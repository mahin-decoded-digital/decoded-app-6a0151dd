import { useState, useMemo, useEffect } from 'react'
import { AppShell } from '@/components/AppShell';
import { RefillRequestDialog } from '@/components/RefillRequestDialog';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/useAuthStore';
import { useRefillStore } from '@/stores/useRefillStore';
import {PenLine, Plus, Clock} from 'lucide-react';
import { cn } from '@/lib/utils';

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function PrescriptionsPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchRefillRequests = useRefillStore((s) => s.fetchRefillRequests);
  useEffect(() => {
    fetchRefillRequests();
  }, [fetchRefillRequests]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore((s) => s.currentUser);
  const requests = useRefillStore((s) => s.requests);
  const [refillOpen, setRefillOpen] = useState(false);

  const userId = currentUser?.id ?? '';

  const myRequests = useMemo(
    () => requests.filter((r) => r.patientId === userId),
    [requests, userId]
  );

  const STATUS_LABEL: Record<string, string> = {
    pending: 'Pending',
    approved: 'Approved',
    denied: 'Denied',
    'sent-to-pharmacy': 'Sent to Pharmacy',
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Prescriptions</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Your provider will review refill requests within 2 business days.
            </p>
          </div>
          <Button onClick={() => setRefillOpen(true)}>
            <Plus className="mr-1 h-4 w-4" />
            + Request refill
          </Button>
        </div>

        {/* List */}
        {myRequests.length === 0 ? (
          <div className="brand-card py-16 text-center">
            <PenLine className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <h3 className="font-display text-base font-semibold text-foreground">
              No refill requests yet
            </h3>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
              Need a prescription renewed? Submit a request and your provider will review it within 2 business days.
            </p>
            <Button className="mt-4" onClick={() => setRefillOpen(true)}>
              + Request refill
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {myRequests.map((req) => (
              <div key={req.id} className="brand-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                      style={{ background: 'var(--indigo-50)', color: 'var(--indigo-600)' }}
                    >
                      <PenLine className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-display font-semibold text-foreground">{req.medicationName}</p>
                      {req.dosage && (
                        <p className="text-sm text-muted-foreground">{req.dosage}</p>
                      )}
                      <p className="text-sm text-muted-foreground">Pharmacy: {req.pharmacy}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={cn('status-badge', `status-${req.status}`)}>
                      {STATUS_LABEL[req.status] ?? req.status}
                    </span>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      Submitted {formatDate(req.createdAt)}
                    </div>
                  </div>
                </div>
                {req.requestNote && (
                  <div className="mt-3 rounded-xl p-3 text-sm text-muted-foreground" style={{ background: 'var(--surface-tint)' }}>
                    <span className="font-medium text-foreground">Your note: </span>
                    {req.requestNote}
                  </div>
                )}
                {req.providerNote && (
                  <div
                    className="mt-2 rounded-xl p-3 text-sm"
                    style={{ background: 'var(--sage-50)', color: 'var(--sage-700)' }}
                  >
                    <span className="font-medium">Provider note: </span>
                    {req.providerNote}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <RefillRequestDialog open={refillOpen} onOpenChange={setRefillOpen} />
    </AppShell>
  );
}