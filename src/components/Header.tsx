import React, { useState } from "react";
import {
  ShieldAlert,
  Radio,
  Eye,
  BellRing,
  Volume2,
  VolumeX,
  Camera,
  Layers,
  MapPin,
  Clock,
  Sparkles,
  ScanFace,
  Bell,
  AlertTriangle,
  User,
  Activity,
  BarChart3,
  ChevronDown,
  Shield,
  LifeBuoy,
} from "lucide-react";
import { soundService } from "../services/audioAlarm";
import { UserProfile, UserRole } from "../types";
import { NotificationCenterDropdown } from "./NotificationCenterDropdown";

export type NavigationTab =
  | "overview"
  | "sos"
  | "report_incident"
  | "incident_manager"
  | "map"
  | "alerts"
  | "analytics"
  | "personal"
  | "control_room"
  | "tracking"
  | "face_recognition"
  | "dispatch";

interface HeaderProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  unreadPersonalAlerts: number;
  activeIntruderCount: number;
  activeSOSCount: number;
  unreadNotificationsCount: number;
  notifications: any[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  currentUser: UserProfile;
  onOpenProfileModal: () => void;
  onOpenSOSModal: () => void;
  onSimulateIntrusion: () => void;
  onOpenWebcamTest: () => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  hasActiveLockdown: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  unreadPersonalAlerts,
  activeIntruderCount,
  activeSOSCount,
  unreadNotificationsCount,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  currentUser,
  onOpenProfileModal,
  onOpenSOSModal,
  onSimulateIntrusion,
  onOpenWebcamTest,
  isMuted,
  setIsMuted,
  hasActiveLockdown,
}) => {
  const [timeString, setTimeString] = React.useState<string>("");
  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);
  const [isCCTVMenuOpen, setIsCCTVMenuOpen] = useState(false);

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleSound = () => {
    const newMuted = !isMuted;
    soundService.isMuted = newMuted;
    setIsMuted(newMuted);
    if (!newMuted) {
      soundService.playRadioChirp();
    }
  };

  const isCCTVSection =
    activeTab === "personal" ||
    activeTab === "control_room" ||
    activeTab === "tracking" ||
    activeTab === "face_recognition" ||
    activeTab === "dispatch";

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 border-b border-slate-800 backdrop-blur-md">
      {/* Top emergency lockdown bar if active */}
      {hasActiveLockdown && (
        <div className="bg-rose-600 text-white text-xs font-mono font-bold py-1 px-4 text-center tracking-wider flex items-center justify-center gap-2 animate-pulse">
          <ShieldAlert className="w-4 h-4" />
          CAMPUS SECURITY LOCKDOWN ACTIVE: ALL PEDESTRIAN GATES ARMED & ACCESS CONTROL RESTRICTED
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between py-3 gap-3">
          {/* Logo & Identity */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
            <div
              onClick={() => setActiveTab("overview")}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-indigo-600 to-amber-500 p-0.5 shadow-lg shadow-rose-950/50 group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Shield className="w-5 h-5 text-indigo-400 group-hover:text-rose-500 transition-colors" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-bold tracking-tight text-white font-['Chakra_Petch',sans-serif]">
                    CAMPUS SHIELD
                  </h1>
                  <span className="text-[10px] font-mono uppercase bg-indigo-950 text-indigo-300 border border-indigo-700/60 px-2 py-0.5 rounded font-bold">
                    v2.0 PRO
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 flex items-center gap-1.5 font-mono">
                  <span>CAMPUS SAFETY & EMERGENCY MANAGEMENT</span>
                  <span className="inline-block w-1 h-1 rounded-full bg-emerald-400"></span>
                  <span className="text-emerald-400">SYSTEM ONLINE</span>
                </p>
              </div>
            </div>

            {/* Quick Mobile Sound & User Profile */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={onOpenProfileModal}
                className="px-2 py-1 rounded-lg bg-slate-800 text-xs font-mono text-slate-300"
              >
                {currentUser.role}
              </button>
              <button
                onClick={toggleSound}
                className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              </button>
            </div>
          </div>

          {/* Action Center: Notifications, SOS Button, Persona, Audio */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap relative">
            {/* Live Clock */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{timeString}</span>
              <span className="text-[10px] text-slate-500">UTC</span>
            </div>

            {/* Emergency SOS Quick-Launcher Button */}
            <button
              id="header-btn-sos"
              onClick={onOpenSOSModal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold rounded-lg bg-rose-600 hover:bg-rose-500 text-white border border-rose-400 shadow-md shadow-rose-950/60 transition-all cursor-pointer"
              title="Immediate Emergency SOS"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
              <span>SOS EMERGENCY</span>
              {activeSOSCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-950 text-[10px] font-bold">
                  {activeSOSCount}
                </span>
              )}
            </button>

            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button
                id="header-btn-notifications"
                onClick={() => setIsNotifDropdownOpen(!isNotifDropdownOpen)}
                className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/80 hover:text-white text-slate-300 relative transition-all"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-mono font-bold flex items-center justify-center border border-slate-900 animate-pulse">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              <NotificationCenterDropdown
                isOpen={isNotifDropdownOpen}
                onClose={() => setIsNotifDropdownOpen(false)}
                notifications={notifications}
                onMarkAsRead={onMarkNotificationRead}
                onMarkAllAsRead={onMarkAllNotificationsRead}
                onNavigateTab={(tab) => {
                  setActiveTab(tab as any);
                  setIsNotifDropdownOpen(false);
                }}
              />
            </div>

            {/* User Persona Switcher Pill */}
            <button
              id="header-btn-profile"
              onClick={onOpenProfileModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono transition-all text-slate-200"
              title="Switch user role & settings"
            >
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-bold text-white">{currentUser.name.split(" ")[0]}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
                {currentUser.role}
              </span>
            </button>

            {/* Webcam Live Testing */}
            <button
              id="btn-test-webcam"
              onClick={onOpenWebcamTest}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-950/60 text-indigo-200 border border-indigo-700/60 hover:bg-indigo-900/80 hover:text-white transition-all shadow-sm"
              title="Test unauthorized detection with your device camera"
            >
              <Camera className="w-3.5 h-3.5 text-indigo-400" />
              <span>CCTV Lens Test</span>
            </button>

            {/* Trigger Simulation Button */}
            <button
              id="btn-trigger-simulation"
              onClick={onSimulateIntrusion}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition-all"
              title="Simulate perimeter intrusion alert"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simulate Breach</span>
            </button>

            {/* Audio Siren Toggle */}
            <button
              id="btn-toggle-sound"
              onClick={toggleSound}
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                isMuted
                  ? "bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200"
                  : "bg-emerald-950/40 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/50"
              }`}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sirens On</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Primary Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 pt-1 border-t border-slate-800/60 scrollbar-none">
          {/* 1. Overview Dashboard */}
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "overview"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          {/* 2. Emergency SOS Hub */}
          <button
            onClick={() => setActiveTab("sos")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "sos"
                ? "bg-rose-600 text-white shadow-md shadow-rose-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>Emergency SOS</span>
            {activeSOSCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping"></span>
            )}
          </button>

          {/* 3. Incident Reports & Tracker */}
          <button
            onClick={() => setActiveTab("report_incident")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "report_incident"
                ? "bg-amber-600 text-white shadow-md shadow-amber-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Report Incident</span>
          </button>

          {/* 4. Admin / Security Incident Command (Visible to all for demonstration) */}
          <button
            onClick={() => setActiveTab("incident_manager")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "incident_manager"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Shield className="w-4 h-4 text-indigo-400" />
            <span>Incident Command</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
              ADMIN
            </span>
          </button>

          {/* 5. Interactive Campus Safety Map */}
          <button
            onClick={() => setActiveTab("map")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "map"
                ? "bg-cyan-600 text-white shadow-md shadow-cyan-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <MapPin className="w-4 h-4 text-cyan-400" />
            <span>Safety Map</span>
          </button>

          {/* 6. Campus Safety Alerts */}
          <button
            onClick={() => setActiveTab("alerts")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "alerts"
                ? "bg-sky-600 text-white shadow-md shadow-sky-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Bell className="w-4 h-4 text-sky-400" />
            <span>Safety Alerts</span>
          </button>

          {/* 7. Analytics */}
          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "analytics"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            <span>Analytics</span>
          </button>

          {/* CCTV & AI Surveillance Cluster (Preserved Working Features) */}
          <div className="h-5 w-[1px] bg-slate-800 mx-1 shrink-0" />

          {/* CCTV Control Room */}
          <button
            onClick={() => setActiveTab("control_room")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "control_room"
                ? "bg-slate-800 text-white border border-slate-700"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>Control Room (7 Cams)</span>
          </button>

          {/* Automated Camera Tracking */}
          <button
            onClick={() => setActiveTab("tracking")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "tracking"
                ? "bg-slate-800 text-white border border-slate-700"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Eye className="w-4 h-4 text-cyan-400" />
            <span>Camera Tracking Handoff</span>
            {activeIntruderCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            )}
          </button>

          {/* Facial Recognition Hub */}
          <button
            onClick={() => setActiveTab("face_recognition")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "face_recognition"
                ? "bg-slate-800 text-white border border-slate-700"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <ScanFace className="w-4 h-4 text-indigo-400" />
            <span>Facial Recognition</span>
          </button>

          {/* Guard Dispatch */}
          <button
            onClick={() => setActiveTab("dispatch")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "dispatch"
                ? "bg-slate-800 text-white border border-slate-700"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Radio className="w-4 h-4 text-indigo-400" />
            <span>Guard Dispatch</span>
          </button>

          {/* Personal VIP Dashboard */}
          <button
            onClick={() => setActiveTab("personal")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "personal"
                ? "bg-rose-950/80 text-rose-200 border border-rose-700"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <BellRing className="w-4 h-4 text-rose-400" />
            <span>Chief Alert Console</span>
            {unreadPersonalAlerts > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[9px] font-bold">
                1
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
