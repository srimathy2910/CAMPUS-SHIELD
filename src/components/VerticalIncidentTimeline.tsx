import React from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Search,
  ArrowRight,
  User,
  Check,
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
    defaultDescription:
      "Distress signal logged with campus coordinates, category classification, and severity appraisal.",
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
    defaultDescription:
      "Control room verified alert against CCTV perimeter sensors and assigned response queue.",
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
    defaultDescription:
      "Patrol officer deployed to verified coordinates; live CCTV tracking & field inspection underway.",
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
    defaultDescription:
      "Threat neutralized, safety verified, and official resolution log filed into campus security database.",
    defaultActor: "Campus Safety Administrator",
    icon: CheckCircle2,
  },
];

export const VerticalIncidentTimeline: React.FC<VerticalIncidentTimelineProps> = ({
  incident,
  onTransitionStatus,
  allowAdminActions = false,
}) => {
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
    const title = match?.title || stage.defaultTitle;
    let description = match?.description || stage.defaultDescription;
    const updatedBy = match?.updatedBy || stage.defaultActor;

    if (!timestamp) {
      if (stage.key === "REPORTED") {
        timestamp =
          incident.timestamp
            .replace(/^\d{4}-\d{2}-\d{2}\s*/, "")
            .replace(/^Today,\s*/, "") || "09:00 AM";
      } else if (stage.key === "RESOLVED" && incident.resolvedAt) {
        timestamp = incident.resolvedAt
          .replace(/^\d{4}-\d{2}-\d{2}\s*/, "")
          .replace(/^Today,\s*/, "");
      } else if (isCompleted || isCurrent) {
        timestamp = "Recorded";
      } else {
        timestamp = "Pending";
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
    <div className="bg-slate-50 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-5">
      {/* Top Header & Horizontal Stepper */}
      <div className="space-y-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                <Clock className="w-4 h-4" />
              </span>
              <h4 className="text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-white tracking-wide">
                INCIDENT STATUS TRANSITION TIMELINE
              </h4>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 font-sans mt-1">
              Transparent audit of status transitions with timestamp logs for case{" "}
              <strong className="text-slate-900 dark:text-slate-200 font-mono">
                #{incident.id}
              </strong>
              .
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] font-mono font-bold text-blue-700 dark:text-blue-300 tabular-nums">
              {calculateProgressPercent()}% Completed
            </span>
            <div className="w-20 sm:w-24 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  incident.status === "RESOLVED" ? "bg-emerald-600" : "bg-blue-600"
                }`}
                style={{ width: `${calculateProgressPercent()}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stepper Summary Bar */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-[10px] font-mono">
          {STAGES.map((st, i) => {
            const isPast = i < currentStageIndex;
            const isNow = i === currentStageIndex;
            return (
              <div
                key={st.key}
                className={`py-1.5 px-2 rounded-lg text-center flex items-center justify-center gap-1 transition-colors ${
                  isPast || (isNow && incident.status === "RESOLVED")
                    ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 font-bold"
                    : isNow
                    ? "bg-blue-600 text-white font-bold shadow-xs"
                    : "text-slate-500 bg-slate-50 dark:bg-slate-950/40"
                }`}
              >
                {isPast || (isNow && incident.status === "RESOLVED") ? (
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <span>{st.stageNumber}.</span>
                )}
                <span className="truncate">{st.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vertical Timeline Rail */}
      <div className="relative pl-7 sm:pl-9 space-y-6 pt-1">
        <div className="absolute left-[15px] sm:left-[19px] top-4 bottom-5 w-0.5 bg-slate-200 dark:bg-slate-800" />

        {STAGES.map((stage, idx) => {
          const details = getStageDetails(stage, idx);
          const IconComponent = stage.icon;
          const isNextStage = idx === currentStageIndex + 1;
          const isResolvedFinal = details.isCurrent && stage.key === "RESOLVED";

          return (
            <div key={stage.key} className="relative group">
              {idx < currentStageIndex && (
                <div
                  className="absolute left-[-13px] sm:left-[-17px] top-6 w-0.5 bg-emerald-500 z-0"
                  style={{ height: "calc(100% + 24px)" }}
                />
              )}

              <div
                className={`absolute -left-7 sm:-left-9 top-0 w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center border-2 transition-colors z-10 ${
                  details.isCompleted || isResolvedFinal
                    ? "bg-emerald-100 dark:bg-emerald-950 border-emerald-500 text-emerald-700 dark:text-emerald-400"
                    : details.isCurrent
                    ? "bg-blue-600 border-blue-400 text-white shadow-md"
                    : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400"
                }`}
              >
                {details.isCompleted || isResolvedFinal ? (
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : details.isCurrent ? (
                  <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <span className="text-xs font-mono font-bold">{stage.stageNumber}</span>
                )}
              </div>

              <div
                className={`rounded-2xl border p-4 transition-colors ${
                  details.isCurrent && !isResolvedFinal
                    ? "bg-white dark:bg-slate-900 border-blue-500 shadow-sm"
                    : details.isCompleted || isResolvedFinal
                    ? "bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800"
                    : "bg-slate-100/70 dark:bg-slate-950/40 border-slate-200/70 dark:border-slate-800/50 opacity-75"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-800/60">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs sm:text-sm font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span className="text-slate-400 font-normal">STAGE {stage.stageNumber}:</span>
                      <span
                        className={
                          details.isCurrent && !isResolvedFinal
                            ? "text-blue-700 dark:text-blue-400"
                            : details.isCompleted || isResolvedFinal
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-slate-500"
                        }
                      >
                        {stage.label.toUpperCase()}
                      </span>
                    </span>

                    <span
                      className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                        details.isCompleted || isResolvedFinal
                          ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                          : details.isCurrent
                          ? "bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                      }`}
                    >
                      {details.isCompleted || isResolvedFinal
                        ? "COMPLETED ✓"
                        : details.isCurrent
                        ? "CURRENT STAGE"
                        : "UPCOMING"}
                    </span>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-mono font-bold px-3 py-1 rounded-xl self-start sm:self-auto tabular-nums ${
                      details.isCompleted || isResolvedFinal
                        ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                        : details.isCurrent
                        ? "bg-blue-600 text-white"
                        : "bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{details.timestamp}</span>
                  </div>
                </div>

                <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 font-sans">
                  {details.title}
                </h5>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 font-sans mt-1 leading-relaxed">
                  {details.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/60 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      Authorized By:{" "}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {details.updatedBy}
                      </strong>
                    </span>
                  </div>

                  {allowAdminActions && onTransitionStatus && (
                    <div className="flex items-center gap-2">
                      {isNextStage && (
                        <button
                          type="button"
                          onClick={() => onTransitionStatus(stage.status)}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <span>Advance → {stage.stageName}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}

                      {!details.isCurrent && !isNextStage && (
                        <button
                          type="button"
                          onClick={() => onTransitionStatus(stage.status)}
                          className="text-[10px] text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors underline cursor-pointer"
                        >
                          Jump to stage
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

      {incident.status === "RESOLVED" && incident.resolutionSummary && (
        <div className="mt-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              OFFICIAL RESOLUTION & CASE CLOSURE RECORD
            </span>
            <span className="tabular-nums">{incident.resolvedAt || "Archived"}</span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 font-sans leading-relaxed">
            {incident.resolutionSummary}
          </p>
        </div>
      )}
    </div>
  );
};
