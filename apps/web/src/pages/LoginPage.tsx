import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Video } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Please enter a valid email address';
    if (!password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    const result = login(email, password);
    setLoading(false);
    if (!result.ok) {
      setErrors({ form: 'Incorrect email or password. Please try again.' });
      return;
    }
    if (result.requiresMfa) {
      navigate('/mfa-verify');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Brand panel */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden">
        <img
          src="https://images.pexels.com/photos/5203594/pexels-photo-5203594.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
          alt="Modern hospital corridor with natural light"
          crossOrigin="anonymous"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, rgba(38,102,71,0.7), rgba(38,102,71,0.85))' }}
        />
        <div className="relative z-10 p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-card/20 backdrop-blur-sm">
              <Video className="h-5 w-5" style={{ color: 'hsl(0,0%,98%)' }} />
            </div>
            <span className="font-display text-lg font-bold" style={{ color: 'hsl(0,0%,98%)' }}>
              MediConnect
            </span>
          </div>
        </div>
        <div className="relative z-10 p-10">
          <div
            className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium"
            style={{ background: 'rgba(255,255,255,0.15)', color: 'hsl(0,0%,98%)' }}
          >
            <Shield className="h-3.5 w-3.5" />
            HIPAA Compliant &bull; Encrypted
          </div>
          <h2 className="font-display text-3xl font-bold leading-tight" style={{ color: 'hsl(0,0%,98%)' }}>
            Your health,<br />always at hand.
          </h2>
          <p className="mt-3 text-base leading-relaxed" style={{ color: 'hsl(155, 60%, 88%)' }}>
            Manage appointments, review lab results, message your care team, and complete forms — securely, from anywhere.
          </p>
        </div>
      </div>

      {/* Login form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        {/* Mobile logo */}
        <div className="mb-8 flex flex-col items-center lg:hidden">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ background: 'hsl(155, 30%, 45%)' }}
          >
            <Video className="h-6 w-6" style={{ color: 'hsl(0,0%,98%)' }} />
          </div>
          <span className="mt-3 font-display text-xl font-bold text-foreground">MediConnect</span>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="font-display text-2xl font-bold text-foreground">Welcome back</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to your patient portal</p>
          </div>

          {errors.form && (
            <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="mt-1"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrors({}); }}
                onBlur={() => {
                  if (email && !/\S+@\S+\.\S+/.test(email)) {
                    setErrors((p) => ({ ...p, email: 'Please enter a valid email address' }));
                  }
                }}
              />
              {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="mt-1"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors({}); }}
              />
              {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/signup" className="font-medium text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
