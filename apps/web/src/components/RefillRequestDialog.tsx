import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useRefillStore } from '@/stores/useRefillStore';
import { useAuthStore } from '@/stores/useAuthStore';

interface RefillRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RefillRequestDialog({ open, onOpenChange }: RefillRequestDialogProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const submitRefillRequest = useRefillStore((s) => s.submitRefillRequest);

  const [medicationName, setMedicationName] = useState('');
  const [dosage, setDosage] = useState('');
  const [pharmacy, setPharmacy] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = () => {
    const errs: Record<string, string> = {};
    if (!medicationName.trim()) errs.medicationName = 'Medication name is required';
    if (!pharmacy.trim()) errs.pharmacy = 'Pharmacy is required';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (!currentUser) return;
    submitRefillRequest({
      patientId: currentUser.id,
      medicationName,
      dosage,
      pharmacy,
      requestNote,
    });
    toast.success('Refill request submitted. Your provider will respond within 2 business days.');
    onOpenChange(false);
    setMedicationName('');
    setDosage('');
    setPharmacy('');
    setRequestNote('');
    setErrors({});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">Request a Refill</DialogTitle>
          <p className="text-sm text-muted-foreground">Your provider will review within 2 business days.</p>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label>Medication name</Label>
            <Input
              className="mt-1"
              placeholder="e.g. Lisinopril"
              value={medicationName}
              onChange={(e) => { setMedicationName(e.target.value); setErrors((p) => ({ ...p, medicationName: '' })); }}
            />
            {errors.medicationName && <p className="mt-1 text-xs text-destructive">{errors.medicationName}</p>}
          </div>
          <div>
            <Label>Dosage</Label>
            <Input
              className="mt-1"
              placeholder="e.g. 10mg daily"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
            />
          </div>
          <div>
            <Label>Preferred pharmacy</Label>
            <Input
              className="mt-1"
              placeholder="e.g. CVS on Main St"
              value={pharmacy}
              onChange={(e) => { setPharmacy(e.target.value); setErrors((p) => ({ ...p, pharmacy: '' })); }}
            />
            {errors.pharmacy && <p className="mt-1 text-xs text-destructive">{errors.pharmacy}</p>}
          </div>
          <div>
            <Label>Note to provider (optional)</Label>
            <Textarea
              className="mt-1"
              placeholder="Any additional context…"
              rows={3}
              value={requestNote}
              onChange={(e) => setRequestNote(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSubmit}>Submit refill request</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
