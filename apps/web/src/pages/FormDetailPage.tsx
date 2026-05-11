import { useState, useMemo, useEffect } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AppShell } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useIntakeStore } from '@/stores/useIntakeStore';
import { ChevronLeft, ChevronRight, Save, FileText, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const FORM_STEPS: Record<string, Array<{ title: string; fields: Array<{ key: string; label: string; type: string; required?: boolean }> }>> = {
  'new-patient': [
    {
      title: 'Personal Information',
      fields: [
        { key: 'fullName', label: 'Full legal name', type: 'text', required: true },
        { key: 'dateOfBirth', label: 'Date of birth', type: 'date', required: true },
        { key: 'address', label: 'Home address', type: 'text', required: true },
        { key: 'emergencyContact', label: 'Emergency contact name', type: 'text' },
        { key: 'emergencyPhone', label: 'Emergency contact phone', type: 'tel' },
      ],
    },
    {
      title: 'Medical History',
      fields: [
        { key: 'allergies', label: 'Known allergies', type: 'textarea' },
        { key: 'currentMedications', label: 'Current medications', type: 'textarea' },
        { key: 'pastSurgeries', label: 'Past surgeries or hospitalizations', type: 'textarea' },
        { key: 'familyHistory', label: 'Relevant family medical history', type: 'textarea' },
      ],
    },
    {
      title: 'Insurance Details',
      fields: [
        { key: 'insuranceProvider', label: 'Insurance provider', type: 'text', required: true },
        { key: 'policyNumber', label: 'Policy number', type: 'text', required: true },
        { key: 'groupNumber', label: 'Group number', type: 'text' },
      ],
    },
    {
      title: 'Sign & Submit',
      fields: [],
    },
  ],
  'medical-history': [
    {
      title: 'Medical Background',
      fields: [
        { key: 'conditions', label: 'Chronic conditions', type: 'textarea', required: true },
        { key: 'allergies', label: 'Known allergies', type: 'textarea' },
        { key: 'medications', label: 'Current medications', type: 'textarea' },
      ],
    },
    {
      title: 'Sign & Submit',
      fields: [],
    },
  ],
  consent: [
    {
      title: 'Consent Information',
      fields: [
        { key: 'treatmentConsent', label: 'Consent to treatment (describe procedure)', type: 'textarea', required: true },
        { key: 'hipaaAcknowledgement', label: 'HIPAA acknowledgement date', type: 'date', required: true },
      ],
    },
    {
      title: 'Sign & Submit',
      fields: [],
    },
  ],
  insurance: [
    {
      title: 'Insurance Information',
      fields: [
        { key: 'insuranceProvider', label: 'Insurance provider', type: 'text', required: true },
        { key: 'policyNumber', label: 'Policy number', type: 'text', required: true },
        { key: 'groupNumber', label: 'Group number', type: 'text' },
        { key: 'subscriberName', label: 'Primary subscriber name', type: 'text', required: true },
      ],
    },
    {
      title: 'Sign & Submit',
      fields: [],
    },
  ],
};

const FORM_TYPE_LABELS: Record<string, string> = {
  'new-patient': 'New Patient Intake',
  'medical-history': 'Medical History',
  consent: 'Consent Form',
  insurance: 'Insurance Information',
};

export default function FormDetailPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchIntakeForms = useIntakeStore((s) => s.fetchIntakeForms);
  useEffect(() => {
    fetchIntakeForms();
  }, [fetchIntakeForms]);
  // === end auto fetch-on-mount ===

  const { formId } = useParams<{ formId: string }>();
  const navigate = useNavigate();
  const forms = useIntakeStore((s) => s.forms);
  const updateFormResponses = useIntakeStore((s) => s.updateFormResponses);
  const signForm = useIntakeStore((s) => s.signForm);
  const submitForm = useIntakeStore((s) => s.submitForm);

  // All hooks must be called before any conditional returns
  const form = useMemo(
    () => (formId ? forms.find((f) => f.id === formId) : undefined),
    [forms, formId]
  );

  const [step, setStep] = useState(0);
  const [localResponses, setLocalResponses] = useState<Record<string, string>>(
    form?.responses ?? {}
  );
  const [signature, setSignature] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [sigError, setSigError] = useState('');

  // Guards after all hooks
  if (!formId) return <Navigate to="/forms" replace />;
  if (!form) return <Navigate to="/forms" replace />;

  const steps = FORM_STEPS[form.formType] ?? FORM_STEPS['new-patient'];
  const currentStep = steps[step];
  const isSignStep = currentStep?.title === 'Sign & Submit';
  const progress = Math.round(((step + 1) / steps.length) * 100);

  const setField = (key: string, value: string) => {
    setLocalResponses((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validateStep = () => {
    const errs: Record<string, string> = {};
    for (const field of currentStep?.fields ?? []) {
      if (field.required && !localResponses[field.key]?.trim()) {
        errs[field.key] = `${field.label} is required`;
      }
    }
    return errs;
  };

  const handleSaveDraft = () => {
    updateFormResponses(formId, localResponses);
    toast.success('Draft saved.');
  };

  const handleNext = () => {
    const errs = validateStep();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    updateFormResponses(formId, localResponses);
    setStep((prev) => prev + 1);
    setFieldErrors({});
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
    setFieldErrors({});
  };

  const handleSignSubmit = () => {
    if (!signature.trim()) {
      setSigError('Please provide your signature to submit');
      return;
    }
    signForm(formId, signature);
    submitForm(formId);
    toast.success('Form submitted and signed successfully.');
    navigate('/forms');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-6 p-6">
        {/* Header */}
        <div>
          <button
            onClick={() => navigate('/forms')}
            className="mb-3 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Forms
          </button>
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl font-bold text-foreground">
              {FORM_TYPE_LABELS[form.formType]}
            </h1>
            <span className="text-sm text-muted-foreground">
              Step {step + 1} of {steps.length}
            </span>
          </div>

          {/* Progress bar */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: 'hsl(155, 30%, 45%)' }}
            />
          </div>

          {/* Step indicators */}
          <div className="mt-3 flex gap-2">
            {steps.map((s, i) => (
              <div
                key={i}
                className={cn(
                  'flex-1 rounded-full py-1 text-center text-xs font-medium transition-colors',
                  i < step ? 'text-card-foreground' : i === step ? 'text-primary' : 'text-muted-foreground'
                )}
                style={
                  i < step
                    ? { background: 'hsl(155, 30%, 45%)', color: 'hsl(0,0%,98%)' }
                    : i === step
                    ? { background: 'var(--indigo-50)', color: 'var(--indigo-600)' }
                    : {}
                }
              >
                {i < step ? <Check className="mx-auto h-3 w-3" /> : <span>{i + 1}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Step body */}
        <div className="brand-card p-6">
          {isSignStep ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
                >
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-semibold text-foreground">Sign & Submit</h2>
                  <p className="text-sm text-muted-foreground">Review and sign your form below.</p>
                </div>
              </div>

              {Object.keys(localResponses).length > 0 && (
                <div className="space-y-2 rounded-xl p-4" style={{ background: 'var(--surface-tint)' }}>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Your responses
                  </p>
                  {Object.entries(localResponses).map(([key, val]) =>
                    val ? (
                      <div key={key}>
                        <p className="text-xs text-muted-foreground">{key}</p>
                        <p className="text-sm text-foreground">{val}</p>
                      </div>
                    ) : null
                  )}
                </div>
              )}

              <div className="rounded-xl border border-border p-4">
                <p className="text-sm text-muted-foreground">
                  By signing below, you confirm that all information provided is accurate and complete. This form is legally binding once submitted.
                </p>
              </div>

              <div>
                <Label>Your full name (signature)</Label>
                <Input
                  className="mt-1 font-display text-base"
                  placeholder="Type your full legal name"
                  value={signature}
                  onChange={(e) => {
                    setSignature(e.target.value);
                    setSigError('');
                  }}
                />
                {sigError && <p className="mt-1 text-xs text-destructive">{sigError}</p>}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="font-display text-base font-semibold text-foreground">
                {currentStep?.title}
              </h2>
              {(currentStep?.fields ?? []).map((field) => (
                <div key={field.key}>
                  <Label>
                    {field.label}
                    {field.required && <span className="ml-1 text-destructive">*</span>}
                  </Label>
                  {field.type === 'textarea' ? (
                    <Textarea
                      className="mt-1"
                      placeholder={`Enter ${field.label.toLowerCase()}…`}
                      rows={3}
                      value={localResponses[field.key] ?? ''}
                      onChange={(e) => setField(field.key, e.target.value)}
                    />
                  ) : (
                    <Input
                      type={field.type}
                      className="mt-1"
                      placeholder={field.type === 'date' ? undefined : `Enter ${field.label.toLowerCase()}…`}
                      value={localResponses[field.key] ?? ''}
                      onChange={(e) => setField(field.key, e.target.value)}
                    />
                  )}
                  {fieldErrors[field.key] && (
                    <p className="mt-1 text-xs text-destructive">{fieldErrors[field.key]}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={step === 0 ? () => navigate('/forms') : handleBack}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            {step === 0 ? 'Cancel' : 'Back'}
          </Button>
          <div className="flex gap-2">
            {!isSignStep && (
              <Button variant="outline" onClick={handleSaveDraft}>
                <Save className="mr-1 h-4 w-4" />
                Save draft
              </Button>
            )}
            {isSignStep ? (
              <Button onClick={handleSignSubmit}>Sign &amp; submit</Button>
            ) : (
              <Button onClick={handleNext}>
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}