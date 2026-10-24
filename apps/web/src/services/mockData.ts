/**
 * ==============================================================================
 * MediChain - Clinical Types & Baseline Constants
 * ------------------------------------------------------------------------------
 * Initialized clean for production database customers.
 * All clinical records, accounts, and associations are loaded dynamically
 * from the PostgreSQL database.
 * ==============================================================================
 */

import { PatientProfile, MedicalDocument, CorrectionRequest, ConsentRequest } from '../types';

export const MOCK_PATIENTS: PatientProfile[] = [];

export const MOCK_DOCTOR = {
  id: '',
  fullName: '',
  specialty: 'General Medicine',
  licenseNumber: '',
  organization: '',
  email: '',
};

export const MOCK_TESTING_LAB = {
  id: '',
  fullName: '',
  director: '',
  licenseNumber: '',
  organization: '',
  email: '',
};

export const INITIAL_DOCUMENTS: MedicalDocument[] = [];

export const INITIAL_CORRECTIONS: CorrectionRequest[] = [];

export const INITIAL_CONSENT_REQUESTS: ConsentRequest[] = [];
