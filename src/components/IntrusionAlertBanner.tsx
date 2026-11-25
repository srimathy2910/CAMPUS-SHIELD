import React from "react";
import { ShieldAlert, ArrowRight } from "lucide-react";
import { IntrusionIncident, CCTVCamera } from "../types";

interface IntrusionAlertBannerProps {
  incident: IntrusionIncident;
  currentCamera: CCTVCamera;
  onGoToPersonalDashboard: () => void;
  onDismiss?: () => void;
}

export const IntrusionAlertBanner: React.FC<IntrusionAlertBannerProps> = ({
  incident,
  currentCamera,
  onGoToPersonalDashboard,
}) => {
  if (incident.target.status !== "TRACKING_ACTIVE") return null;

  return (
    <div className="bg-rose-700 dark:bg-rose-950/95 border-b border-rose-600/80 px-4 py-2 text-rose-50 shadow-md sticky top-16 z-20">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-rose-600 text-white shrink-0 animate-pulse">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div className="text-xs font-mono">
            <span className="font-bold text-white uppercase mr-2">
              ACTIVE INTRUSION TRACKING:
            </span>
            <span className="text-rose-100">
              Target locked at{" "}
              <span className="font-bold underline text-white">
                {currentCamera.name}
              </span>
            </span>
            <span className="hidden md:inline text-rose-200 ml-2">
              — Multi-camera handoff active
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={onGoToPersonalDashboard}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-rose-900 hover:bg-rose-50 font-mono text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <span>Open Chief Alert Console</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
