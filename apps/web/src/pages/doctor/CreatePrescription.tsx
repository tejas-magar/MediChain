import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  FileSignature,
  Search,
  CheckCircle2,
  Clock,
  LogIn,
  Lock,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { useRole } from '../../context/RoleContext';
import { mockService } from '../../services/mockService';
import { apiClient } from '../../services/apiClient';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  FormField,
  Input,
  Select,
  Checkbox,
  Badge,
} from '../../components/ui';
import { MedicationItem, PrescriptionClinicalData, PatientProfile, ConsentScope } from '../../types';
import { PrescriptionPreviewModal } from './PrescriptionPreviewModal';

export const CreatePrescription: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialPatientId = searchParams.get('patientId');

  const { activeDoctor, currentUser } = useRole();
  const isGuest = !currentUser;

  const defaultEmptyPatient: PatientProfile = {
    id: '',
    fullName: 'Select a Patient',
    mrn: '',
    dateOfBirth: '',
    gender: 'Other',
    bloodType: '',
    allergies: [],
    phone: '',
    email: '',
  };

  const [allPatients, setAllPatients] = useState<PatientProfile[]>(() => mockService.getPatients());
  const [selectedPatient, setSelectedPatient] = useState<PatientProfile>(() => {
    const list = mockService.getPatients();
    if (initialPatientId) {
      const match = list.find((p) => p.id === initialPatientId || p.mrn === initialPatientId);
      if (match) return match;
    }
    return list[0] || defaultEmptyPatient;
  });

  const [consentStatus, setConsentStatus] = useState<'NONE' | 'PENDING' | 'ACTIVE' | 'REVOKED'>('NONE');
  const [consentScope, setConsentScope] = useState<ConsentScope | undefined>(undefined);
  const [isRequestingAccess, setIsRequestingAccess] = useState(false);

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [icdCode, setIcdCode] = useState('');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  const [allergiesAcknowledged, setAllergiesAcknowledged] = useState(false);

  // Dynamic Medications list
  const [medications, setMedications] = useState<MedicationItem[]>([
    {
      id: 'med-1',
      medicationName: '',
      strength: '',
      dosageForm: 'Tablet',
      frequency: 'Once daily with meals',
      duration: '30 days',
      quantity: '30 tablets',
      refills: 0,
      instructions: '',
    },
  ]);

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);

  // Fetch all registered patients from database on mount
  useEffect(() => {
    apiClient
      .getAllPatients()
      .then((res) => {
        if (res.patients && res.patients.length > 0) {
          const mapped: PatientProfile[] = res.patients.map((p) => ({
            id: p.id,
            fullName: p.fullName,
            mrn: p.mrn,
            dateOfBirth: p.dateOfBirth || '1990-01-01',
            gender: (p.gender as any) || 'Other',
            bloodType: p.bloodType || 'O+',
            allergies: p.allergies && p.allergies.length > 0 ? p.allergies : ['NKDA'],
            phone: p.phone || '',
            email: p.email || '',
          }));
          mapped.forEach((p) => mockService.registerDynamicPatient(p));
          const combined = mockService.getPatients();
          setAllPatients(combined);

          const paramId = searchParams.get('patientId');
          if (paramId) {
            const match = combined.find((p) => p.id === paramId || p.mrn === paramId);
            if (match) {
              setSelectedPatient(match);
            } else {
              apiClient.getPatientById(paramId).then((r) => {
                if (r.patient) {
                  const singleP: PatientProfile = {
                    id: r.patient.id,
                    fullName: r.patient.fullName,
                    mrn: r.patient.mrn,
                    dateOfBirth: r.patient.dateOfBirth || '1990-01-01',
                    gender: r.patient.gender || 'Other',
                    bloodType: r.patient.bloodType || 'O+',
                    allergies: r.patient.allergies && r.patient.allergies.length > 0 ? r.patient.allergies : ['NKDA'],
                    phone: r.patient.phone || '',
                    email: r.patient.email || '',
                  };
                  mockService.registerDynamicPatient(singleP);
                  setSelectedPatient(singleP);
                }
              }).catch(() => {});
            }
          } else {
            setSelectedPatient((prev) => (prev && prev.id ? prev : combined[0] || defaultEmptyPatient));
          }
        }
      })
      .catch((err) => {
        console.warn('[CreatePrescription] Notice loading database patients:', err);
      });
  }, [searchParams]);

  const checkConsentStatus = async () => {
    const providerId = currentUser ? currentUser.id : activeDoctor.id;

    // First check local mock state to see if patient has revoked access in client store
    const mockStatus = mockService.getConsentStatus(selectedPatient.id, providerId, selectedPatient.mrn);
    if (mockStatus.status === 'REVOKED') {
      setConsentStatus('REVOKED');
      setConsentScope(undefined);
      return;
    }

    // Check live database association status
    try {
      const res = await apiClient.getAssociationStatus(selectedPatient.id);
      if (res && res.status) {
        if (res.status === 'ACTIVE') {
          const scope = res.scope === 'CREATE_ONLY' ? 'CREATE_ONLY' : 'FULL_ACCESS';
          setConsentStatus('ACTIVE');
          setConsentScope(scope);
          mockService.syncConsentsFromBackend([
            {
              id: res.id,
              patientId: selectedPatient.id,
              providerId,
              status: 'ACTIVE',
              purpose: JSON.stringify({ scope, note: res.note }),
              confirmedAt: res.confirmedAt,
            },
          ]);
          return;
        } else if (res.status === 'PENDING_CONFIRMATION') {
          setConsentStatus('PENDING');
          setConsentScope(undefined);
          return;
        } else if (res.status === 'REVOKED' || res.status === 'EXPIRED') {
          setConsentStatus('REVOKED');
          setConsentScope(undefined);
          mockService.revokeConsentForPatientProvider(selectedPatient.id, providerId, selectedPatient.mrn);
          return;
        } else if (res.status === 'NONE') {
          setConsentStatus('NONE');
          setConsentScope(undefined);
          return;
        }
      }
    } catch {
      // Backend request failed or offline; fall back to local mockService
    }

    setConsentStatus(mockStatus.status);
    setConsentScope(mockStatus.scope);
  };

  useEffect(() => {
    checkConsentStatus();

    // Continuous real-time polling every 2s so revocation or approval reflects instantly
    const interval = setInterval(() => {
      checkConsentStatus();
    }, 2000);

    const handleConsentEvent = () => {
      checkConsentStatus();
    };
    window.addEventListener('medichain_consent_changed', handleConsentEvent);
    window.addEventListener('storage', handleConsentEvent);

    return () => {
      clearInterval(interval);
      window.removeEventListener('medichain_consent_changed', handleConsentEvent);
      window.removeEventListener('storage', handleConsentEvent);
    };
  }, [selectedPatient, currentUser, activeDoctor]);

  const handleSendAccessRequest = async () => {
    setIsRequestingAccess(true);
    const providerId = currentUser ? currentUser.id : activeDoctor.id;
    const providerName = currentUser ? currentUser.fullName : activeDoctor.fullName;
    const providerOrg = currentUser?.organization || activeDoctor.organization;
    const providerLicense = currentUser?.licenseNumber || activeDoctor.licenseNumber;

    let backendAssocId = '';
    try {
      const res = await apiClient.requestAssociation(selectedPatient.id, 'Clinical consultation and digital prescription formulation');
      if (res.association) {
        backendAssocId = res.association.id;
        mockService.syncConsentsFromBackend([res.association]);
      }
    } catch (err) {
      console.warn('[CreatePrescription] Notice requesting association in backend:', err);
    }

    mockService.requestAccess(
      providerId,
      providerName,
      'DOCTOR',
      providerOrg,
      providerLicense,
      selectedPatient,
      'Clinical consultation and digital prescription formulation',
      backendAssocId || undefined
    );

    setConsentStatus('PENDING');
    setConsentScope(undefined);
    setIsRequestingAccess(false);
  };

  const filteredPatients = allPatients.filter((p) => {
    if (!pickerSearch.trim()) return true;
    const q = pickerSearch.toLowerCase();
    return (
      p.fullName.toLowerCase().includes(q) ||
      p.mrn.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q)
    );
  });

  const handleAddMedication = () => {
    setMedications([
      ...medications,
      {
        id: `med-${Date.now()}`,
        medicationName: '',
        strength: '',
        dosageForm: 'Tablet',
        frequency: 'Once daily in the morning',
        duration: '30 days',
        quantity: '30 tablets',
        refills: 1,
        instructions: '',
      },
    ]);
  };

  const handleRemoveMedication = (id: string) => {
    if (medications.length <= 1) return;
    setMedications(medications.filter((m) => m.id !== id));
  };

  const handleMedicationChange = (id: string, field: keyof MedicationItem, value: any) => {
    setMedications(
      medications.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  // Form Validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!title.trim()) {
      errors.title = 'Prescription title is required.';
    }
    if (!diagnosis.trim()) {
      errors.diagnosis = 'Primary clinical diagnosis is required.';
    }
    if (!treatmentPlan.trim()) {
      errors.treatmentPlan = 'Treatment plan instructions are required.';
    }
    if (!allergiesAcknowledged) {
      errors.allergies = 'You must confirm review of the patient allergy profile.';
    }

    // Validate medication items
    medications.forEach((med, idx) => {
      if (!med.medicationName.trim()) {
        errors[`med_${idx}_name`] = `Medication #${idx + 1} name is required.`;
      }
      if (!med.strength.trim()) {
        errors[`med_${idx}_strength`] = `Medication #${idx + 1} strength is required.`;
      }
      if (!med.instructions.trim()) {
        errors[`med_${idx}_instructions`] = `Medication #${idx + 1} administration instructions are required.`;
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setIsPreviewOpen(true);
    }
  };

  const handleConfirmFinalize = async () => {
    setIsFinalizing(true);
    try {
      const clinicalData: PrescriptionClinicalData = {
        diagnosis: diagnosis.trim(),
        icdCode: icdCode.trim() || undefined,
        treatmentPlan: treatmentPlan.trim(),
        medications,
        dispenseAsWritten: false,
        patientAllergiesAcknowledged: allergiesAcknowledged,
      };

      const mappedMedications = medications.map((m) => ({
        name: `${m.medicationName} ${m.strength}`.trim(),
        dosage: m.strength || 'Standard dosage',
        frequency: m.frequency,
        duration: m.duration,
        instructions: m.instructions || undefined,
        refills: m.refills || 0,
      }));

      let targetPatientId = selectedPatient.id;
      let createdId = '';
      try {
        const res = await apiClient.finalizePrescription({
          patientId: targetPatientId,
          title: title.trim(),
          clinicalIndication: diagnosis.trim(),
          medications: mappedMedications,
          notes: treatmentPlan.trim(),
        });
        createdId = res.document.id;
        if (res.document) {
          mockService.syncFromBackend([res.document]);
        }
      } catch (apiErr) {
        console.warn('[CreatePrescription] Backend API call fallback to local store:', apiErr);
      }

      // Sync into mockService so client views have the record
      mockService.registerDynamicPatient(selectedPatient);
      let localDocId = createdId;
      if (!createdId) {
        const localDoc = mockService.createPrescription(
          {
            patientId: selectedPatient.id,
            title: title.trim(),
            clinicalData,
          },
          activeDoctor
        );
        localDocId = localDoc.id;
      }

      setIsFinalizing(false);
      setIsPreviewOpen(false);
      navigate(`/documents/${localDocId}`);
    } catch (err: any) {
      setIsFinalizing(false);
      alert(`Error creating prescription: ${err.message}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Create Clinical Prescription
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Formulate official clinical medication orders. Finalized orders are signed and anchored with immutable proofs.
        </p>
      </div>

      {/* Guest Mode Warning Banner */}
      {isGuest && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-200 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-amber-800" />
            </div>
            <div>
              <div className="font-bold text-sm">Guest Session (Read-Only Mode)</div>
              <div className="text-xs text-amber-800 mt-0.5">
                Issuing clinical prescriptions to patients is restricted. Please sign in as an authorized Physician to request patient consent and issue official prescriptions.
              </div>
            </div>
          </div>
          <Link
            to="/login?portal=doctor"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-900 text-white font-semibold text-xs rounded-lg hover:bg-amber-800 transition-colors shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In as Doctor
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient Selection Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>1. Patient Selection & Demographics</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsPickerOpen(!isPickerOpen)}
                className="text-xs"
              >
                <Search className="w-3.5 h-3.5 mr-1.5" />
                {isPickerOpen ? 'Hide Patient Directory' : 'Search / Switch Patient'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Live Search Picker when open */}
            {isPickerOpen && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Clinical Patients Directory ({filteredPatients.length} registered)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Select any patient in the database to formulate orders
                  </span>
                </div>
                <Input
                  placeholder="Search by patient name, ABHA ID, phone, email..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                />
                <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                  {filteredPatients.length === 0 ? (
                    <div className="text-center py-4 text-xs text-slate-500">
                      No patients matched "{pickerSearch}".
                    </div>
                  ) : (
                    filteredPatients.map((p) => {
                      const isSelected = selectedPatient.id === p.id;
                      return (
                        <div
                          key={p.id}
                          onClick={() => {
                            setSelectedPatient(p);
                            setIsPickerOpen(false);
                          }}
                          className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? 'bg-blue-50 border-blue-400 ring-1 ring-blue-400'
                              : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                              {p.fullName
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .slice(0, 2)}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                                <span>{p.fullName}</span>
                                <span className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                                  {p.mrn}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                                <span>DOB: {p.dateOfBirth}</span>
                                <span>•</span>
                                <span>Blood: {p.bloodType}</span>
                                <span>•</span>
                                <span className="text-amber-800 font-medium">
                                  Allergies: {p.allergies.join(', ')}
                                </span>
                              </div>
                            </div>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant={isSelected ? 'primary' : 'outline'}
                            className="text-xs shrink-0 ml-3"
                          >
                            {isSelected ? 'Selected' : 'Select Patient'}
                          </Button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Selected Patient Identity Overview Card */}
            <div className="p-4 bg-gradient-to-br from-slate-50 to-blue-50/30 rounded-xl border border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                    {selectedPatient.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{selectedPatient.fullName}</h3>
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-white text-slate-700 border border-slate-200 shadow-2xs">
                        {selectedPatient.mrn}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Designated Recipient for Clinical Prescription Order
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="success" className="text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1 inline" />
                    Identity Confirmed
                  </Badge>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsPickerOpen(true)}
                    className="text-xs"
                  >
                    Change Patient
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-3">
                <div>
                  <span className="text-slate-400 block">Date of Birth:</span>
                  <span className="font-semibold text-slate-800">{selectedPatient.dateOfBirth}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Gender:</span>
                  <span className="font-semibold text-slate-800">{selectedPatient.gender}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Blood Type:</span>
                  <span className="font-semibold text-slate-800">{selectedPatient.bloodType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Contact Phone:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedPatient.phone || 'On file'}
                  </span>
                </div>
              </div>
            </div>

            {/* Patient Allergy Profile */}
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs">
              <span className="font-bold text-amber-900 block mb-0.5">
                Patient Allergy Profile:
              </span>
              <p className="text-amber-800 font-medium">
                {selectedPatient.allergies.join(', ')}
              </p>
            </div>

            <Checkbox
              id="allergies-ack"
              checked={allergiesAcknowledged}
              onChange={(e) => setAllergiesAcknowledged(e.target.checked)}
              label="I certify that I have verified this patient's documented allergy history before prescribing."
            />
            {validationErrors.allergies && (
              <p className="text-xs text-red-600 font-semibold">{validationErrors.allergies}</p>
            )}
          </CardContent>
        </Card>

        {/* Patient Consent & Access Authorization Card */}
        <Card className="border-blue-100 bg-gradient-to-br from-white to-blue-50/20">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <div>
                  <CardTitle>Patient Digital Health Consent & Authorization</CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Consent-driven clinical access per MediChain privacy & integrity framework.
                  </p>
                </div>
              </div>
              <Badge
                variant={
                  consentStatus === 'ACTIVE'
                    ? 'success'
                    : consentStatus === 'PENDING'
                    ? 'warning'
                    : consentStatus === 'REVOKED'
                    ? 'danger'
                    : 'neutral'
                }
              >
                {consentStatus === 'ACTIVE'
                  ? `AUTHORIZED (${consentScope === 'CREATE_ONLY' ? 'CREATE ONLY' : 'FULL ACCESS'})`
                  : consentStatus === 'PENDING'
                  ? 'PENDING PATIENT CONSENT'
                  : consentStatus === 'REVOKED'
                  ? 'CONSENT REVOKED'
                  : 'NO ACTIVE CONSENT'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {isGuest ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                Sign in with a verified Doctor account to request digital consent from {selectedPatient.fullName}.
              </div>
            ) : consentStatus === 'ACTIVE' ? (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs space-y-2 text-emerald-900">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Verified Patient Consent Active</span>
                </div>
                <p className="text-emerald-800">
                  {consentScope === 'CREATE_ONLY'
                    ? 'Granted Scope: "Allow to create only new prescription or report" — Prior medical history remains confidential; authorization granted to seal this clinical prescription.'
                    : 'Granted Scope: "Share all previous reports and create new report" — Full longitudinal access and prescription issuance granted.'}
                </p>

                {consentScope === 'FULL_ACCESS' && (
                  <div className="mt-3 pt-3 border-t border-emerald-200">
                    <div className="text-xs font-bold text-slate-800 mb-2 flex items-center justify-between">
                      <span>Shared Medical Records & Prior Diagnostic History ({mockService.getDocumentsByPatient(selectedPatient.id, selectedPatient.mrn, selectedPatient.fullName).length}):</span>
                    </div>
                    {mockService.getDocumentsByPatient(selectedPatient.id, selectedPatient.mrn, selectedPatient.fullName).length === 0 ? (
                      <div className="text-[11px] text-slate-500 italic">No previous clinical documents on record for this patient.</div>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {mockService.getDocumentsByPatient(selectedPatient.id, selectedPatient.mrn, selectedPatient.fullName).map((doc) => (
                          <div
                            key={doc.id}
                            className="p-2 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">
                                <span className="font-mono text-[10px] text-blue-600 mr-1.5">{doc.documentNumber}</span>
                                {doc.title}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                {doc.category} • {doc.issuerName} ({doc.issuerOrg}) • {new Date(doc.issuedAt).toLocaleDateString()}
                              </div>
                            </div>
                            <Link
                              to={`/documents/${doc.id}`}
                              target="_blank"
                              className="px-2 py-0.5 text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 shrink-0"
                            >
                              View
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {consentScope === 'CREATE_ONLY' && (
                  <div className="mt-2 text-[11px] text-amber-900 bg-amber-50/80 border border-amber-200 rounded-md p-2 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>Prior records restricted by patient consent. Clinical issuance of new prescription is authorized.</span>
                  </div>
                )}
              </div>
            ) : consentStatus === 'PENDING' ? (
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl space-y-2 text-amber-900 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="font-bold flex items-center gap-2 text-sm">
                    <Clock className="w-4.5 h-4.5 text-amber-600 animate-pulse" />
                    <span>Access Request Pending Patient Authorization</span>
                  </div>
                  <Badge variant="warning" className="text-xs">
                    Awaiting Patient Portal Approval
                  </Badge>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  A digital consent request was dispatched to <strong>{selectedPatient.fullName}</strong> ({selectedPatient.mrn}). The patient can approve via their Patient Portal.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs border-t border-amber-200/80">
                  <span className="text-amber-700 font-medium">
                    When the patient logs into their portal and approves access, this form will unlock automatically.
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="text-xs bg-white text-slate-700 border-slate-300 hover:bg-slate-50 shrink-0"
                    onClick={checkConsentStatus}
                  >
                    Refresh Status
                  </Button>
                </div>
              </div>
            ) : consentStatus === 'REVOKED' ? (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-3 text-rose-900 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="font-bold flex items-center gap-2 text-sm text-rose-950">
                    <AlertTriangle className="w-4.5 h-4.5 text-rose-600" />
                    <span>Patient Access Revoked</span>
                  </div>
                  <Badge variant="danger" className="text-xs">
                    Access Denied / Revoked
                  </Badge>
                </div>
                <p className="text-xs text-rose-800 leading-relaxed">
                  <strong>{selectedPatient.fullName}</strong> has revoked access to their medical records. To issue a new prescription or review documents, you must request clinical authorization again from the patient.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs border-t border-rose-200/80">
                  <span className="text-rose-700 font-medium">
                    The patient will receive a notification in their portal to approve your access.
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={handleSendAccessRequest}
                    disabled={isRequestingAccess}
                    className="shrink-0 text-xs bg-rose-700 hover:bg-rose-800 text-white"
                  >
                    {isRequestingAccess ? 'Dispatching...' : 'Request Patient Consent Again'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-slate-900 block">
                    Patient Authorization Required
                  </span>
                  <span className="text-slate-600">
                    Before sealing clinical prescriptions for {selectedPatient.fullName}, an access request must be issued to the patient.
                  </span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={handleSendAccessRequest}
                  disabled={isRequestingAccess}
                  className="shrink-0 text-xs"
                >
                  {isRequestingAccess ? 'Dispatching...' : 'Request Patient Consent'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Prescription Indication */}
        <Card>
          <CardHeader>
            <CardTitle>2. Clinical Indication & Diagnosis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              label="Prescription Clinical Title"
              required
              error={validationErrors.title}
              helperText="e.g. Antihypertensive Maintenance Regimen, Post-Operative Prophylaxis"
            >
              <Input
                placeholder="e.g. Antihypertensive Dual Therapy"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <FormField
                  label="Primary Diagnosis"
                  required
                  error={validationErrors.diagnosis}
                >
                  <Input
                    placeholder="e.g. Essential (primary) hypertension"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                  />
                </FormField>
              </div>
              <div>
                <FormField label="ICD-10 Code (Optional)">
                  <Input
                    placeholder="e.g. I10"
                    value={icdCode}
                    onChange={(e) => setIcdCode(e.target.value)}
                  />
                </FormField>
              </div>
            </div>

            <FormField
              label="Treatment Plan & Monitoring Instructions"
              required
              error={validationErrors.treatmentPlan}
            >
              <textarea
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md shadow-xs focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none min-h-[70px]"
                placeholder="e.g. Take daily in the morning. Follow up in clinic in 6 weeks with home blood pressure logs."
                value={treatmentPlan}
                onChange={(e) => setTreatmentPlan(e.target.value)}
              />
            </FormField>
          </CardContent>
        </Card>

        {/* Medication Order Items */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>3. Prescribed Medications ({medications.length})</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddMedication}
                className="text-xs"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Medication
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {medications.map((med, index) => (
              <div
                key={med.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                    Medication #{index + 1}
                  </span>
                  {medications.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedication(med.id)}
                      className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Remove medication"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <FormField
                      label="Medication Name"
                      required
                      error={validationErrors[`med_${index}_name`]}
                    >
                      <Input
                        placeholder="e.g. Lisinopril, Metformin HCl, Amoxicillin"
                        value={med.medicationName}
                        onChange={(e) => handleMedicationChange(med.id, 'medicationName', e.target.value)}
                      />
                    </FormField>
                  </div>
                  <div>
                    <FormField
                      label="Strength"
                      required
                      error={validationErrors[`med_${index}_strength`]}
                    >
                      <Input
                        placeholder="e.g. 10 mg, 500 mg, 250 mg/5mL"
                        value={med.strength}
                        onChange={(e) => handleMedicationChange(med.id, 'strength', e.target.value)}
                      />
                    </FormField>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <FormField label="Form">
                      <Select
                        value={med.dosageForm}
                        onChange={(e) => handleMedicationChange(med.id, 'dosageForm', e.target.value)}
                        options={[
                          { value: 'Tablet', label: 'Tablet' },
                          { value: 'Capsule', label: 'Capsule' },
                          { value: 'Oral Suspension', label: 'Oral Suspension' },
                          { value: 'Inhaler', label: 'Inhaler' },
                          { value: 'Injection', label: 'Injection' },
                        ]}
                      />
                    </FormField>
                  </div>
                  <div>
                    <FormField label="Quantity">
                      <Input
                        placeholder="e.g. 30 tablets"
                        value={med.quantity}
                        onChange={(e) => handleMedicationChange(med.id, 'quantity', e.target.value)}
                      />
                    </FormField>
                  </div>
                  <div>
                    <FormField label="Refills Authorized">
                      <Select
                        value={med.refills.toString()}
                        onChange={(e) => handleMedicationChange(med.id, 'refills', parseInt(e.target.value, 10))}
                        options={[
                          { value: '0', label: '0 (No Refills)' },
                          { value: '1', label: '1 Refill' },
                          { value: '2', label: '2 Refills' },
                          { value: '3', label: '3 Refills' },
                          { value: '5', label: '5 Refills' },
                        ]}
                      />
                    </FormField>
                  </div>
                  <div>
                    <FormField label="Duration">
                      <Input
                        placeholder="e.g. 30 days"
                        value={med.duration}
                        onChange={(e) => handleMedicationChange(med.id, 'duration', e.target.value)}
                      />
                    </FormField>
                  </div>
                </div>

                <FormField
                  label="Administration Instructions (Sig)"
                  required
                  error={validationErrors[`med_${index}_instructions`]}
                >
                  <Input
                    placeholder="e.g. Take 1 tablet daily by mouth in the morning with food."
                    value={med.instructions}
                    onChange={(e) => handleMedicationChange(med.id, 'instructions', e.target.value)}
                  />
                </FormField>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Submit Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200">
          <div className="text-xs text-slate-500">
            {isGuest ? (
              <span className="text-amber-700 font-medium flex items-center gap-1.5">
                <Lock className="w-4 h-4 shrink-0" />
                Sign in with a verified Doctor account to issue this prescription.
              </span>
            ) : consentStatus !== 'ACTIVE' ? (
              <span className="text-amber-700 font-medium flex items-center gap-1.5">
                <Clock className="w-4 h-4 shrink-0" />
                Patient consent required before sealing and signing this prescription.
              </span>
            ) : (
              <span className="text-emerald-700 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Patient authorization active ({consentScope === 'CREATE_ONLY' ? 'Create New Only' : 'Full Access'}). Ready for cryptographic sealing.
              </span>
            )}
          </div>
          <div className="flex justify-end space-x-3">
            <Button variant="secondary" type="button" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={isGuest || consentStatus !== 'ACTIVE'}
            >
              <FileSignature className="w-4 h-4 mr-1.5" />
              {isGuest
                ? 'Sign In to Finalize'
                : consentStatus !== 'ACTIVE'
                ? 'Awaiting Consent'
                : 'Preview & Finalize Prescription'}
            </Button>
          </div>
        </div>
      </form>

      {/* Preview & Cryptographic Finalization Modal */}
      {isPreviewOpen && (
        <PrescriptionPreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          onConfirmFinalize={handleConfirmFinalize}
          patient={selectedPatient}
          doctorName={activeDoctor.fullName}
          doctorOrg={activeDoctor.organization}
          doctorLicense={activeDoctor.licenseNumber}
          title={title}
          clinicalData={{
            diagnosis,
            icdCode: icdCode || undefined,
            treatmentPlan,
            medications,
            dispenseAsWritten: false,
            patientAllergiesAcknowledged: allergiesAcknowledged,
          }}
          isSubmitting={isFinalizing}
        />
      )}
    </div>
  );
};
