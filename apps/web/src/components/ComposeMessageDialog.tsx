import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useMessageStore } from '@/stores/useMessageStore';
import { useAuthStore } from '@/stores/useAuthStore';

interface ComposeMessageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CARE_TEAM_ID = 'care-team';
const CARE_TEAM_NAME = 'Care Team';

export function ComposeMessageDialog({ open, onOpenChange }: ComposeMessageDialogProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const sendMessage = useMessageStore((s) => s.sendMessage);
  const setActiveThread = useMessageStore((s) => s.setActiveThread);

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = () => {
    const errs: Record<string, string> = {};
    if (!subject.trim()) errs.subject = 'Subject and message are required';
    if (!body.trim()) errs.body = 'Subject and message are required';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (!currentUser) return;
    const threadId = crypto.randomUUID();
    sendMessage({
      threadId,
      senderId: currentUser.id,
      senderName: `${currentUser.firstName} ${currentUser.lastName}`,
      recipientId: CARE_TEAM_ID,
      subject,
      body,
      isEncrypted: true,
    });
    setActiveThread(threadId);
    toast.success('Message sent securely to your care team.');
    onOpenChange(false);
    setSubject('');
    setBody('');
    setErrors({});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">New Secure Message</DialogTitle>
          <p className="text-sm text-muted-foreground">
            To: {CARE_TEAM_NAME} &bull; End-to-end encrypted
          </p>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label>Subject</Label>
            <Input
              className="mt-1"
              placeholder="What's this about?"
              value={subject}
              onChange={(e) => { setSubject(e.target.value); setErrors({}); }}
            />
            {errors.subject && <p className="mt-1 text-xs text-destructive">{errors.subject}</p>}
          </div>
          <div>
            <Label>Message</Label>
            <Textarea
              className="mt-1"
              placeholder="Write your message here…"
              rows={5}
              value={body}
              onChange={(e) => { setBody(e.target.value); setErrors({}); }}
            />
            {errors.body && <p className="mt-1 text-xs text-destructive">{errors.body}</p>}
          </div>
        </div>
        <DialogFooter className="gap-2">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSubmit}>Send securely</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
