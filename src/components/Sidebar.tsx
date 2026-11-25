import React from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  BellRing,
  Camera,
  Eye,
  Layers,
  MapPin,
  Radio,
  ScanFace,
  Shield,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";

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

export interface NavItemConfig {
  id: NavigationTab;
  label: string;
  group: "Campus Safety" | "CCTV & AI Surveillance";
  icon: React.ElementType;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: "overview", label: "Dashboard", group: "Campus Safety", icon: Activity },
  { id: "sos", label: "Emergency SOS", group: "Campus Safety", icon: ShieldAlert },
  { id: "report_incident", label: "Report Incident", group: "Campus Safety", icon: AlertTriangle },
  { id: "incident_manager", label: "Incident Command", group: "Campus Safety", icon: Shield },
  { id: "map", label: "Safety Map", group: "Campus Safety", icon: MapPin },
  { id: "alerts", label: "Safety Alerts", group: "Campus Safety", icon: Bell },
  { id: "analytics", label: "Analytics", group: "Campus Safety", icon: BarChart3 },
  { id: "control_room", label: "Control Room (7 Cams)", group: "CCTV & AI Surveillance", icon: Layers },
  { id: "tracking", label: "Camera Handoff", group: "CCTV & AI Surveillance", icon: Eye },
  { id: "face_recognition", label: "Facial & ID Hub", group: "CCTV & AI Surveillance", icon: ScanFace },
  { id: "dispatch", label: "Guard Dispatch", group: "CCTV & AI Surveillance", icon: Radio },
  { id: "personal", label: "Chief Alert Console", group: "CCTV & AI Surveillance", icon: BellRing },
];

interface SidebarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  activeSOSCount: number;
  activeIntruderCount: number;
  unreadPersonalAlerts: number;
  onOpenWebcamTest: () => void;
  onSimulateIntrusion: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpenMobile,
  onCloseMobile,
  activeSOSCount,
  activeIntruderCount,
  unreadPersonalAlerts,
  onOpenWebcamTest,
  onSimulateIntrusion,
}) => {
  const safetyItems = NAV_ITEMS.filter((item) => item.group === "Campus Safety");
  const cctvItems = NAV_ITEMS.filter((item) => item.group === "CCTV & AI Surveillance");

  const handleSelect = (tab: NavigationTab) => {
    setActiveTab(tab);
    onCloseMobile();
  };

  const renderNavButton = (item: NavItemConfig) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    const isSOS = item.id === "sos";

    return (
      <button
        key={item.id}
        id={`nav-btn-${item.id}`}
        onClick={() => handleSelect(item.id)}
        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
          isActive
            ? isSOS
              ? "bg-rose-600 text-white shadow-sm"
              : "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
            : "text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800/80 hover:text-blue-700 dark:hover:text-white"
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 ${
              isActive
                ? "text-white"
                : isSOS
                ? "text-rose-500"
                : item.group === "CCTV & AI Surveillance"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-blue-600 dark:text-blue-400"
            }`}
          />
          <span className="truncate">{item.label}</span>
        </span>

        {item.id === "sos" && activeSOSCount > 0 && (
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
              isActive
                ? "bg-rose-800 text-white"
                : "bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
            }`}
          >
            {activeSOSCount}
          </span>
        )}

        {item.id === "tracking" && activeIntruderCount > 0 && (
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
              isActive
                ? "bg-blue-800 text-white"
                : "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
            }`}
          >
            {activeIntruderCount}
          </span>
        )}

        {item.id === "personal" && unreadPersonalAlerts > 0 && (
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
              isActive
                ? "bg-blue-800 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            {unreadPersonalAlerts}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Persistent Desktop Sidebar / Slide-over Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 shrink-0 ${
          isOpenMobile ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Brand Identity Header */}
        <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <button
            onClick={() => handleSelect("overview")}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-600 flex items-center justify-center shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white font-display">
                  CAMPUS SHIELD
                </span>
                <span className="text-[9px] font-mono uppercase bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-1.5 py-0.5 rounded font-bold">
                  P3
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                SYSTEM PROTECTED
              </span>
            </div>
          </button>

          <button
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto cs-scroll p-3 space-y-5">
          <div>
            <div className="px-3 mb-2 text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Campus Safety
            </div>
            <div className="space-y-1">{safetyItems.map(renderNavButton)}</div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="px-3 mb-2 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              CCTV & AI Surveillance
            </div>
            <div className="space-y-1">{cctvItems.map(renderNavButton)}</div>
          </div>
        </nav>

        {/* Bottom Surveillance Utility Actions */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-2 shrink-0">
          <button
            id="btn-test-webcam"
            onClick={() => {
              onOpenWebcamTest();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>CCTV Lens Scan</span>
          </button>

          <button
            id="btn-trigger-simulation"
            onClick={() => {
              onSimulateIntrusion();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-slate-800 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-xs font-semibold transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Run Intrusion Drill</span>
          </button>
        </div>
      </aside>
    </>
  );
};
