import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderLock,
  Pill,
  FlaskConical,
  ShieldCheck,
  Clock,
  ArrowRight,
  Shield,
  CheckCircle2,
  Stethoscope,
  Lock,
  Unlock,
} from 'lucide-react';
import { useRole } from '../../context/RoleContext';
import { mockService } from '../../services/mockService';
import { apiClient } from '../../services/apiClient';
import { Badge } from '../../components/ui';
import { ConsentRequest } from '../../types';

/* ── Inline handcrafted doodle – heartbeat line ── */
const DoodleHeartbeat = () => (
  <svg
    viewBox="0 0 80 24"
    fill="none"
    stroke="#207286"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-20 h-6 text-[#207286]"
    aria-hidden="true"
  >
    <polyline points="0,12 12,12 16,4 20,20 24,8 28,16 32,12 80,12" />
  </svg>
);

export const PatientOverview: React.FC = () => {
  const { activePatient } = useRole();
  const [docs, setDocs] = useState(() =>
    mockService.getDocumentsByPatient(activePatient.id, activePatient.mrn, activePatient.fullName)
  );
  const corrections = mockService.getCorrectionRequestsByPatient(activePatient.id, activePatient.fullName);

  const [consentRequests, setConsentRequests] = useState<ConsentRequest[]>(() =>
    mockService.getConsentRequestsByPatient(activePatient.id, activePatient.mrn)
  );

  const refreshConsents = () => {
    setConsentRequests(mockService.getConsentRequestsByPatient(activePatient.id, activePatient.mrn));
    setDocs(mockService.getDocumentsByPatient(activePatient.id, activePatient.mrn, activePatient.fullName));
  };

  const syncBackendData = async () => {
    try {
      const [assocRes, docRes] = await Promise.all([
        apiClient.getMyAssociations().catch(() => null),
        apiClient.getDocuments().catch(() => null),
      ]);
      if (assocRes?.associations) {
        mockService.syncConsentsFromBackend(assocRes.associations);
      }
      if (docRes?.documents) {
        mockService.syncFromBackend(docRes.documents);
      }
    } catch {
      // Offline or unauthenticated fallback
    }
    setConsentRequests(mockService.getConsentRequestsByPatient(activePatient.id, activePatient.mrn));
    setDocs(mockService.getDocumentsByPatient(activePatient.id, activePatient.mrn, activePatient.fullName));
  };

  useEffect(() => {
    syncBackendData();
    // Poll every 2 seconds to pick up live consent requests and documents
    const interval = setInterval(() => {
      syncBackendData();
    }, 2000);

    const handleUpdate = () => {
      refreshConsents();
    };
    window.addEventListener('medichain_consent_changed', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('medichain_consent_changed', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [activePatient.id, activePatient.mrn]);

  const handleConsentDecision = async (
    requestId: string,
    decision: 'GRANT_CREATE_ONLY' | 'GRANT_FULL_ACCESS' | 'REJECT'
  ) => {
    const scope =
      decision === 'GRANT_CREATE_ONLY'
        ? 'CREATE_ONLY'
        : decision === 'GRANT_FULL_ACCESS'
        ? 'FULL_ACCESS'
        : 'REJECT';

    try {
      await apiClient.respondToAssociation(requestId, scope);
    } catch (err) {
      console.warn('Backend association respond notice:', err);
    }

    mockService.respondToConsentRequest(requestId, decision);
    refreshConsents();
  };

  const handleRevokeConsent = async (consent: ConsentRequest) => {
    try {
      await apiClient.revokeAssociation(consent.id, consent.providerId);
    } catch (err) {
      console.warn('Backend association revoke notice:', err);
    }

    mockService.revokeConsent(consent.id, consent.providerId);
    refreshConsents();
  };

  const pendingRequests = consentRequests.filter((r) => r.status === 'PENDING');
  const activeConsents = consentRequests.filter((r) => r.status === 'ACTIVE');

  const prescriptions = docs.filter((d) => d.category === 'PRESCRIPTION');
  const labReports = docs.filter((d) => d.category === 'LAB_REPORT');
  const activePrescriptions = prescriptions.filter((d) => d.status === 'FINALIZED');

  return (
    <div className="space-y-6">

      {/* ── Patient profile card ── */}
      <div className="mc-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-2xl bg-[#181A20] text-white font-bold flex items-center justify-center text-base shrink-0 select-none shadow-xs">
              {activePatient.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="mc-page-title">{activePatient.fullName}</h1>
                <span className="mc-pill">
                  {activePatient.mrn}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B7280] mt-1.5">
                <span>DOB: {activePatient.dateOfBirth}</span>
                <span className="text-[#D1D5DB]">•</span>
                <span>Blood: {activePatient.bloodType}</span>
                <span className="text-[#D1D5DB]">•</span>
                <span className="text-[#8A5314] font-semibold bg-[#FDE88E]/50 px-2 py-0.5 rounded-md border border-[#FBD85E]/60">
                  Allergies: {activePatient.allergies.join(', ')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <DoodleHeartbeat />
            <Link to="/patient/records">
              <button className="mc-btn-outline text-xs px-3.5 py-2">
                <FolderLock className="w-3.5 h-3.5" />
                Medical Folder
              </button>
            </Link>
            <Link to="/verify">
              <button className="mc-btn-primary text-xs px-3.5 py-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verify Document
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Pending Requests High-Priority Banner ── */}
      {pendingRequests.length > 0 && (
        <div className="mc-card-butter p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[#653812] text-[#FDE88E] flex items-center justify-center shrink-0 shadow-xs">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#653812] flex items-center gap-2">
                <span>Action Required: Digital Consent Request ({pendingRequests.length})</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FBD85E] text-[#653812] uppercase tracking-wider">
                  Needs Decision
                </span>
              </div>
              <p className="text-xs text-[#8A5314] mt-0.5">
                A healthcare professional or diagnostic laboratory has requested access to issue records.
              </p>
            </div>
          </div>
          <a
            href="#consent-section"
            className="px-4 py-2 rounded-xl bg-[#181A20] hover:bg-[#2B2F38] text-white text-xs font-semibold shrink-0 transition-colors shadow-2xs"
          >
            Review &amp; Decide Now ↓
          </a>
        </div>
      )}

      {/* ── Stat row with signature pastel colors matching the mockup ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Active Prescriptions (Mint) */}
        <div className="mc-card-mint p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#163925] uppercase tracking-wider">
              Active Prescriptions
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#163925] flex items-center justify-center shadow-2xs">
              <Pill className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#163925] tracking-tight">
              {activePrescriptions.length}
            </div>
            <div className="text-[11px] text-[#2D7F4E] font-medium mt-1">
              Valid clinical regimens
            </div>
          </div>
        </div>

        {/* Card 2: Total Records (Sky) */}
        <div className="mc-card-sky p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#133842] uppercase tracking-wider">
              Total Records
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#133842] flex items-center justify-center shadow-2xs">
              <FolderLock className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#133842] tracking-tight">
              {docs.length}
            </div>
            <div className="text-[11px] text-[#207286] font-medium mt-1">
              All sealed health documents
            </div>
          </div>
        </div>

        {/* Card 3: Lab Reports (Buttercup) */}
        <div className="mc-card-butter p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#653812] uppercase tracking-wider">
              Lab Reports
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#653812] flex items-center justify-center shadow-2xs">
              <FlaskConical className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#653812] tracking-tight">
              {labReports.length}
            </div>
            <div className="text-[11px] text-[#8A5314] font-medium mt-1">
              Validated diagnostic tests
            </div>
          </div>
        </div>

        {/* Card 4: Correction Requests (Clean White & Ink) */}
        <div className="mc-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#4B5563] uppercase tracking-wider">
              Correction Requests
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#F1F3F5] text-[#181A20] flex items-center justify-center">
              <Clock className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#181A20] tracking-tight">
              {corrections.length}
            </div>
            <div className="text-[11px] text-[#6B7280] font-medium mt-1">
              Separate audit trails
            </div>
          </div>
        </div>
      </div>

      {/* ── Digital Health Consent Manager ── */}
      <div id="consent-section" className="mc-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E5E8EE]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#C0E6EE] text-[#133842] flex items-center justify-center">
              <Shield className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#181A20]">
                Digital Health Consent &amp; Provider Access Requests
              </h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Control which healthcare professionals can access your medical records or issue new prescriptions.
              </p>
            </div>
          </div>
          <span className="mc-pill text-[#133842] bg-[#C0E6EE]/50 border-[#97D5E2] self-start sm:self-auto">
            Consent Manager
          </span>
        </div>

        {/* Pending Access Requests */}
        {pendingRequests.length === 0 && activeConsents.length === 0 ? (
          <div className="p-4 bg-[#F8F9FA] rounded-2xl border border-[#E5E8EE] text-xs text-[#4B5563] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#2D7F4E] shrink-0" />
            <span>No pending access requests. Your health data is securely locked.</span>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingRequests.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#653812] uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#C77C0B] animate-pulse" />
                    Pending Consent Requests ({pendingRequests.length})
                  </span>
                </div>

                {pendingRequests.map((req) => {
                  const isDoc = req.providerRole === 'DOCTOR';
                  return (
                    <div
                      key={req.id}
                      className="p-5 rounded-2xl border border-[#FBD85E] bg-[#FDE88E]/30 space-y-3.5 shadow-2xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDoc ? 'bg-[#C0E6EE] text-[#133842]' : 'bg-[#D4EEDB] text-[#163925]'}`}>
                            {isDoc ? <Stethoscope className="w-5 h-5" /> : <FlaskConical className="w-5 h-5" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-[#181A20]">
                                {req.providerName}
                              </span>
                              <Badge status={isDoc ? 'info' : 'neutral'} variant="subtle" className="text-[10px]">
                                {isDoc ? 'Physician' : 'Diagnostic Lab'}
                              </Badge>
                              <span className="text-[11px] font-mono text-[#6B7280]">
                                {req.providerLicense}
                              </span>
                            </div>
                            <div className="text-xs text-[#4B5563] mt-0.5">
                              {req.providerOrg}
                            </div>
                            <div className="text-xs text-[#653812] mt-1.5 font-medium bg-[#FDE88E]/60 px-2.5 py-1 rounded-lg inline-block border border-[#FBD85E]/70">
                              Purpose: {req.purpose}
                            </div>
                          </div>
                        </div>

                        <div className="text-[11px] text-[#6B7280] shrink-0 sm:text-right font-mono">
                          Requested {new Date(req.requestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>

                      {/* Patient Decision Choices */}
                      <div className="pt-3 border-t border-[#FBD85E]/70">
                        <div className="text-[11px] font-semibold text-[#181A20] mb-2.5">
                          Select Access Level to Grant:
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                          {/* Option 1: Create Only */}
                          <button
                            type="button"
                            onClick={() => handleConsentDecision(req.id, 'GRANT_CREATE_ONLY')}
                            className="flex-1 px-3.5 py-2.5 text-xs font-semibold rounded-xl bg-white border border-[#E5E8EE] text-[#181A20] hover:bg-[#F8F9FA] hover:border-[#D1D5DB] transition-colors shadow-2xs text-left sm:text-center flex items-center justify-center gap-1.5"
                          >
                            <Lock className="w-3.5 h-3.5 text-[#207286] shrink-0" />
                            <span>Allow to create only new prescription or report</span>
                          </button>

                          {/* Option 2: Full Access */}
                          <button
                            type="button"
                            onClick={() => handleConsentDecision(req.id, 'GRANT_FULL_ACCESS')}
                            className="flex-1 px-3.5 py-2.5 text-xs font-semibold rounded-xl bg-[#181A20] text-white hover:bg-[#2B2F38] transition-colors shadow-2xs text-left sm:text-center flex items-center justify-center gap-1.5"
                          >
                            <Unlock className="w-3.5 h-3.5 text-[#D4EEDB] shrink-0" />
                            <span>Share all previous reports and create new report</span>
                          </button>

                          {/* Option 3: Reject */}
                          <button
                            type="button"
                            onClick={() => handleConsentDecision(req.id, 'REJECT')}
                            className="px-3.5 py-2.5 text-xs font-semibold rounded-xl bg-[#FFEAE5] border border-[#FFC8BD] text-[#DC350D] hover:bg-[#FFD7CE] transition-colors shadow-2xs"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Active Consents */}
            {activeConsents.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E5E8EE]">
                <span className="text-xs font-bold text-[#4B5563] uppercase tracking-wider block">
                  Active Provider Consents ({activeConsents.length})
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeConsents.map((consent) => (
                    <div
                      key={consent.id}
                      className="p-3.5 bg-white rounded-2xl border border-[#E5E8EE] flex items-center justify-between gap-3 text-xs shadow-2xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#181A20] truncate">
                          {consent.providerName}
                        </div>
                        <div className="text-[11px] text-[#6B7280] truncate">
                          {consent.providerOrg}
                        </div>
                        <div className="mt-1.5">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              consent.scope === 'CREATE_ONLY'
                                ? 'bg-[#FDE88E] text-[#653812] border border-[#FBD85E]'
                                : 'bg-[#D4EEDB] text-[#163925] border border-[#B8E3C3]'
                            }`}
                          >
                            {consent.scope === 'CREATE_ONLY'
                              ? 'Create New Only (Past Records Hidden)'
                              : 'Full Access (History & Issuance)'}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRevokeConsent(consent)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#DC350D] hover:bg-[#FFEAE5] border border-[#FFC8BD] rounded-xl shrink-0 transition-colors"
                      >
                        Revoke Access
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Recent records table ── */}
      <div className="mc-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EE] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#181A20]">Recent Clinical Records</h2>
          <Link
            to="/patient/records"
            className="text-xs font-semibold text-[#181A20] hover:text-[#207286] inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="mc-th">Document ID</th>
                <th className="mc-th">Category</th>
                <th className="mc-th">Clinical Title</th>
                <th className="mc-th">Issuing Provider</th>
                <th className="mc-th">Issue Date</th>
                <th className="mc-th">Status</th>
                <th className="mc-th text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((doc) => (
                <tr key={doc.id} className="hover:bg-[#F8F9FA] transition-colors">
                  <td className="mc-td font-mono text-xs text-[#4B5563]">{doc.documentNumber}</td>
                  <td className="mc-td">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        doc.category === 'PRESCRIPTION'
                          ? 'bg-[#C0E6EE] text-[#133842] border border-[#97D5E2]'
                          : 'bg-[#D4EEDB] text-[#163925] border border-[#B8E3C3]'
                      }`}
                    >
                      {doc.category === 'PRESCRIPTION' ? (
                        <Pill className="w-3 h-3" />
                      ) : (
                        <FlaskConical className="w-3 h-3" />
                      )}
                      {doc.category === 'PRESCRIPTION' ? 'Prescription' : 'Lab Report'}
                    </span>
                  </td>
                  <td className="mc-td font-semibold text-[#181A20] text-xs">{doc.title}</td>
                  <td className="mc-td">
                    <div className="text-xs font-medium text-slate-800">{doc.issuerName}</div>
                    <div className="text-[11px] text-slate-400">{doc.issuerOrg}</div>
                  </td>
                  <td className="mc-td text-xs text-slate-500 whitespace-nowrap">
                    {new Date(doc.issuedAt).toLocaleDateString()}
                  </td>
                  <td className="mc-td">
                    <Badge
                      variant={
                        doc.status === 'FINALIZED'
                          ? 'success'
                          : doc.status === 'SUPERSEDED'
                          ? 'warning'
                          : 'neutral'
                      }
                    >
                      {doc.status}
                    </Badge>
                  </td>
                  <td className="mc-td text-right">
                    <Link to={`/documents/${doc.id}`}>
                      <button className="mc-btn-outline text-xs px-2.5 py-1 h-7">View</button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Correction requests ── */}
      {corrections.length > 0 && (
        <div className="mc-card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">Submitted Correction Requests</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {corrections.map((corr) => (
              <div key={corr.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-900 font-mono">{corr.documentNumber}</span>
                    <span className="text-xs text-slate-500">— {corr.documentTitle}</span>
                    <Badge
                      variant={
                        corr.status === 'ACCEPTED'
                          ? 'success'
                          : corr.status === 'REJECTED'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {corr.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-600">
                    <strong>Requested:</strong> {corr.requestedChanges}
                  </div>
                  {corr.reviewNotes && (
                    <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg mt-1">
                      <strong>Review Feedback:</strong> {corr.reviewNotes}
                    </div>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 shrink-0 sm:text-right">
                  Submitted {new Date(corr.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
