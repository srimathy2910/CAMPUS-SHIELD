import React from "react";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  PhoneCall,
  Bell,
  Activity,
  ArrowRight,
  Shield,
  ScanFace,
} from "lucide-react";
import {
  CampusIncident,
  SOSEmergency,
  SafetyAlert,
  SecurityStaff,
  UserProfile,
} from "../types";

interface CampusDashboardProps {
  incidents: CampusIncident[];
  emergencies: SOSEmergency[];
  alerts: SafetyAlert[];
  securityStaff: SecurityStaff[];
  currentUser: UserProfile;
  onNavigateTab: (tab: string) => void;
  onOpenSOSModal: () => void;
  onSelectIncident: (incident: CampusIncident) => void;
}

export const CampusDashboard: React.FC<CampusDashboardProps> = ({
  incidents,
  emergencies,
  alerts,
  securityStaff,
  currentUser,
  onNavigateTab,
  onOpenSOSModal,
  onSelectIncident,
}) => {
  const activeEmergencies = emergencies.filter((e) => e.status !== "RESOLVED");
  const activeAlerts = alerts.filter((a) => a.isActive);
  const pendingIncidents = incidents.filter((i) => i.status !== "RESOLVED");
  const resolvedIncidents = incidents.filter((i) => i.status === "RESOLVED");
  const resolutionRate =
    incidents.length > 0
      ? Math.round((resolvedIncidents.length / incidents.length) * 100)
      : 100;

  const onDutyGuards = securityStaff.filter(
    (s) => s.status === "ON_PATROL" || s.status === "INTERCEPTING"
  );

  return (
    <div className="space-y-6">
      {/* Top Welcome & Quick SOS Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-800 to-emerald-800 dark:from-slate-900 dark:via-blue-950 dark:to-emerald-950 border border-blue-600/40 dark:border-slate-800 p-6 shadow-lg text-white">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                CAMPUS SHIELD PHASE 3 ACTIVE
              </span>
              <span className="text-xs text-blue-100/90 font-mono">
                {currentUser.role} CONSOLE • {currentUser.name}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display">
              Campus Safety & Emergency Management Command
            </h2>
            <p className="text-sm text-blue-100/90 font-sans leading-relaxed">
              Real-time campus surveillance, 24/7 emergency SOS response network, incident timeline tracking, and AI-enabled perimeter verification.
            </p>
          </div>

          {/* Quick SOS, ID Verification & Report Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto">
            <button
              id="dashboard-btn-sos"
              onClick={onOpenSOSModal}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono font-bold text-xs shadow-md border border-rose-400/40 transition-colors cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>EMERGENCY SOS</span>
            </button>

            <button
              id="dashboard-btn-id-verify"
              onClick={() => onNavigateTab("face_recognition")}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-semibold text-xs border border-emerald-400/40 transition-colors cursor-pointer"
            >
              <ScanFace className="w-4 h-4" />
              <span>Verify ID & AI</span>
            </button>

            <button
              id="dashboard-btn-report"
              onClick={() => onNavigateTab("report_incident")}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-mono font-semibold text-xs border border-white/25 transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 text-amber-300" />
              <span>Report Incident</span>
            </button>
          </div>
        </div>
      </div>

      {/* Critical Active Alert Banner (if any) */}
      {activeAlerts.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-amber-600 text-white uppercase">
                  {activeAlerts[0].severity} ALERT
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono">
                  {activeAlerts[0].title}
                </h4>
              </div>
              <p className="text-xs text-slate-700 dark:text-amber-200/90 mt-0.5 line-clamp-1">
                {activeAlerts[0].message}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab("alerts")}
            className="text-xs font-mono font-bold text-blue-700 dark:text-amber-300 hover:underline flex items-center gap-1 shrink-0 self-end sm:self-center cursor-pointer"
          >
            <span>View All Alerts ({activeAlerts.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 6 Key Overview Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* 1. Active Emergencies */}
        <div
          onClick={() => onNavigateTab("sos")}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-rose-400 dark:hover:border-rose-500/60 transition-colors cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Active SOS</span>
            <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {activeEmergencies.length}
            </span>
            {activeEmergencies.length > 0 && (
              <span className="text-[10px] font-mono text-rose-600 dark:text-rose-400 font-bold">
                LIVE
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 font-sans">
            Immediate response
          </span>
        </div>

        {/* 2. Reported Incidents */}
        <div
          onClick={() => onNavigateTab("incident_manager")}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500/60 transition-colors cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Total Reports</span>
            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {incidents.length}
            </span>
            <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 font-semibold">
              Total
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 font-sans">
            Logged this term
          </span>
        </div>

        {/* 3. Pending Cases */}
        <div
          onClick={() => onNavigateTab("incident_manager")}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-amber-500/60 transition-colors cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Pending</span>
            <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
              {pendingIncidents.length}
            </span>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Cases</span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 font-sans">
            Under investigation
          </span>
        </div>

        {/* 4. Resolved Cases */}
        <div
          onClick={() => onNavigateTab("incident_manager")}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/60 transition-colors cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Resolved</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {resolvedIncidents.length}
            </span>
            <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 font-semibold">
              {resolutionRate}%
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 font-sans">
            Cases closed safely
          </span>
        </div>

        {/* 5. Active Safety Alerts */}
        <div
          onClick={() => onNavigateTab("alerts")}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500/60 transition-colors cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Safety Alerts</span>
            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {activeAlerts.length}
            </span>
            <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 font-semibold">
              Active
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 font-sans">
            Campus bulletins
          </span>
        </div>

        {/* 6. Guards on Patrol */}
        <div
          onClick={() => onNavigateTab("dispatch")}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/60 transition-colors cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Patrol Units</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {onDutyGuards.length}
            </span>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              / {securityStaff.length}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 font-sans">
            Guards deployed
          </span>
        </div>
      </div>

      {/* Main Grid: Active Incidents (Left 7 Cols) + Map Preview & Helplines (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Recent Incident Cases & Reports</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Track ongoing investigations and security assignments in real-time
                </p>
              </div>
              <button
                onClick={() => onNavigateTab("incident_manager")}
                className="text-xs font-mono text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>View All ({incidents.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800/80 mt-2">
              {incidents.slice(0, 4).map((inc) => (
                <div
                  key={inc.id}
                  onClick={() => {
                    onSelectIncident(inc);
                    onNavigateTab("incident_manager");
                  }}
                  className="py-3.5 flex items-start justify-between gap-3 hover:bg-blue-50/50 dark:hover:bg-slate-800/40 rounded-xl px-2 transition-colors cursor-pointer group"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        #{inc.id}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                          inc.severity === "CRITICAL"
                            ? "bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                            : inc.severity === "HIGH"
                            ? "bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800"
                            : inc.severity === "MEDIUM"
                            ? "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {inc.severity}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
                        {inc.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {inc.timestamp}
                      </span>
                    </div>

                    <h4 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-300">
                      {inc.title}
                    </h4>

                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1 font-mono text-[11px]">
                        <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>{inc.location}</span>
                      </span>
                      {inc.assignedOfficer && (
                        <span className="text-[11px] text-slate-600 dark:text-slate-300 hidden sm:inline">
                          Assigned:{" "}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {inc.assignedOfficer}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg ${
                        inc.status === "RESOLVED"
                          ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                          : inc.status === "INVESTIGATING"
                          ? "bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                          : inc.status === "ACTION_TAKEN"
                          ? "bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800"
                          : "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                      }`}
                    >
                      {inc.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Map Preview & Campus Helplines */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Interactive Campus Safety Map</span>
              </h3>
              <button
                onClick={() => onNavigateTab("map")}
                className="text-xs font-mono text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
              >
                Expand Map
              </button>
            </div>

            <div
              onClick={() => onNavigateTab("map")}
              className="relative h-44 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden cursor-pointer group flex items-center justify-center"
            >
              <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-80" />

              <div className="absolute top-1/4 left-1/4 flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-blue-600 dark:bg-blue-400 shadow"></div>
                <span className="text-[9px] font-mono text-slate-700 dark:text-slate-300 bg-white/95 dark:bg-slate-900/90 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 mt-1">
                  CAM-01 Gate
                </span>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="w-3.5 h-3.5 rounded-full bg-rose-600 shadow"></div>
                <span className="text-[9px] font-mono text-rose-700 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/90 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-700 mt-1 font-bold">
                  SOS #9041
                </span>
              </div>
              <div className="absolute bottom-1/4 right-1/4 flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-emerald-600 dark:bg-emerald-400"></div>
                <span className="text-[9px] font-mono text-slate-700 dark:text-slate-300 bg-white/95 dark:bg-slate-900/90 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 mt-1">
                  Medical HQ
                </span>
              </div>

              <div className="absolute bottom-2 inset-x-2 text-center bg-white/95 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 rounded-lg py-1.5 text-[11px] font-mono text-blue-700 dark:text-blue-300 font-semibold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                Open Full Interactive Campus Safety Map →
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Campus Emergency Helplines</span>
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">SECURITY DESK</span>
                  <span className="text-slate-900 dark:text-slate-100 font-bold">Ext. 4400</span>
                </div>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 font-semibold">
                  24/7 Dispatch
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">CAMPUS AMBULANCE</span>
                  <span className="text-slate-900 dark:text-slate-100 font-bold">Ext. 1108</span>
                </div>
                <span className="text-[10px] text-rose-600 dark:text-rose-400 mt-1 font-semibold">
                  Medical Care
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">WOMEN HELPLINE</span>
                  <span className="text-slate-900 dark:text-slate-100 font-bold">1800-SAFE-WALK</span>
                </div>
                <span className="text-[10px] text-blue-600 dark:text-blue-400 mt-1 font-semibold">
                  Night Escort
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">FIRE & HAZARD</span>
                  <span className="text-slate-900 dark:text-slate-100 font-bold">Direct 101</span>
                </div>
                <span className="text-[10px] text-amber-600 dark:text-amber-400 mt-1 font-semibold">
                  Hydrant Unit
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
