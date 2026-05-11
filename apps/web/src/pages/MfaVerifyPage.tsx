import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShieldCheck, Video } from 'lucide-react';

export default function MfaVerifyPage() {
  const navigate = useNavigate();
  const verifyMfa = useAuthStore((s) => s.verifyMfa);
  const mfaPending = useAuthStore((s) => s.mfaPending);

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!mfaPending) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || code.length !== 6) {
      setError('Please enter your 6-digit verification code');
      return;
    }
    setLoading(true);
    const result = verifyMfa(code);
    setLoading(false);
    if (!result.ok) {
      setError('That code is incorrect or expired. Try again.');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-6"
      style={{ background: 'var(--surface-tint)' }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ background: 'hsl(155, 30%, 45%)' }}
          >
            <ShieldCheck className="h-7 w-7" style={{ color: 'hsl(0,0%,98%)' }} />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Video className="h-4 w-4 text-primary" />
            <span className="font-display font-bold text-foreground">MediConnect</span>
          </div>
        </div>

        <div className="brand-card p-8">
          <div className="mb-6 text-center">
            <h1 className="font-display text-2xl font-bold text-foreground">
              Two-factor verification
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter the 6-digit code from your authenticator app to continue. This is a quick
              security step to protect your account.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="code">Verification code</Label>
              <Input
                id="code"
                className="mt-1 text-center text-xl tracking-[0.5em]"
                placeholder="000000"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Verifying…' : 'Verify and sign in'}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <Link
              to="/login"
              className="text-sm text-muted-foreground hover:text-foreground hover:underline"
            >
              ← Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
