import React from "react";
import {
  BarChart3,
  PieChart,
  AlertTriangle,
  MapPin,
  IdCard,
} from "lucide-react";
import { CampusIncident, SOSEmergency, AccessLogEntry } from "../types";
import { computeVerifiedAnalytics } from "../utils/securityCore";

interface AnalyticsDashboardProps {
  incidents: CampusIncident[];
  emergencies: SOSEmergency[];
  accessLogs?: AccessLogEntry[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  incidents,
  emergencies,
  accessLogs = [],
}) => {
  const analytics = computeVerifiedAnalytics(incidents, emergencies);
  const totalIncidents = analytics.totalIncidents;
  const resolvedCount = analytics.resolvedIncidents;
  const pendingCount = totalIncidents - resolvedCount;
  const resolutionPercentage = totalIncidents > 0 ? analytics.resolutionRatePercent : 100;

  const grantedLogsCount = accessLogs.filter((l) => l.outcome === "GRANTED").length;
  const deniedLogsCount = accessLogs.filter((l) => l.outcome === "DENIED").length;

  // Category counts
  const categoryCounts: Record<string, number> = {};
  incidents.forEach((i) => {
    categoryCounts[i.category] = (categoryCounts[i.category] || 0) + 1;
  });

  // Severity counts
  const severityCounts: Record<string, number> = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };
  incidents.forEach((i) => {
    severityCounts[i.severity] = (severityCounts[i.severity] || 0) + 1;
  });

  // Location counts
  const locationCounts: Record<string, number> = {};
  incidents.forEach((i) => {
    const locName = i.location.split("-")[0].trim();
    locationCounts[locName] = (locationCounts[locName] || 0) + 1;
  });

  const sortedLocations = Object.entries(locationCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>CAMPUS SAFETY ANALYTICS & VERIFIED METRICS</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-sans">
            Computed directly from live incident records, SOS events, and gate access verification logs.
          </p>
        </div>
        <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 rounded-xl font-bold">
          VERIFIED RECORD STREAM
        </span>
      </div>

      {/* Top Key Performance Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            TOTAL LOGGED INCIDENTS
          </span>
          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
            <span className="text-3xl font-bold font-mono text-slate-900 dark:text-white">
              {totalIncidents}
            </span>
            <span className="text-xs font-mono text-blue-600 dark:text-blue-400">cases</span>
          </div>
          <span className="text-[11px] text-slate-500 font-sans mt-1 block">
            Across campus sectors
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            RESOLUTION RATE
          </span>
          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
            <span className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {resolutionPercentage}%
            </span>
            <span className="text-xs font-mono text-emerald-700 dark:text-emerald-300">closed</span>
          </div>
          <span className="text-[11px] text-slate-500 font-sans mt-1 block tabular-nums">
            {resolvedCount} resolved / {pendingCount} open
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            AVG CASE RESOLUTION
          </span>
          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
            <span className="text-3xl font-bold font-mono text-blue-600 dark:text-blue-400">
              {analytics.avgResolutionMinutes !== null
                ? `${analytics.avgResolutionMinutes}m`
                : "N/A"}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-sans mt-1 block tabular-nums">
            {analytics.measuredResolutionSampleSize > 0
              ? `Measured across ${analytics.measuredResolutionSampleSize} closed case(s)`
              : "Insufficient resolved timestamps"}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            EMERGENCY SOS EVENTS
          </span>
          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
            <span className="text-3xl font-bold font-mono text-rose-600 dark:text-rose-400">
              {emergencies.length}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">total</span>
          </div>
          <span className="text-[11px] text-slate-500 font-sans mt-1 block tabular-nums">
            {analytics.interceptedSOSCount} intercepted or resolved
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm col-span-2 lg:col-span-1">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block uppercase flex items-center gap-1">
            <IdCard className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>ID CHECKPOINT LOGS</span>
          </span>
          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
            <span className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {accessLogs.length}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">scans</span>
          </div>
          <span className="text-[11px] text-slate-500 font-sans mt-1 block tabular-nums">
            {grantedLogsCount} granted • {deniedLogsCount} denied
          </span>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
              <PieChart className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>INCIDENTS BY CATEGORY</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              DISTRIBUTION
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              const pct = totalIncidents > 0 ? Math.round((count / totalIncidents) * 100) : 0;
              return (
                <div key={cat} className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>{cat}</span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>INCIDENTS BY SEVERITY</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              PRIORITY
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {[
              { level: "CRITICAL", color: "bg-rose-600", text: "text-rose-600 dark:text-rose-400" },
              { level: "HIGH", color: "bg-orange-500", text: "text-orange-600 dark:text-orange-400" },
              { level: "MEDIUM", color: "bg-blue-600", text: "text-blue-600 dark:text-blue-400" },
              { level: "LOW", color: "bg-emerald-600", text: "text-emerald-600 dark:text-emerald-400" },
            ].map(({ level, color, text }) => {
              const count = severityCounts[level] || 0;
              const pct = totalIncidents > 0 ? Math.round((count / totalIncidents) * 100) : 0;
              return (
                <div key={level} className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className={`font-bold ${text}`}>{level}</span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${color} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>CAMPUS LOCATION FREQUENCY & HOTSPOTS</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              GEO-CONCENTRATION
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
            {sortedLocations.map(([loc, count]) => (
              <div
                key={loc}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <div>
                  <span className="text-slate-900 dark:text-slate-200 font-bold block truncate max-w-[150px]">
                    {loc}
                  </span>
                  <span className="text-[10px] text-slate-500">Campus Sector</span>
                </div>
                <div className="text-right tabular-nums">
                  <span className="text-base font-bold text-blue-600 dark:text-blue-400">
                    {count}
                  </span>
                  <span className="text-[10px] text-slate-500 block">reports</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
