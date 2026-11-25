import React, { useState } from "react";
import {
  Bell,
  AlertTriangle,
  Send,
  CloudLightning,
  Wrench,
  ShieldAlert,
  Megaphone,
  CheckCircle2,
  XCircle,
  Radio,
} from "lucide-react";
import { SafetyAlert, SafetyAlertType, UserProfile } from "../types";
import { soundService } from "../services/audioAlarm";

interface SafetyAlertSystemProps {
  alerts: SafetyAlert[];
  currentUser: UserProfile;
  onCreateAlert: (data: {
    title: string;
    message: string;
    type: SafetyAlertType;
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    scope: string;
    actionRequired?: string;
  }) => void;
}

export const SafetyAlertSystem: React.FC<SafetyAlertSystemProps> = ({
  alerts,
  currentUser,
  onCreateAlert,
}) => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<SafetyAlertType>("EMERGENCY");
  const [severity, setSeverity] = useState<"LOW" | "MEDIUM" | "HIGH" | "CRITICAL">("HIGH");
  const [scope] = useState("ALL_CAMPUS");
  const [actionRequired, setActionRequired] = useState("");
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [filterType, setFilterType] = useState<string>("ALL");

  const isAdminOrSecurity = currentUser.role === "ADMIN" || currentUser.role === "SECURITY";

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    onCreateAlert({
      title: title.trim(),
      message: message.trim(),
      type,
      severity,
      scope,
      actionRequired: actionRequired.trim() || undefined,
    });

    soundService.playRadioChirp();
    setTitle("");
    setMessage("");
    setActionRequired("");
    setIsBroadcasting(false);
  };

  const filteredAlerts = alerts.filter(
    (a) => filterType === "ALL" || a.type === filterType
  );

  const getTypeIcon = (t: SafetyAlertType) => {
    switch (t) {
      case "WEATHER":
        return <CloudLightning className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case "MAINTENANCE":
        return <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case "EMERGENCY":
        return <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-500" />;
      case "CAMPUS_CLOSURE":
        return <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      default:
        return <Megaphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>CAMPUS-WIDE SAFETY ALERT BROADCAST SYSTEM</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-sans">
            Official emergency bulletins, weather precautions, scheduled safety drills, and maintenance advisories.
          </p>
        </div>

        {isAdminOrSecurity && (
          <button
            onClick={() => setIsBroadcasting(!isBroadcasting)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white font-mono font-bold text-xs shadow-sm flex items-center gap-2 cursor-pointer transition-all"
          >
            <Radio className="w-4 h-4" />
            <span>{isBroadcasting ? "Close Broadcast Tool" : "Broadcast New Alert"}</span>
          </button>
        )}
      </div>

      {/* Admin Broadcast Tool Form */}
      {isBroadcasting && isAdminOrSecurity && (
        <form
          onSubmit={handleBroadcast}
          className="bg-white dark:bg-slate-900 border-2 border-blue-500 rounded-2xl p-6 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
              <Megaphone className="w-4 h-4" />
              <span>ADMINISTRATOR EMERGENCY BROADCAST CONSOLE</span>
            </span>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              Broadcaster: {currentUser.name} ({currentUser.role})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <label className="text-[11px] text-slate-700 dark:text-slate-300 font-bold block mb-1">
                ALERT CATEGORY:
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as SafetyAlertType)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="EMERGENCY">Emergency Alert</option>
                <option value="SAFETY_ANNOUNCEMENT">Safety Announcement</option>
                <option value="WEATHER">Weather Warning</option>
                <option value="MAINTENANCE">Maintenance Advisory</option>
                <option value="CAMPUS_CLOSURE">Campus Closure Notice</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] text-slate-700 dark:text-slate-300 font-bold block mb-1">
                SEVERITY LEVEL:
              </label>
              <select
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL")
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              >
                <option value="CRITICAL">CRITICAL (Urgent Banner)</option>
                <option value="HIGH">HIGH (Urgent Advisory)</option>
                <option value="MEDIUM">MEDIUM (Standard Notice)</option>
                <option value="LOW">LOW (Informational)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-700 dark:text-slate-300 font-bold block mb-1">
              ALERT HEADLINE / TITLE:
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. WEATHER ADVISORY - USE COVERED SKYWALKS"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-700 dark:text-slate-300 font-bold block mb-1">
              DETAILED ADVISORY MESSAGE:
            </label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Provide clear precautions, safety corridors, and instructions..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-sans"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-slate-700 dark:text-slate-300 font-bold block mb-1">
              ACTION REQUIRED (OPTIONAL):
            </label>
            <input
              type="text"
              value={actionRequired}
              onChange={(e) => setActionRequired(e.target.value)}
              placeholder="e.g. Proceed to Assembly Point 2; avoid outdoor courts."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-sans"
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setIsBroadcasting(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>TRANSMIT CAMPUS-WIDE ALERT</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-mono">
        {["ALL", "EMERGENCY", "WEATHER", "SAFETY_ANNOUNCEMENT", "MAINTENANCE"].map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors cursor-pointer ${
              filterType === t
                ? "bg-blue-600 text-white font-bold"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-blue-400"
            }`}
          >
            {t.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {/* Alert Feed Stream */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`p-5 rounded-2xl border transition-colors shadow-sm space-y-3 ${
              alert.severity === "CRITICAL"
                ? "bg-rose-50 dark:bg-rose-950/35 border-rose-300 dark:border-rose-700"
                : alert.severity === "HIGH"
                ? "bg-amber-50 dark:bg-amber-950/25 border-amber-300 dark:border-amber-700"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl border bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800">
                  {getTypeIcon(alert.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        alert.severity === "CRITICAL"
                          ? "bg-rose-600 text-white"
                          : alert.severity === "HIGH"
                          ? "bg-amber-600 text-white"
                          : "bg-blue-600 text-white"
                      }`}
                    >
                      {alert.severity}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      Scope: {alert.scope}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                    {alert.title}
                  </h3>
                </div>
              </div>

              <div className="text-right text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 self-end sm:self-center tabular-nums">
                <span>{alert.timestamp}</span>
              </div>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 font-sans leading-relaxed">
              {alert.message}
            </p>

            {alert.actionRequired && (
              <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-amber-200 font-sans flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>ACTION MANDATE:</strong> {alert.actionRequired}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800/60">
              <span>ISSUED BY: {alert.issuedBy}</span>
              <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-3 h-3" />
                <span>OFFICIALLY VERIFIED</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
