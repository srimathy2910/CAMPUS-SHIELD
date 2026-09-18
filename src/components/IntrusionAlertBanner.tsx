import React from "react";
import { ShieldAlert, ArrowRight, Eye, UserX, MapPin, X } from "lucide-react";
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
  onDismiss,
}) => {
  if (incident.target.status !== "TRACKING_ACTIVE") return null;

  return (
    <div className="bg-gradient-to-r from-rose-950/90 via-red-900/90 to-rose-950/90 border-b border-rose-600/80 px-4 py-2 text-rose-100 shadow-xl backdrop-blur-md sticky top-[65px] z-40">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-rose-600 text-white shrink-0 animate-pulse">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div className="text-xs font-mono">
            <span className="font-bold text-white uppercase mr-2">
              🚨 ACTIVE INTRUSION IN PROGRESS:
            </span>
            <span className="text-rose-200">
              Target at <span className="font-bold underline text-white">{currentCamera.name}</span>
            </span>
            <span className="hidden md:inline text-rose-300 ml-2">
              — Automated multi-camera tracking active
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={onGoToPersonalDashboard}
            className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white text-rose-950 hover:bg-rose-100 font-mono text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <span>Open Personal Dashboard with Photo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
