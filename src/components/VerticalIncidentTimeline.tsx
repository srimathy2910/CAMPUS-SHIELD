import React from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Search,
  Shield,
  ShieldAlert,
  ArrowRight,
  User,
  Sparkles,
  Calendar,
  AlertTriangle,
  BadgeCheck,
  Check,
  ChevronRight,
  Timer,
} from "lucide-react";
import { CampusIncident, IncidentStatus, IncidentTimelineStep } from "../types";

export interface VerticalIncidentTimelineProps {
  incident: CampusIncident;
  onTransitionStatus?: (newStatus: IncidentStatus, reason?: string) => void;
  allowAdminActions?: boolean;
  compact?: boolean;
}

interface StepDefinition {
  status: IncidentStatus;
  key: "REPORTED" | "ACKNOWLEDGED" | "INVESTIGATING" | "RESOLVED";
  label: string;
  stageNumber: number;
  stageName: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultActor: string;
  icon: React.ElementType;
}

const STAGES: StepDefinition[] = [
  {
    status: "REPORTED",
    key: "REPORTED",
    label: "Reported",
    stageNumber: 1,
    stageName: "Reported",
    defaultTitle: "Incident Registered & Geotagged",
    defaultDescription: "Distress signal logged with campus coordinates, category classification, and severity appraisal.",
    defaultActor: "Reporter / Incident Entry Point",
    icon: FileText,
  },
  {
    status: "ACKNOWLEDGED",
    key: "ACKNOWLEDGED",
    label: "Acknowledged",
    stageNumber: 2,
    stageName: "Acknowledged",
    defaultTitle: "Security Command Verified & Queued",
    defaultDescription: "Control room verified distress alert against CCTV perimeter sensors and assigned response queue.",
    defaultActor: "Security Desk Sergeant",
    icon: Eye,
  },
  {
    status: "INVESTIGATING",
    key: "INVESTIGATING",
    label: "Investigating",
    stageNumber: 3,
    stageName: "Investigating",
    defaultTitle: "Tactical Response Patrol On-Scene",
    defaultDescription: "Patrol officer deployed to verified coordinates; live CCTV tracking & field inspection underway.",
    defaultActor: "Dispatched Sector Patrol Officer",
    icon: Search,
  },
  {
    status: "RESOLVED",
    key: "RESOLVED",
    label: "Resolved",
    stageNumber: 4,
    stageName: "Resolved",
    defaultTitle: "Incident Neutralized & Formal Resolution Archived",
    defaultDescription: "Threat neutralized, safety verified, and official resolution log filed into campus security database.",
    defaultActor: "Campus Safety Administrator",
    icon: CheckCircle2,
  },
];

export const VerticalIncidentTimeline: React.FC<VerticalIncidentTimelineProps> = ({
  incident,
  onTransitionStatus,
  allowAdminActions = false,
  compact = false,
}) => {
  // Map incident status to stage index (0 to 3)
  const getStageIndex = (status: IncidentStatus): number => {
    switch (status) {
      case "REPORTED":
        return 0;
      case "ACKNOWLEDGED":
        return 1;
      case "INVESTIGATING":
      case "ACTION_TAKEN":
        return 2;
      case "RESOLVED":
        return 3;
      default:
        return 0;
    }
  };

  const currentStageIndex = getStageIndex(incident.status);

  // Helper to extract timestamp and details for each canonical stage
  const getStageDetails = (stage: StepDefinition, index: number) => {
    let match: IncidentTimelineStep | undefined;

    if (stage.key === "INVESTIGATING") {
      match = incident.timeline.find(
        (t) => t.status === "INVESTIGATING" || t.status === "ACTION_TAKEN"
      );
    } else {
      match = incident.timeline.find((t) => t.status === stage.status);
    }

    const isCompleted = index < currentStageIndex;
    const isCurrent = index === currentStageIndex;
    const isPending = index > currentStageIndex;

    let timestamp = match?.timestamp;
    let title = match?.title || stage.defaultTitle;
    let description = match?.description || stage.defaultDescription;
    let updatedBy = match?.updatedBy || stage.defaultActor;

    // Format or fallback timestamp
    if (!timestamp) {
      if (stage.key === "REPORTED") {
        timestamp = incident.timestamp.replace(/^\d{4}-\d{2}-\d{2}\s*/, "").replace(/^Today,\s*/, "") || "09:00 AM";
      } else if (stage.key === "RESOLVED" && incident.resolvedAt) {
        timestamp = incident.resolvedAt.replace(/^\d{4}-\d{2}-\d{2}\s*/, "").replace(/^Today,\s*/, "");
      } else if (isCompleted || isCurrent) {
        timestamp = "Recorded";
      } else {
        timestamp = "Pending Progression";
      }
    }

    if (stage.key === "RESOLVED" && incident.resolutionSummary) {
      description = incident.resolutionSummary;
    }

    return {
      match,
      isCompleted,
      isCurrent,
      isPending,
      timestamp,
      title,
      description,
      updatedBy,
    };
  };

  const calculateProgressPercent = () => {
    if (incident.status === "RESOLVED") return 100;
    if (incident.status === "INVESTIGATING" || incident.status === "ACTION_TAKEN") return 75;
    if (incident.status === "ACKNOWLEDGED") return 50;
    return 25;
  };

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-inner space-y-5">
      {/* Top Header & Horizontal Quick-Stepper */}
      <div className="space-y-3 pb-3 border-b border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-indigo-950 text-indigo-400 border border-indigo-800">
                <Clock className="w-4 h-4" />
              </span>
              <h4 className="text-xs sm:text-sm font-bold font-mono text-white tracking-wide">
                VERTICAL INCIDENT STATUS TRANSITION TIMELINE
              </h4>
            </div>
            <p className="text-[11px] text-slate-400 font-sans mt-1">
              End-to-end transparent audit of status transitions with exact timestamp logs for case <strong className="text-slate-200 font-mono">#{incident.id}</strong>.
            </p>
          </div>

          {/* Progress pill */}
          <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="text-[11px] font-mono font-bold text-indigo-300">
              {calculateProgressPercent()}% Completed
            </span>
            <div className="w-20 sm:w-24 h-2 rounded-full bg-slate-800 overflow-hidden border border-slate-700/60">
              <div
                className={`h-full transition-all duration-500 ${
                  incident.status === "RESOLVED"
                    ? "bg-emerald-500 shadow-sm shadow-emerald-500"
                    : "bg-indigo-500"
                }`}
                style={{ width: `${calculateProgressPercent()}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stepper Summary Bar */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-900/90 rounded-xl border border-slate-800/80 text-[10px] font-mono">
          {STAGES.map((st, i) => {
            const isPast = i < currentStageIndex;
            const isNow = i === currentStageIndex;
            return (
              <div
                key={st.key}
                className={`py-1.5 px-2 rounded-lg text-center flex items-center justify-center gap-1 transition-all ${
                  isPast
                    ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 font-bold"
                    : isNow
                    ? "bg-indigo-600 text-white font-bold shadow-sm shadow-indigo-950 animate-pulse"
                    : "text-slate-500 bg-slate-950/40"
                }`}
              >
                {isPast ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <span>{st.stageNumber}.</span>
                )}
                <span className="truncate">{st.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* The Vertical Timeline Track */}
      <div className="relative pl-7 sm:pl-9 space-y-6 pt-1">
        {/* Continuous vertical rail line */}
        <div className="absolute left-[15px] sm:left-[19px] top-4 bottom-5 w-0.5 bg-slate-800" />

        {STAGES.map((stage, idx) => {
          const details = getStageDetails(stage, idx);
          const IconComponent = stage.icon;
          const isNextStage = idx === currentStageIndex + 1;

          return (
            <div key={stage.key} className="relative group">
              {/* Completed vertical highlight segment */}
              {idx < currentStageIndex && (
                <div
                  className="absolute left-[-13px] sm:left-[-17px] top-6 w-0.5 bg-emerald-500/90 z-0"
                  style={{ height: "calc(100% + 24px)" }}
                />
              )}

              {/* Node Icon on the Rail */}
              <div
                className={`absolute -left-7 sm:-left-9 top-0 w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center border-2 transition-all z-10 ${
                  details.isCompleted
                    ? "bg-emerald-950 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-950/80"
                    : details.isCurrent
                    ? "bg-indigo-900 border-indigo-400 text-white shadow-xl shadow-indigo-950 ring-4 ring-indigo-500/20 animate-pulse"
                    : "bg-slate-900 border-slate-700/80 text-slate-500"
                }`}
                title={`Stage ${stage.stageNumber}: ${stage.label}`}
              >
                {details.isCompleted ? (
                  <CheckCircle2 className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-emerald-400" />
                ) : details.isCurrent ? (
                  <IconComponent className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-indigo-200" />
                ) : (
                  <span className="text-xs font-mono font-bold text-slate-500">{stage.stageNumber}</span>
                )}
              </div>

              {/* Stage Card */}
              <div
                className={`rounded-2xl border p-4 transition-all ${
                  details.isCurrent
                    ? "bg-slate-900/95 border-indigo-500/90 shadow-xl shadow-indigo-950/50 ring-1 ring-indigo-500/40"
                    : details.isCompleted
                    ? "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                    : "bg-slate-950/40 border-slate-800/40 opacity-70"
                }`}
              >
                {/* Header Row: Stage Name, State Pill, and Big Timestamp Chip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-800/50">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-mono font-bold text-white flex items-center gap-1.5">
                      <span className="text-slate-500 font-normal">STAGE {stage.stageNumber}:</span>
                      <span
                        className={
                          details.isCurrent
                            ? "text-indigo-300 underline decoration-indigo-400 decoration-2 underline-offset-4"
                            : details.isCompleted
                            ? "text-emerald-400"
                            : "text-slate-400"
                        }
                      >
                        {stage.label.toUpperCase()}
                      </span>
                    </span>

                    {/* Stage status indicator badge */}
                    <span
                      className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        details.isCompleted
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          : details.isCurrent
                          ? "bg-indigo-950 text-indigo-300 border border-indigo-700 animate-pulse"
                          : "bg-slate-800 text-slate-500"
                      }`}
                    >
                      {details.isCompleted
                        ? "COMPLETED ✓"
                        : details.isCurrent
                        ? "CURRENT STAGE"
                        : "UPCOMING"}
                    </span>
                  </div>

                  {/* PROMINENT TIMESTAMP CHIP */}
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-mono font-bold px-3 py-1 rounded-xl self-start sm:self-auto shadow-sm ${
                      details.isCompleted
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-700/80"
                        : details.isCurrent
                        ? "bg-indigo-900 text-white border border-indigo-400 ring-2 ring-indigo-500/20"
                        : "bg-slate-900 text-slate-500 border border-slate-800"
                    }`}
                  >
                    <Clock className={`w-3.5 h-3.5 ${details.isCompleted ? "text-emerald-400" : details.isCurrent ? "text-indigo-300" : "text-slate-500"}`} />
                    <span>{details.timestamp}</span>
                    {(details.isCompleted || details.isCurrent) && (
                      <span className="text-[9px] opacity-75 font-normal">TRANSITION LOGGED</span>
                    )}
                  </div>
                </div>

                {/* Subtitle / Transition Event Title */}
                <h5 className="text-xs font-bold text-slate-100 font-sans">
                  {details.title}
                </h5>

                {/* Detailed Description */}
                <p className="text-[11px] text-slate-300 font-sans mt-1 leading-relaxed">
                  {details.description}
                </p>

                {/* Stage Actor & Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-800/60 text-[10px] font-mono text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    <span>Authorized By: <strong className="text-slate-200">{details.updatedBy}</strong></span>
                  </div>

                  {/* Admin 1-Click Status Advance Button */}
                  {allowAdminActions && onTransitionStatus && (
                    <div className="flex items-center gap-2">
                      {isNextStage && (
                        <button
                          type="button"
                          onClick={() => onTransitionStatus(stage.status)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-950 hover:scale-[1.02]"
                        >
                          <span>Advance &rarr; {stage.stageName}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}

                      {!details.isCurrent && !isNextStage && (
                        <button
                          type="button"
                          onClick={() => onTransitionStatus(stage.status)}
                          className="text-[10px] text-slate-500 hover:text-indigo-400 transition-colors underline cursor-pointer"
                        >
                          Jump to this stage
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resolution Callout if Resolved */}
      {incident.status === "RESOLVED" && incident.resolutionSummary && (
        <div className="mt-3 p-4 rounded-xl bg-emerald-950/40 border border-emerald-600/60 space-y-1.5 shadow-md">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-emerald-300">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              OFFICIAL RESOLUTION & CASE CLOSURE AUDIT RECORD
            </span>
            <span>{incident.resolvedAt || "Archived"}</span>
          </div>
          <p className="text-xs text-slate-200 font-sans leading-relaxed">
            {incident.resolutionSummary}
          </p>
          <div className="text-[10px] font-mono text-emerald-400/80 pt-1 flex items-center gap-2">
            <span>• Case Closed Permanently</span>
            <span>• Incident Log Immutably Stored</span>
          </div>
        </div>
      )}
    </div>
  );
};
