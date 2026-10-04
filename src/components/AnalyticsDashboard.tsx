import React from "react";
import {
  TrendingUp,
  BarChart3,
  PieChart,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Shield,
  Activity,
  MapPin,
  Calendar,
} from "lucide-react";
import { CampusIncident, SOSEmergency } from "../types";

interface AnalyticsDashboardProps {
  incidents: CampusIncident[];
  emergencies: SOSEmergency[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  incidents,
  emergencies,
}) => {
  const totalIncidents = incidents.length;
  const resolvedCount = incidents.filter((i) => i.status === "RESOLVED").length;
  const pendingCount = totalIncidents - resolvedCount;
  const resolutionPercentage =
    totalIncidents > 0 ? Math.round((resolvedCount / totalIncidents) * 100) : 100;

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
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <span>CAMPUS SAFETY ANALYTICS & PERFORMANCE METRICS</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 font-sans">
            Real-time investigative statistics, resolution efficiency rates, and incident hotspot breakdown.
          </p>
        </div>
        <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-3 py-1 rounded-xl font-bold">
          LIVE DATA STREAM
        </span>
      </div>

      {/* Top 4 Key Performance Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md">
          <span className="text-[11px] font-mono text-slate-400 block uppercase">
            TOTAL LOGGED INCIDENTS
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold font-mono text-white">
              {totalIncidents}
            </span>
            <span className="text-xs font-mono text-indigo-400">cases</span>
          </div>
          <span className="text-[11px] text-slate-500 font-sans mt-1 block">
            Across 5 campus sectors
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md">
          <span className="text-[11px] font-mono text-slate-400 block uppercase">
            RESOLUTION RATE
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold font-mono text-emerald-400">
              {resolutionPercentage}%
            </span>
            <span className="text-xs font-mono text-emerald-300">closed</span>
          </div>
          <span className="text-[11px] text-slate-500 font-sans mt-1 block">
            {resolvedCount} resolved / {pendingCount} in-flight
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md">
          <span className="text-[11px] font-mono text-slate-400 block uppercase">
            AVG GUARD RESPONSE TIME
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold font-mono text-cyan-400">
              3.2
            </span>
            <span className="text-xs font-mono text-slate-400">minutes</span>
          </div>
          <span className="text-[11px] text-slate-500 font-sans mt-1 block">
            From SOS trigger to intercept
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md">
          <span className="text-[11px] font-mono text-slate-400 block uppercase">
            EMERGENCY SOS FREQUENCY
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold font-mono text-rose-400">
              {emergencies.length}
            </span>
            <span className="text-xs font-mono text-slate-400">events</span>
          </div>
          <span className="text-[11px] text-slate-500 font-sans mt-1 block">
            100% security intercepted
          </span>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Category Breakdown Bars (6 cols) */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <PieChart className="w-4 h-4 text-indigo-400" />
              <span>INCIDENTS BY CATEGORY</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">DISTRIBUTION</span>
          </div>

          <div className="space-y-3 pt-1">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              const pct = Math.round((count / totalIncidents) * 100);
              return (
                <div key={cat} className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-slate-300">
                    <span>{cat}</span>
                    <span className="text-slate-400">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Severity Distribution (6 cols) */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>INCIDENTS BY SEVERITY</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">PRIORITY</span>
          </div>

          <div className="space-y-3 pt-1">
            {[
              { level: "CRITICAL", color: "bg-rose-500", text: "text-rose-400" },
              { level: "HIGH", color: "bg-orange-500", text: "text-orange-400" },
              { level: "MEDIUM", color: "bg-amber-500", text: "text-amber-400" },
              { level: "LOW", color: "bg-slate-500", text: "text-slate-400" },
            ].map(({ level, color, text }) => {
              const count = severityCounts[level] || 0;
              const pct = totalIncidents > 0 ? Math.round((count / totalIncidents) * 100) : 0;
              return (
                <div key={level} className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className={`font-bold ${text}`}>{level}</span>
                    <span className="text-slate-400">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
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

        {/* Bottom Row: Location Hotspots (12 cols) */}
        <div className="lg:col-span-12 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>CAMPUS LOCATION FREQUENCY & HOTSPOTS</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">GEO-CONCENTRATION</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
            {sortedLocations.map(([loc, count]) => (
              <div
                key={loc}
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
              >
                <div>
                  <span className="text-slate-300 font-bold block truncate max-w-[150px]">
                    {loc}
                  </span>
                  <span className="text-[10px] text-slate-500">Campus Sector</span>
                </div>
                <div className="text-right">
                  <span className="text-base font-bold text-cyan-400">{count}</span>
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
