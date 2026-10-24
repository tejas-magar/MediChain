import React, { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import {
  Pill,
  Search,
  PlusCircle,
  QrCode,
  Menu,
  X,
  Stethoscope,
  LayoutDashboard,
  FileText,
  AlertTriangle,
  AlertCircle,
  Folder,
  Share2,
  User,
  FlaskConical,
  ShieldCheck,
  ChevronRight,
  LogIn,
  UserPlus,
  LogOut,
  Bell,
} from 'lucide-react';
import { useRole } from '../../context/RoleContext';

export const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const { isPatient, isDoctor, currentUser, logoutUser } = useRole();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const patientNav = [
    { label: 'Dashboard', to: '/patient/overview', icon: LayoutDashboard },
    { label: 'Medical Records', to: '/patient/records', icon: FileText },
    { label: 'Medications', to: '/patient/prescriptions', icon: Pill },
    { label: 'Allergies', to: '/patient/records?category=ALLERGIES', icon: AlertTriangle },
    { label: 'Conditions', to: '/patient/records?category=CONDITIONS', icon: AlertCircle },
    { label: 'Medical History', to: '/patient/records', icon: Folder },
    { label: 'Shared Access', to: '/patient/records?tab=shared', icon: Share2 },
    { label: 'Profile', to: '/patient/overview', icon: User },
    { label: 'Verify Document', to: '/verify', icon: QrCode },
  ];

  const doctorNav = [
    { label: 'Dashboard', to: '/doctor/overview', icon: LayoutDashboard },
    { label: 'Prescriptions', to: '/doctor/prescriptions', icon: Pill },
    { label: 'Create Prescription', to: '/doctor/prescriptions/new', icon: PlusCircle },
    { label: 'Find Patient', to: '/doctor/patients', icon: Search },
    { label: 'Verify Document', to: '/verify', icon: QrCode },
  ];

  const labNav = [
    { label: 'Dashboard', to: '/lab/overview', icon: LayoutDashboard },
    { label: 'Lab Reports', to: '/lab/reports', icon: FlaskConical },
    { label: 'Create Lab Report', to: '/lab/reports/new', icon: PlusCircle },
    { label: 'Find Patient', to: '/lab/patients', icon: Search },
    { label: 'Verify Document', to: '/verify', icon: QrCode },
  ];

  const navItems = isPatient ? patientNav : isDoctor ? doctorNav : labNav;
  const roleLabel = isPatient ? 'Patient' : isDoctor ? 'Doctor' : 'Testing Lab';

  const sidebarContent = (
    <aside className="relative flex flex-col h-full bg-white select-none border-r border-[#E5E8EE]">
      {/* Brand Header */}
      <div className="px-6 py-5 border-b border-[#E5E8EE] flex items-center space-x-3.5">
        <div className="w-10 h-10 rounded-2xl bg-[#181A20] flex items-center justify-center text-white shrink-0 shadow-xs">
          <Stethoscope className="w-5 h-5 text-white" strokeWidth={2.2} />
        </div>
        <div>
          <div className="text-[#181A20] font-bold text-lg tracking-tight leading-none">
            MediChain
          </div>
          <div className="text-[#6B7280] text-xs font-normal mt-1 leading-none">
            Clinical Health Network
          </div>
        </div>
      </div>

      {/* Nav Items List */}
      <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `mc-sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Role & Portal Status */}
      <div className="px-4 py-3 border-t border-[#E5E8EE] bg-[#F7F8FA]/60">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5 px-1">
          {currentUser ? 'Authenticated Account' : 'Digital Health Access'}
        </div>
        {currentUser ? (
          <div className="p-3 bg-white border border-[#E5E8EE] rounded-2xl shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-[#181A20]">
                <ShieldCheck className="w-4 h-4 text-[#2D7F4E]" />
                <span>{roleLabel} Portal</span>
              </span>
              <span className="text-[10px] font-mono font-semibold text-[#163925] bg-[#D4EEDB] px-2 py-0.5 rounded-full border border-[#B8E3C3]">
                VERIFIED
              </span>
            </div>
            <div className="text-xs font-semibold text-[#181A20] mt-1.5 truncate">
              {currentUser.fullName}
            </div>
            <div className="text-[11px] text-[#6B7280] font-mono truncate">
              {currentUser.mrn || currentUser.licenseNumber || currentUser.email}
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#F1F3F5] flex items-center justify-between">
              <span className="text-[10px] text-[#2D7F4E] font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2D7F4E] inline-block" />
                Active
              </span>
              <button
                type="button"
                onClick={async () => {
                  await logoutUser();
                  navigate('/login');
                }}
                className="text-[#DC350D] hover:text-[#9B1C04] text-[11px] font-semibold hover:underline inline-flex items-center gap-1"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-white border border-[#E5E8EE] rounded-2xl shadow-2xs">
            <div className="text-xs font-semibold text-[#181A20]">Guest Session</div>
            <div className="text-[11px] text-[#6B7280] mt-0.5">Sign in to access verifiable health records.</div>
            <div className="mt-2 flex gap-1.5">
              <Link
                to="/login"
                className="flex-1 text-center py-1.5 text-xs font-semibold bg-[#181A20] text-white rounded-xl hover:bg-[#2B2F38] transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="flex-1 text-center py-1.5 text-xs font-semibold bg-white text-[#181A20] rounded-xl hover:bg-[#F8F9FA] transition-colors border border-[#E5E8EE]"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* User profile footer */}
      {currentUser && (
        <div className="px-5 py-3.5 border-t border-[#E5E8EE] flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#181A20] flex items-center justify-center text-white text-xs font-bold shrink-0">
              {currentUser.fullName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[#181A20] text-xs font-bold truncate leading-tight">
                {currentUser.fullName}
              </div>
              <div className="text-[#6B7280] text-[10px] truncate mt-0.5 font-mono">
                {currentUser.role}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              await logoutUser();
              navigate('/login');
            }}
            className="p-1.5 rounded-xl text-[#6B7280] hover:text-[#DC350D] hover:bg-[#FFEAE5] transition-colors"
            title="Log Out of MediChain"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex font-sans">
      {/* Desktop sidebar */}
      <div className="hidden md:flex w-64 shrink-0 flex-col bg-white fixed inset-y-0 left-0 z-20">
        {sidebarContent}
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-[#181A20]/40 backdrop-blur-sm" />
        </div>
      )}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 md:hidden flex flex-col bg-white shadow-xl transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          className="absolute top-4 right-4 text-[#6B7280] hover:text-[#181A20] p-1"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="w-5 h-5" />
        </button>
        {sidebarContent}
      </div>

      {/* Right panel (header + main) */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen">
        {/* Top header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-[#E5E8EE] sticky top-0 z-10 flex items-center px-6 gap-4">
          {/* Mobile hamburger */}
          <button
            className="md:hidden text-[#6B7280] hover:text-[#181A20] mr-1"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb / page context */}
          <div className="flex items-center text-xs text-[#6B7280] gap-1.5 font-medium">
            <span className="text-[#181A20] font-semibold">
              {currentUser ? `${roleLabel} Portal` : 'MediChain Health Network'}
            </span>
            {currentUser && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF]" />
                <span className="text-[#4B5563] truncate max-w-[160px]">{currentUser.fullName}</span>
              </>
            )}
          </div>

          <div className="ml-auto flex items-center gap-3">
            {/* Notification bell with soft coral dot matching mockup */}
            <button
              type="button"
              className="relative p-2 rounded-xl text-[#6B7280] hover:text-[#181A20] hover:bg-[#F1F3F5] transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF7A59]" />
            </button>

            {/* Auth navigation links */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono font-medium bg-[#F1F3F5] text-[#374151] px-2.5 py-1 rounded-full border border-[#E5E8EE]">
                  {currentUser.mrn || currentUser.licenseNumber || currentUser.email}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await logoutUser();
                    navigate('/login');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#DC350D] bg-white hover:bg-[#FFEAE5] px-2.5 py-1.5 rounded-xl border border-[#E5E8EE] transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#181A20] hover:bg-[#F1F3F5] bg-white px-3 py-1.5 rounded-xl border border-[#E5E8EE] transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/register"
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#181A20] hover:bg-[#2B2F38] px-3.5 py-1.5 rounded-xl transition-colors shadow-xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </Link>
              </div>
            )}

            {/* Avatar - only when authenticated */}
            {currentUser && (
              <div className="w-8 h-8 rounded-full bg-[#181A20] flex items-center justify-center text-white text-xs font-bold ml-1">
                {currentUser.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </div>
            )}
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 px-6 sm:px-8 py-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-[#E5E8EE] py-3.5 px-8 flex items-center justify-between text-xs text-[#6B7280]">
          <span>MediChain Health Network &bull; Clinical EHR Platform &copy; 2026</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2D7F4E] inline-block" />
            Verified Cryptographic Records Active
          </span>
        </footer>
      </div>
    </div>
  );
};

export default AppLayout;
