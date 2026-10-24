import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Pill,
  PlusCircle,
  Search,
  FileSignature,
  ArrowRight,
  Clock,
  Stethoscope,
} from 'lucide-react';
import { useRole } from '../../context/RoleContext';
import { mockService } from '../../services/mockService';
import { apiClient } from '../../services/apiClient';
import { Badge, Button, Card, CardHeader, CardTitle, CardContent } from '../../components/ui';

export const DoctorOverview: React.FC = () => {
  const { activeDoctor } = useRole();
  const [issuedDocs, setIssuedDocs] = useState(() =>
    mockService.getDocumentsByIssuer(activeDoctor.id, activeDoctor.licenseNumber)
  );

  useEffect(() => {
    apiClient
      .getDocuments()
      .then((res) => {
        if (res.documents) {
          mockService.syncFromBackend(res.documents);
          setIssuedDocs(mockService.getDocumentsByIssuer(activeDoctor.id, activeDoctor.licenseNumber));
        }
      })
      .catch(() => {});
    setIssuedDocs(mockService.getDocumentsByIssuer(activeDoctor.id, activeDoctor.licenseNumber));
  }, [activeDoctor.id, activeDoctor.licenseNumber]);

  const activePrescriptions = issuedDocs.filter((d) => d.status === 'FINALIZED');
  const supersededDocs = issuedDocs.filter((d) => d.status === 'SUPERSEDED');

  return (
    <div className="space-y-6">
      {/* Doctor Header Banner */}
      <div className="mc-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-[#181A20] text-white font-bold flex items-center justify-center text-lg shrink-0 shadow-xs">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-xl font-bold text-[#181A20] tracking-tight">
                {activeDoctor.fullName}
              </h1>
              <span className="mc-pill">
                {activeDoctor.licenseNumber}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B7280] mt-1.5">
              <span>{activeDoctor.specialty}</span>
              <span className="text-[#D1D5DB]">•</span>
              <span>{activeDoctor.organization}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <Link to="/doctor/patients">
            <button className="mc-btn-outline text-xs px-3.5 py-2">
              <Search className="w-3.5 h-3.5" />
              Find Patient
            </button>
          </Link>
          <Link to="/doctor/prescriptions/new">
            <button className="mc-btn-primary text-xs px-3.5 py-2">
              <PlusCircle className="w-3.5 h-3.5" />
              Create Prescription
            </button>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Active Prescriptions (Mint) */}
        <div className="mc-card-mint p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#163925] uppercase tracking-wider">
              Active Prescriptions
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#163925] flex items-center justify-center shadow-2xs">
              <FileSignature className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#163925] tracking-tight">
              {activePrescriptions.length}
            </div>
            <div className="text-[11px] text-[#2D7F4E] font-medium mt-1">
              Digitally signed and sealed
            </div>
          </div>
        </div>

        {/* Card 2: Amended / Superseded (Buttercup) */}
        <div className="mc-card-butter p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#653812] uppercase tracking-wider">
              Amended / Superseded
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#653812] flex items-center justify-center shadow-2xs">
              <Clock className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#653812] tracking-tight">
              {supersededDocs.length}
            </div>
            <div className="text-[11px] text-[#8A5314] font-medium mt-1">
              Controlled versioning trail
            </div>
          </div>
        </div>

        {/* Card 3: Total Issued Records (Sky) */}
        <div className="mc-card-sky p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#133842] uppercase tracking-wider">
              Total Issued Records
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#133842] flex items-center justify-center shadow-2xs">
              <Pill className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-[#133842] tracking-tight">
              {issuedDocs.length}
            </div>
            <div className="text-[11px] text-[#207286] font-medium mt-1">
              Across all assigned patients
            </div>
          </div>
        </div>
      </div>

      {/* Issued Prescriptions Table */}
      <Card className="mc-card overflow-hidden">
        <CardHeader className="border-b border-[#E5E8EE] px-6 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold text-[#181A20]">Recent Issued Prescriptions</CardTitle>
            <Link
              to="/doctor/prescriptions"
              className="text-xs font-semibold text-[#181A20] hover:text-[#207286] inline-flex items-center"
            >
              View All Prescriptions <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3">RX Number</th>
                  <th className="py-3 px-3">Patient Name</th>
                  <th className="py-3 px-3">Clinical Indication / Title</th>
                  <th className="py-3 px-3">Version</th>
                  <th className="py-3 px-3">Issued Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {issuedDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-mono font-medium text-slate-900">
                      {doc.documentNumber}
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      {doc.patientName} ({doc.patientMrn})
                    </td>
                    <td className="py-3 px-3 text-slate-700">{doc.title}</td>
                    <td className="py-3 px-3 font-mono text-slate-600">v{doc.version}</td>
                    <td className="py-3 px-3 text-slate-500">
                      {new Date(doc.issuedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3">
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
                    <td className="py-3 px-3 text-right">
                      <Link to={`/documents/${doc.id}`}>
                        <Button variant="outline" size="sm" className="text-xs">
                          Inspect
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
