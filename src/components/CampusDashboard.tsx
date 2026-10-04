import React from "react";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Radio,
  MapPin,
  Flame,
  PhoneCall,
  Bell,
  Activity,
  ArrowRight,
  TrendingUp,
  User,
  Eye,
  Shield,
  Zap,
} from "lucide-react";
import {
  CampusIncident,
  SOSEmergency,
  SafetyAlert,
  SecurityStaff,
  UserProfile,
  UserRole,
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
  const pendingIncidents = incidents.filter(
    (i) => i.status !== "RESOLVED"
  );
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
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-full bg-gradient-to-l from-rose-500/10 via-indigo-500/5 to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                CAMPUS SHIELD v2.0 ACTIVE
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {currentUser.role} CONSOLE • {currentUser.name}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-['Chakra_Petch',sans-serif]">
              Campus Safety & Emergency Management Command
            </h2>
            <p className="text-sm text-slate-300 font-sans leading-relaxed">
              Real-time campus surveillance, 24/7 emergency SOS response network, incident reporting timeline, and AI-enabled perimeter CCTV intrusion mesh.
            </p>
          </div>

          {/* Quick SOS & Report Action Buttons */}
          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
            <button
              id="dashboard-btn-sos"
              onClick={onOpenSOSModal}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-mono font-bold text-sm shadow-lg shadow-rose-950/60 border border-rose-400/40 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
              </span>
              <span>EMERGENCY SOS</span>
            </button>

            <button
              id="dashboard-btn-report"
              onClick={() => onNavigateTab("report_incident")}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-mono font-semibold text-xs border border-slate-700 transition-all cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Report Incident</span>
            </button>
          </div>
        </div>
      </div>

      {/* Critical Active Alert Banner (if any) */}
      {activeAlerts.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-600/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-600/30 text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-amber-500 text-slate-950 uppercase">
                  {activeAlerts[0].severity} ALERT
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-white font-mono">
                  {activeAlerts[0].title}
                </h4>
              </div>
              <p className="text-xs text-amber-200/90 mt-0.5 line-clamp-1">
                {activeAlerts[0].message}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab("alerts")}
            className="text-xs font-mono font-bold text-amber-300 hover:text-white flex items-center gap-1 shrink-0 self-end sm:self-center"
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
          className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-rose-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Active SOS</span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 group-hover:bg-rose-500/20">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">
              {activeEmergencies.length}
            </span>
            {activeEmergencies.length > 0 && (
              <span className="text-[10px] font-mono text-rose-400 animate-pulse font-bold">
                ● LIVE
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1 font-sans">
            Immediate response
          </span>
        </div>

        {/* 2. Reported Incidents */}
        <div
          onClick={() => onNavigateTab("incidents")}
          className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Total Reports</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">
              {incidents.length}
            </span>
            <span className="text-[10px] font-mono text-indigo-400">Total</span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1 font-sans">
            Logged this term
          </span>
        </div>

        {/* 3. Pending Cases */}
        <div
          onClick={() => onNavigateTab("incidents")}
          className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Pending Action</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 group-hover:bg-amber-500/20">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-amber-400">
              {pendingIncidents.length}
            </span>
            <span className="text-[10px] font-mono text-slate-400">Cases</span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1 font-sans">
            Under investigation
          </span>
        </div>

        {/* 4. Resolved Cases */}
        <div
          onClick={() => onNavigateTab("incidents")}
          className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Resolved</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {resolvedIncidents.length}
            </span>
            <span className="text-[10px] font-mono text-emerald-300">
              {resolutionRate}%
            </span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1 font-sans">
            Cases closed safely
          </span>
        </div>

        {/* 5. Active Safety Alerts */}
        <div
          onClick={() => onNavigateTab("alerts")}
          className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Safety Alerts</span>
            <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 group-hover:bg-sky-500/20">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">
              {activeAlerts.length}
            </span>
            <span className="text-[10px] font-mono text-sky-400">Active</span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1 font-sans">
            Campus bulletins
          </span>
        </div>

        {/* 6. Guards on Patrol */}
        <div
          onClick={() => onNavigateTab("dispatch")}
          className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider">Patrol Units</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {onDutyGuards.length}
            </span>
            <span className="text-[10px] font-mono text-slate-400">/ {securityStaff.length}</span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1 font-sans">
            Guards deployed
          </span>
        </div>
      </div>

      {/* Main Grid: Left (Active Incidents & Response Activity) + Right (Campus Quick Help & Map Preview) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Incidents & Priority Stream (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-400" />
                  <span>Recent Incident Cases & Reports</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Track ongoing investigations and security assignments in real-time
                </p>
              </div>
              <button
                onClick={() => onNavigateTab("incidents")}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
              >
                <span>View All ({incidents.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Incident items */}
            <div className="divide-y divide-slate-800/80 mt-2">
              {incidents.slice(0, 4).map((inc) => (
                <div
                  key={inc.id}
                  onClick={() => {
                    onSelectIncident(inc);
                    onNavigateTab("incidents");
                  }}
                  className="py-3.5 flex items-start justify-between gap-3 hover:bg-slate-800/40 rounded-xl px-2 transition-all cursor-pointer group"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-300 group-hover:text-indigo-300">
                        #{inc.id}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                          inc.severity === "CRITICAL"
                            ? "bg-rose-950 text-rose-300 border border-rose-800"
                            : inc.severity === "HIGH"
                            ? "bg-orange-950 text-orange-300 border border-orange-800"
                            : inc.severity === "MEDIUM"
                            ? "bg-amber-950 text-amber-300 border border-amber-800"
                            : "bg-slate-800 text-slate-300 border border-slate-700"
                        }`}
                      >
                        {inc.severity}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-800/50">
                        {inc.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {inc.timestamp}
                      </span>
                    </div>

                    <h4 className="text-xs sm:text-sm font-semibold text-white group-hover:text-indigo-200">
                      {inc.title}
                    </h4>

                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1 font-mono text-[11px]">
                        <MapPin className="w-3 h-3 text-cyan-400" />
                        <span>{inc.location}</span>
                      </span>
                      {inc.assignedOfficer && (
                        <span className="text-[11px] text-slate-300 hidden sm:inline">
                          Assigned: <strong className="text-slate-200">{inc.assignedOfficer}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg ${
                        inc.status === "RESOLVED"
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          : inc.status === "INVESTIGATING"
                          ? "bg-indigo-950 text-indigo-300 border border-indigo-800"
                          : inc.status === "ACTION_TAKEN"
                          ? "bg-sky-950 text-sky-300 border border-sky-800"
                          : "bg-amber-950 text-amber-300 border border-amber-800"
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

        {/* Right: Quick Emergency Contacts & Map Launcher (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Quick Campus Map Widget */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                <span>Interactive Campus Safety Map</span>
              </h3>
              <button
                onClick={() => onNavigateTab("map")}
                className="text-xs font-mono text-cyan-400 hover:text-cyan-300 font-semibold"
              >
                Expand Map
              </button>
            </div>

            <div
              onClick={() => onNavigateTab("map")}
              className="relative h-44 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden cursor-pointer group flex items-center justify-center"
            >
              {/* Stylized blueprint grid background */}
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-70" />
              
              {/* Radar scanner sweep effect */}
              <div className="absolute w-48 h-48 rounded-full border border-cyan-500/20 animate-ping opacity-30 pointer-events-none" />

              {/* Sample map nodes */}
              <div className="absolute top-1/4 left-1/4 flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"></div>
                <span className="text-[9px] font-mono text-slate-300 bg-slate-900/90 px-1 rounded mt-1">CAM-01 Gate</span>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="w-3.5 h-3.5 rounded-full bg-rose-500 animate-pulse shadow-[0_0_12px_#f43f5e]"></div>
                <span className="text-[9px] font-mono text-rose-300 bg-rose-950/90 px-1 rounded mt-1 font-bold">SOS #9041</span>
              </div>
              <div className="absolute bottom-1/4 right-1/4 flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                <span className="text-[9px] font-mono text-slate-300 bg-slate-900/90 px-1 rounded mt-1">Medical HQ</span>
              </div>

              <div className="absolute bottom-2 inset-x-2 text-center bg-slate-950/90 border border-slate-800/80 rounded-lg py-1.5 text-[11px] font-mono text-cyan-300 group-hover:text-white transition-all">
                Click to Open Full Interactive Campus Safety Map →
              </div>
            </div>
          </div>

          {/* Direct Emergency Contact Cards */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-rose-500" />
              <span>Campus Emergency Helplines</span>
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">SECURITY DESK</span>
                  <span className="text-slate-100 font-bold">Ext. 4400</span>
                </div>
                <span className="text-[10px] text-emerald-400 mt-1">24/7 Dispatch</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">CAMPUS AMBULANCE</span>
                  <span className="text-slate-100 font-bold">Ext. 1108</span>
                </div>
                <span className="text-[10px] text-rose-400 mt-1">Medical Care</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">WOMEN HELPLINE</span>
                  <span className="text-slate-100 font-bold">1800-SAFE-WALK</span>
                </div>
                <span className="text-[10px] text-indigo-400 mt-1">Night Escort</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">FIRE & HAZARD</span>
                  <span className="text-slate-100 font-bold">Direct 101</span>
                </div>
                <span className="text-[10px] text-amber-400 mt-1">Hydrant Unit</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
