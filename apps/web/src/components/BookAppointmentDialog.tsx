import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAppointmentStore } from '@/stores/useAppointmentStore';
import { useAuthStore } from '@/stores/useAuthStore';

const PROVIDERS = [
  { name: 'Dr. Sarah Chen', specialty: 'Primary Care' },
  { name: 'Dr. Marcus Webb', specialty: 'Cardiology' },
  { name: 'Dr. Priya Nair', specialty: 'Dermatology' },
  { name: 'Dr. James Okafor', specialty: 'Orthopedics' },
  { name: 'Dr. Elena Vasquez', specialty: 'Neurology' },
];

interface BookAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BookAppointmentDialog({ open, onOpenChange }: BookAppointmentDialogProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const bookAppointment = useAppointmentStore((s) => s.bookAppointment);

  const [providerIdx, setProviderIdx] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState<'in-person' | 'telehealth'>('in-person');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!providerIdx) errs.provider = 'Please choose a provider';
    if (!date || !time) errs.datetime = 'Please select a date and time';
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (!currentUser) return;
    const provider = PROVIDERS[Number(providerIdx)];
    bookAppointment({
      patientId: currentUser.id,
      providerName: provider.name,
      specialty: provider.specialty,
      date,
      time,
      type,
      notes,
    });
    toast.success("Appointment booked! You'll receive a reminder 24 hours before.");
    onOpenChange(false);
    setProviderIdx('');
    setDate('');
    setTime('');
    setType('in-person');
    setNotes('');
    setErrors({});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">Book an Appointment</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label>Provider</Label>
            <select
              className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              value={providerIdx}
              onChange={(e) => { setProviderIdx(e.target.value); setErrors((p) => ({ ...p, provider: '' })); }}
            >
              <option value="">Select a provider…</option>
              {PROVIDERS.map((p, i) => (
                <option key={i} value={i}>
                  {p.name} — {p.specialty}
                </option>
              ))}
            </select>
            {errors.provider && <p className="mt-1 text-xs text-destructive">{errors.provider}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Date</Label>
              <Input
                type="date"
                className="mt-1"
                value={date}
                onChange={(e) => { setDate(e.target.value); setErrors((p) => ({ ...p, datetime: '' })); }}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <Label>Time</Label>
              <Input
                type="time"
                className="mt-1"
                value={time}
                onChange={(e) => { setTime(e.target.value); setErrors((p) => ({ ...p, datetime: '' })); }}
              />
            </div>
          </div>
          {errors.datetime && <p className="-mt-2 text-xs text-destructive">{errors.datetime}</p>}

          <div>
            <Label>Appointment Type</Label>
            <div className="mt-1 flex gap-3">
              {(['in-person', 'telehealth'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    type === t
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-input bg-background text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {t === 'in-person' ? 'In-Person' : 'Telehealth'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>Notes (optional)</Label>
            <Textarea
              className="mt-1"
              placeholder="Any details for your provider…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSubmit}>Confirm booking</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
