import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Video } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center" style={{ background: 'var(--surface-tint)' }}>
      <div
        className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl"
        style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
      >
        <Video className="h-8 w-8" />
      </div>
      <p
        className="font-display text-7xl font-bold"
        style={{ color: 'hsl(155, 30%, 45%)' }}
      >
        404
      </p>
      <h1 className="mt-3 font-display text-2xl font-bold text-foreground">
        Page not found
      </h1>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        That page doesn't seem to exist. It may have moved, or the link might be incorrect. Your health data is right where you left it.
      </p>
      <Button className="mt-8" size="lg" onClick={() => navigate('/dashboard')}>
        Back to dashboard
      </Button>
    </div>
  );
}
