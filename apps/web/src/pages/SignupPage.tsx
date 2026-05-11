import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Video } from 'lucide-react';

export default function SignupPage() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    email: '',
    phone: '',
    password: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const setField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.firstName.trim()) errs.firstName = 'First name is required';
    if (!form.lastName.trim()) errs.lastName = 'Last name is required';
    if (!form.dateOfBirth) errs.dateOfBirth = 'Date of birth is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.phone.trim()) errs.phone = 'Phone number is required';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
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
    const result = register({
      ...form,
      mfaEnabled: false,
      role: 'patient',
    });
    setLoading(false);
    if (!result.ok) {
      if (result.error === 'Email already registered') {
        setErrors({ email: 'An account with this email already exists. Sign in instead?' });
      } else {
        setErrors({ form: result.error ?? 'Registration failed. Please try again.' });
      }
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Brand panel */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden">
        <img
          src="https://images.pexels.com/photos/8460373/pexels-photo-8460373.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
          alt="Welcoming nurse at a medical reception desk"
          crossOrigin="anonymous"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, rgba(51,90,167,0.72), rgba(51,90,167,0.88))' }}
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
            Secure &bull; Private &bull; Just for you
          </div>
          <h2 className="font-display text-3xl font-bold leading-tight" style={{ color: 'hsl(0,0%,98%)' }}>
            Start your digital<br />health journey.
          </h2>
          <p className="mt-3 text-base leading-relaxed" style={{ color: 'hsl(230, 60%, 90%)' }}>
            Create your account and get access to your full health portal in seconds. It takes less than two minutes.
          </p>
        </div>
      </div>

      {/* Signup form */}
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
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold text-foreground">Create your account</h1>
            <p className="mt-1 text-sm text-muted-foreground">Join your care team online today</p>
          </div>

          {errors.form && (
            <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  className="mt-1"
                  placeholder="Jane"
                  value={form.firstName}
                  onChange={(e) => setField('firstName', e.target.value)}
                />
                {errors.firstName && <p className="mt-1 text-xs text-destructive">{errors.firstName}</p>}
              </div>
              <div>
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  className="mt-1"
                  placeholder="Doe"
                  value={form.lastName}
                  onChange={(e) => setField('lastName', e.target.value)}
                />
                {errors.lastName && <p className="mt-1 text-xs text-destructive">{errors.lastName}</p>}
              </div>
            </div>
            <div>
              <Label htmlFor="dob">Date of birth</Label>
              <Input
                id="dob"
                type="date"
                className="mt-1"
                value={form.dateOfBirth}
                onChange={(e) => setField('dateOfBirth', e.target.value)}
              />
              {errors.dateOfBirth && <p className="mt-1 text-xs text-destructive">{errors.dateOfBirth}</p>}
            </div>
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="jane@example.com"
                className="mt-1"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
              />
              {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
            </div>
            <div>
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="(555) 000-0000"
                className="mt-1"
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
              />
              {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone}</p>}
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                className="mt-1"
                value={form.password}
                onChange={(e) => setField('password', e.target.value)}
              />
              {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating account…' : 'Create account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
