import { useNavigate } from 'react-router-dom';
import {Shield, Calendar, Mail, Snowflake, FileText, Video, Lock, CheckCircle} from 'lucide-react';
import { Button } from '@/components/ui/button';

const FEATURES = [
  {
    icon: Mail,
    title: 'Secure Messaging',
    desc: 'HIPAA-compliant encrypted messaging with your care team — no phone tag.',
    img: 'https://images.pexels.com/photos/3949098/pexels-photo-3949098.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Secure messaging on a healthcare app',
  },
  {
    icon: Calendar,
    title: 'Online Booking',
    desc: 'Schedule, reschedule, or cancel appointments in seconds from any device.',
    img: null,
    alt: '',
  },
  {
    icon: Snowflake,
    title: 'Lab Results',
    desc: 'View your clinical test results the moment they are available from your provider.',
    img: 'https://images.pexels.com/photos/7108388/pexels-photo-7108388.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Medical lab technician reviewing clinical test results',
  },
  {
    icon: Video,
    title: 'Video Consultations',
    desc: 'Join a telehealth visit with your provider without leaving home.',
    img: 'https://images.pexels.com/photos/7195090/pexels-photo-7195090.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Patient attending a telehealth video consultation',
  },
  {
    icon: FileText,
    title: 'Digital Forms',
    desc: 'Complete and sign intake forms and consent documents before your visit.',
    img: null,
    alt: '',
  },
];

const TRUST_ITEMS = [
  { icon: Shield, label: 'HIPAA Compliant', desc: 'Your data meets federal healthcare privacy standards.' },
  { icon: Lock, label: 'End-to-End Encrypted', desc: 'Every message and record is encrypted in transit and at rest.' },
  { icon: CheckCircle, label: 'MFA Protected', desc: 'Two-factor authentication keeps your account secure.' },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: 'hsl(155, 30%, 45%)' }}
            >
              <Video className="h-4 w-4" style={{ color: 'hsl(0,0%,98%)' }} />
            </div>
            <span className="font-display text-base font-bold text-foreground">MediConnect</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
              Sign in
            </Button>
            <Button size="sm" onClick={() => navigate('/signup')}>
              Get started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium"
                style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
              >
                <Shield className="h-3.5 w-3.5" />
                HIPAA-Compliant Patient Portal
              </div>
              <h1 className="font-display text-4xl font-bold leading-tight text-foreground lg:text-5xl">
                Your health,{' '}
                <span style={{ color: 'hsl(155, 30%, 45%)' }}>managed simply.</span>
              </h1>
              <p className="text-lg leading-relaxed text-muted-foreground">
                Book appointments, message your care team, view lab results, and complete forms — all in one secure, beautifully organized place. No more phone calls, no more waiting.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" onClick={() => navigate('/signup')}>
                  Get started
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate('/login')}>
                  Sign in
                </Button>
              </div>
              <div className="flex items-center gap-6 pt-2">
                {['256-bit encryption', 'HIPAA certified', 'MFA enabled'].map((t) => (
                  <div key={t} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <CheckCircle className="h-3.5 w-3.5" style={{ color: 'hsl(155, 30%, 45%)' }} />
                    {t}
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div
                className="absolute -inset-4 rounded-3xl opacity-20"
                style={{ background: 'hsl(155, 30%, 70%)' }}
              />
              <img
                src="https://images.pexels.com/photos/7579831/pexels-photo-7579831.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                alt="Doctor consulting with a patient in a modern clinic"
                crossOrigin="anonymous"
                className="relative w-full rounded-2xl object-cover shadow-2xl"
                style={{ height: '420px' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature highlights */}
      <section className="py-16 lg:py-24" style={{ background: 'var(--surface-tint)' }}>
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-bold text-foreground lg:text-4xl">
              Everything you need in one place
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              MediConnect brings together the most important parts of your healthcare experience into a single, simple dashboard.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="brand-card overflow-hidden"
              >
                {f.img && (
                  <img
                    src={f.img}
                    alt={f.alt}
                    crossOrigin="anonymous"
                    className="h-44 w-full object-cover"
                  />
                )}
                <div className={`p-5 ${!f.img ? 'pt-6' : ''}`}>
                  {!f.img && (
                    <div
                      className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ background: 'var(--indigo-50)', color: 'var(--indigo-600)' }}
                    >
                      <f.icon className="h-5 w-5" />
                    </div>
                  )}
                  <h3 className="font-display text-base font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <img
                src="https://images.pexels.com/photos/36750789/pexels-photo-36750789.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                alt="Digital security and data protection in healthcare"
                crossOrigin="anonymous"
                className="w-full rounded-2xl object-cover shadow-lg"
                style={{ height: '320px' }}
              />
            </div>
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl font-bold text-foreground">
                  Built with your privacy at the center
                </h2>
                <p className="mt-3 text-muted-foreground">
                  We take the security of your health information as seriously as your doctor does. Every feature has been designed with federal compliance standards in mind.
                </p>
              </div>
              <div className="space-y-4">
                {TRUST_ITEMS.map(({ icon: Icon, label, desc }) => (
                  <div key={label} className="flex items-start gap-4">
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                      style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-display font-semibold text-foreground">{label}</p>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24" style={{ background: 'hsl(155, 30%, 45%)' }}>
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="font-display text-3xl font-bold lg:text-4xl" style={{ color: 'hsl(0,0%,98%)' }}>
            Take control of your healthcare
          </h2>
          <p className="mt-4 text-lg" style={{ color: 'hsl(155, 60%, 88%)' }}>
            Join thousands of patients managing their health digitally. Sign up in under two minutes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              className="border bg-card text-primary hover:bg-card/90"
              style={{ borderColor: 'transparent' }}
              onClick={() => navigate('/signup')}
            >
              Create your account
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-card/40 hover:bg-card/10"
              style={{ color: 'hsl(0,0%,98%)' }}
              onClick={() => navigate('/login')}
            >
              Sign in
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8" style={{ background: 'hsl(var(--card))' }}>
        <div className="mx-auto max-w-6xl px-6 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 MediConnect Portal. All rights reserved. HIPAA-compliant healthcare communication platform.</p>
        </div>
      </footer>
    </div>
  );
}
