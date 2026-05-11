import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLabStore } from '@/stores/useLabStore';
import {Snowflake, AlertTriangle, ChevronDown, ChevronUp, X} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { LabResult } from '@/types';

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function LabResultsPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchLabResults = useLabStore((s) => s.fetchLabResults);
  useEffect(() => {
    fetchLabResults();
  }, [fetchLabResults]);
  // === end auto fetch-on-mount ===

  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const labResults = useLabStore((s) => s.labResults);
  const markReviewed = useLabStore((s) => s.markReviewed);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<LabResult | null>(null);

  const userId = currentUser?.id ?? '';

  const myResults = useMemo(
    () => labResults.filter((r) => r.patientId === userId),
    [labResults, userId]
  );

  const availableCount = useMemo(
    () => myResults.filter((r) => r.status === 'available').length,
    [myResults]
  );

  const handleMarkReviewed = (id: string) => {
    markReviewed(id);
    toast.success('Result marked as reviewed.');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-foreground">Lab Results</h1>
            {availableCount > 0 && (
              <span
                className="flex h-6 items-center rounded-full px-2.5 text-xs font-bold"
                style={{ background: 'hsl(155, 30%, 45%)', color: 'hsl(0,0%,98%)' }}
              >
                {availableCount} new
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Results are shared securely and directly from your lab or provider.
          </p>
        </div>

        {/* List */}
        {myResults.length === 0 ? (
          <div className="brand-card py-16 text-center">
            <Snowflake className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <h3 className="font-display text-base font-semibold text-foreground">No lab results on file</h3>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
              When your provider orders tests and results are ready, you'll see them here. Check back after your next appointment.
            </p>
            <Button
              className="mt-4"
              variant="outline"
              onClick={() => navigate('/messages')}
            >
              Message your care team
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {myResults.map((lab) => {
              const isExpanded = expandedId === lab.id;
              return (
                <div key={lab.id} className="brand-card overflow-hidden">
                  <div className="flex items-start gap-4 p-5">
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                      style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
                    >
                      <Snowflake className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-display font-semibold text-foreground">{lab.testName}</p>
                          <p className="text-sm text-muted-foreground">Ordered by {lab.orderedBy}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={cn('status-badge', `status-${lab.status}`)}>
                            {lab.status.charAt(0).toUpperCase() + lab.status.slice(1)}
                          </span>
                          {!lab.isNormal && (
                            <span className="status-badge status-cancelled flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              Abnormal
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Result date: {formatDate(lab.resultDate)}
                      </p>
                      {lab.status === 'available' && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setExpandedId(isExpanded ? null : lab.id)}
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="mr-1 h-3 w-3" /> Hide details
                              </>
                            ) : (
                              <>
                                <ChevronDown className="mr-1 h-3 w-3" /> View details
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleMarkReviewed(lab.id)}
                          >
                            Mark as reviewed
                          </Button>
                        </div>
                      )}
                      {lab.status === 'reviewed' && (
                        <div className="mt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDetailItem(lab)}
                          >
                            <ChevronDown className="mr-1 h-3 w-3" /> View details
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                  {isExpanded && lab.resultSummary && (
                    <div className="border-t border-border px-5 py-4" style={{ background: 'var(--surface-tint)' }}>
                      <p className="text-sm font-medium text-foreground">Result Summary</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{lab.resultSummary}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={!!detailItem} onOpenChange={() => setDetailItem(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">{detailItem?.testName}</DialogTitle>
            <DialogClose asChild>
              <button className="absolute right-4 top-4 text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </DialogClose>
          </DialogHeader>
          {detailItem && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn('status-badge', `status-${detailItem.status}`)}>
                  {detailItem.status}
                </span>
                {!detailItem.isNormal && (
                  <span className="status-badge status-cancelled flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Abnormal
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Ordered by</p>
                  <p className="font-medium text-foreground">{detailItem.orderedBy}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Result date</p>
                  <p className="font-medium text-foreground">{formatDate(detailItem.resultDate)}</p>
                </div>
              </div>
              {detailItem.resultSummary && (
                <div className="rounded-xl p-4" style={{ background: 'var(--surface-tint)' }}>
                  <p className="text-xs font-medium text-muted-foreground">Summary</p>
                  <p className="mt-1 text-sm text-foreground">{detailItem.resultSummary}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}