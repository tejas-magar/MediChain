import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Stethoscope,
  FlaskConical,
  User,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useRole } from '../../context/RoleContext';
import { UserRole } from '../../types';

interface PortalConfig {
  id: UserRole;
  title: string;
  badge: string;
  description: string;
  identifierLabel: string;
  identifierPlaceholder: string;
  icon: React.ElementType;
  demoUser: {
    label: string;
    email: string;
    pass: string;
    meta: string;
  };
}

const PORTALS: Record<UserRole, PortalConfig> = {
  PATIENT: {
    id: 'PATIENT',
    title: 'Patient Portal',
    badge: 'ABHA & Personal Health Records',
    description: 'Access and review your verifiable medical records, active prescriptions, lab panels, and cryptographic ABHA health certificates.',
    identifierLabel: 'Email or ABHA Number / Patient ID',
    identifierPlaceholder: 'e.g. aarav.sharma@example.in or ABHA-91-8841-1029',
    icon: User,
    demoUser: {
      label: 'Demo Patient: Aarav Sharma (ABHA ID)',
      email: 'aarav.sharma@example.in',
      pass: 'Password123!',
      meta: 'ABHA: 91-8841-1029 • New Delhi',
    },
  },
  DOCTOR: {
    id: 'DOCTOR',
    title: 'Physician Portal',
    badge: 'Clinical EHR & Prescribing (NMC/MCI)',
    description: 'Search verified patients via ABHA ID, issue cryptographically signed prescriptions, and review longitudinal clinical folders.',
    identifierLabel: 'Physician Work Email',
    identifierPlaceholder: 'e.g. dr.rajesh.varma@aiims.edu.in',
    icon: Stethoscope,
    demoUser: {
      label: 'Demo Doctor: Dr. Rajesh Varma, MD, DM',
      email: 'dr.rajesh.varma@aiims.edu.in',
      pass: 'Password123!',
      meta: 'NMC-DL-2018-9412 • AIIMS New Delhi',
    },
  },
  TESTING_LAB: {
    id: 'TESTING_LAB',
    title: 'Pathology & Testing Lab',
    badge: 'Diagnostic Panel Certification (NABL/ICMR)',
    description: 'Process patient specimen test panels, record structured results, and finalize NABL-accredited diagnostic certificates.',
    identifierLabel: 'Laboratory Facility Email',
    identifierPlaceholder: 'e.g. reference.lab@lalpathlabs.com',
    icon: FlaskConical,
    demoUser: {
      label: 'Demo Lab: Dr. Lal PathLabs',
      email: 'reference.lab@lalpathlabs.com',
      pass: 'Password123!',
      meta: 'NABL-MC-88910 • ICMR Reg: 1042',
    },
  },
};

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { role: contextRole, setRole, loginUser } = useRole();

  // Determine initial portal from URL parameter, context, or default to PATIENT
  const urlPortal = searchParams.get('portal')?.toUpperCase() as UserRole;
  const initialPortal: UserRole =
    urlPortal && PORTALS[urlPortal] ? urlPortal : contextRole || 'PATIENT';

  const [activePortal, setActivePortal] = useState<UserRole>(initialPortal);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mismatchRole, setMismatchRole] = useState<UserRole | null>(null);

  const portal = PORTALS[activePortal];
  const Icon = portal.icon;

  const handlePortalSwitch = (newPortal: UserRole) => {
    setActivePortal(newPortal);
    setRole(newPortal);
    setSearchParams({ portal: newPortal.toLowerCase() });
    setErrorMessage(null);
    setMismatchRole(null);
  };

  const fillDemoCredentials = () => {
    setIdentifier(portal.demoUser.email);
    setPassword(portal.demoUser.pass);
    setErrorMessage(null);
    setMismatchRole(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMessage('Please enter both your identifier and password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setMismatchRole(null);

    try {
      // Authenticate with expected role enforcement
      const user = await loginUser(identifier.trim(), password, activePortal);

      // Redirect to role overview
      if (user.role === 'PATIENT') {
        navigate('/patient/overview');
      } else if (user.role === 'DOCTOR') {
        navigate('/doctor/overview');
      } else {
        navigate('/lab/overview');
      }
    } catch (err: any) {
      if (err.code === 'ROLE_MISMATCH') {
        setErrorMessage(err.message);
        if (err.message.includes('Physician') || err.message.includes('Doctor')) {
          setMismatchRole('DOCTOR');
        } else if (err.message.includes('Patient')) {
          setMismatchRole('PATIENT');
        } else if (err.message.includes('Lab')) {
          setMismatchRole('TESTING_LAB');
        }
      } else {
        setErrorMessage(err.message || 'Authentication failed. Please verify your credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-10">
      {/* Top Header Card */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold mb-3.5 shadow-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>MediChain • Privacy-Preserving Health Network</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Select Your Healthcare Portal
        </h1>
        <p className="text-slate-500 text-sm mt-1.5 max-w-lg mx-auto">
          Separated, role-authenticated access for Patients, Licensed Physicians, and Diagnostic Laboratories.
        </p>
      </div>

      {/* Portal Tabs Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-8">
        {(Object.keys(PORTALS) as UserRole[]).map((r) => {
          const cfg = PORTALS[r];
          const TabIcon = cfg.icon;
          const isSelected = activePortal === r;

          return (
            <button
              key={r}
              type="button"
              onClick={() => handlePortalSwitch(r)}
              className={`p-4 rounded-2xl border text-left transition-all duration-200 relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'bg-white border-[#181A20] shadow-sm ring-2 ring-[#181A20]/10'
                  : 'bg-white/80 border-[#E5E8EE] hover:border-[#D1D5DB] hover:bg-white text-[#4B5563]'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-[#181A20] text-white' : 'bg-[#F1F3F5] text-[#4B5563]'
                  }`}
                >
                  <TabIcon className="w-5 h-5" />
                </div>
                {isSelected && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2D7F4E] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2D7F4E]"></span>
                  </span>
                )}
              </div>
              <div>
                <div
                  className={`text-sm font-bold leading-tight ${
                    isSelected ? 'text-[#181A20]' : 'text-[#374151]'
                  }`}
                >
                  {cfg.title}
                </div>
                <div className="text-[11px] text-[#6B7280] font-medium mt-1">
                  {cfg.badge}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Login Form Card */}
      <div className="mc-card p-6 sm:p-8">
        {/* Portal Information Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-[#E5E8EE] gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#181A20] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#181A20]">{portal.title} Sign In</h2>
                <span className="mc-pill text-[10px]">
                  Secure
                </span>
              </div>
              <p className="text-xs text-[#6B7280] mt-0.5">{portal.description}</p>
            </div>
          </div>

          {/* Quick Demo Fill Button */}
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl bg-[#FDE88E]/60 text-[#653812] border border-[#FBD85E] hover:bg-[#FDE88E] transition-colors self-start sm:self-auto"
            title="Auto-fill verified demo test account credentials"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C77C0B]" />
            <span>Auto-fill Demo</span>
          </button>
        </div>

        {/* Mismatch Alert Banner */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-[#FFEAE5] border border-[#FFC8BD] text-[#DC350D] text-xs">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-[#DC350D] shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="font-semibold">{errorMessage}</div>
                {mismatchRole && (
                  <button
                    type="button"
                    onClick={() => handlePortalSwitch(mismatchRole)}
                    className="mt-2 inline-flex items-center gap-1 font-bold text-[#9B1C04] underline hover:no-underline"
                  >
                    Switch to {PORTALS[mismatchRole].title} now <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-[#181A20] uppercase tracking-wider mb-2">
              {portal.identifierLabel}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9CA3AF]">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={portal.identifierPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 bg-[#F7F8FA] border border-[#E5E8EE] rounded-xl text-sm text-[#181A20] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#58B6CA] focus:bg-white transition-all font-sans"
                required
              />
            </div>
            {activePortal === 'PATIENT' && (
              <p className="text-[11px] text-[#6B7280] mt-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#2D7F4E]" />
                You can sign in using your registered email OR your auto-generated Patient ID (e.g. MRN-2026-8841-1029).
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-[#181A20] uppercase tracking-wider">
                Password
              </label>
              <span className="text-[11px] text-[#6B7280] font-medium">Secure End-to-End Encryption</span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9CA3AF]">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-[#F7F8FA] border border-[#E5E8EE] rounded-xl text-sm text-[#181A20] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#58B6CA] focus:bg-white transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#9CA3AF] hover:text-[#181A20]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-[#181A20] hover:bg-[#2B2F38] disabled:bg-[#9CA3AF] text-white font-semibold rounded-xl text-sm transition-all duration-150 flex items-center justify-center gap-2 shadow-xs"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In to {portal.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Demo Account Quick-Selection Card */}
        <div className="mt-8 pt-6 border-t border-[#E5E8EE] bg-[#F7F8FA]/80 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-6 sm:p-8 rounded-b-2xl">
          <div className="text-xs font-bold text-[#653812] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#C77C0B]" />
            <span>Preset Demo Account Available</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#E5E8EE] shadow-2xs">
            <div>
              <div className="text-xs font-bold text-[#181A20]">{portal.demoUser.label}</div>
              <div className="text-[11px] text-[#6B7280] font-mono mt-0.5">
                {portal.demoUser.email} • {portal.demoUser.meta}
              </div>
            </div>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="text-xs font-semibold px-3.5 py-1.5 bg-[#FDE88E]/60 text-[#653812] border border-[#FBD85E] hover:bg-[#FDE88E] rounded-xl transition-colors shrink-0"
            >
              Load Credentials
            </button>
          </div>

          {/* Registration Navigation */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#6B7280] gap-3">
            <span>
              Need a new account?{' '}
              <Link
                to={`/register?role=${activePortal.toLowerCase()}`}
                className="font-bold text-[#181A20] hover:underline"
              >
                Register as {portal.title.replace(' Portal', '')}
              </Link>
            </span>
            <Link
              to="/verify"
              className="inline-flex items-center gap-1 text-[#4B5563] hover:text-[#181A20] font-medium"
            >
              Verify a QR code without logging in <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
