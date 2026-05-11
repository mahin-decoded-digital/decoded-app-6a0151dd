export interface User {
  id: string;
  createdAt: Date;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phone: string;
  mfaEnabled: boolean;
  mfaCode: string | null;
  role: 'patient' | 'provider';
}

export interface Appointment {
  id: string;
  createdAt: Date;
  patientId: string;
  providerName: string;
  specialty: string;
  date: string;
  time: string;
  type: 'in-person' | 'telehealth';
  status: 'scheduled' | 'confirmed' | 'cancelled' | 'completed';
  notes: string;
  reminderSent: boolean;
}

export interface Message {
  id: string;
  createdAt: Date;
  threadId: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  subject: string;
  body: string;
  isRead: boolean;
  isEncrypted: boolean;
}

export interface LabResult {
  id: string;
  createdAt: Date;
  patientId: string;
  testName: string;
  orderedBy: string;
  resultDate: string;
  status: 'pending' | 'available' | 'reviewed';
  resultSummary: string;
  isNormal: boolean;
  documentUrl: string | null;
}

export interface IntakeForm {
  id: string;
  createdAt: Date;
  patientId: string;
  formType: 'new-patient' | 'medical-history' | 'consent' | 'insurance';
  status: 'draft' | 'submitted' | 'signed';
  responses: Record<string, string>;
  signedAt: string | null;
  signatureData: string | null;
}

export interface RefillRequest {
  id: string;
  createdAt: Date;
  patientId: string;
  medicationName: string;
  dosage: string;
  pharmacy: string;
  status: 'pending' | 'approved' | 'denied' | 'sent-to-pharmacy';
  requestNote: string;
  providerNote: string | null;
}
