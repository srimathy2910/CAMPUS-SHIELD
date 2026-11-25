import React from "react";
import {
  Layers,
  Camera,
  Eye,
  ShieldAlert,
  ZoomIn,
  ZoomOut,
  Crosshair,
} from "lucide-react";
import { CCTVCamera, IntrusionIncident } from "../types";

interface ControlRoomGridProps {
  cameras: CCTVCamera[];
  activeCameraId: string;
  onSelectCamera: (cameraId: string) => void;
  incident: IntrusionIncident | null;
  onTriggerAlertForCamera: (camera: CCTVCamera) => void;
  onTriggerHandoffNext: () => void;
  onOpenWebcamTest: () => void;
}

export const ControlRoomGrid: React.FC<ControlRoomGridProps> = ({
  cameras,
  activeCameraId,
  onSelectCamera,
  incident,
  onTriggerAlertForCamera,
  onTriggerHandoffNext,
  onOpenWebcamTest,
}) => {
  const [zoomLevel, setZoomLevel] = React.useState<number>(1);
  const [spotlightCameraId, setSpotlightCameraId] = React.useState<string | null>(
    null
  );

  const activeSpotlightCamera =
    cameras.find((c) => c.id === (spotlightCameraId || activeCameraId)) ||
    cameras[0];

  const handleSpotlight = (cameraId: string) => {
    setSpotlightCameraId(cameraId);
    onSelectCamera(cameraId);
  };

  return (
    <div className="space-y-6">
      {/* Control Room Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                CCTV Control Room — Multi-Cam Video Wall
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold">
                {cameras.length} NODES ONLINE
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Live sector camera wall spanning campus gates, academic quads, and hostel corridors.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {incident && incident.target.status === "TRACKING_ACTIVE" && (
            <button
              onClick={onTriggerHandoffNext}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-mono font-bold transition-all shadow-sm cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Advance Camera Handoff</span>
            </button>
          )}

          <button
            onClick={onOpenWebcamTest}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-sm cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Connect Live Webcam</span>
          </button>
        </div>
      </div>

      {/* Primary Spotlight Stream */}
      {activeSpotlightCamera && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                SPOTLIGHT STREAM: {activeSpotlightCamera.id} —{" "}
                {activeSpotlightCamera.name}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                {activeSpotlightCamera.zone}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setZoomLevel((prev) => Math.max(1, prev - 0.25))}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 w-10 text-center tabular-nums">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={() =>
                  setZoomLevel((prev) => Math.min(2.5, prev + 0.25))
                }
                className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative bg-slate-950 flex items-center justify-center overflow-hidden min-h-[340px] max-h-[440px]">
            <div
              className="w-full h-full flex items-center justify-center transition-transform duration-200"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              <img
                src={activeSpotlightCamera.sampleImage}
                alt={activeSpotlightCamera.name}
                className="w-full h-full object-contain max-h-[420px]"
              />
            </div>

            {incident &&
              incident.target.currentCameraId === activeSpotlightCamera.id && (
                <div className="absolute top-4 left-4 bg-rose-950/90 border border-rose-600 px-3 py-1.5 rounded-lg text-rose-200 text-xs font-mono shadow-xl flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 animate-pulse" />
                  <span className="font-bold">
                    TARGET LOCKED ON THIS FEED: {incident.target.codeName}
                  </span>
                </div>
              )}

            <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-30">
              <Crosshair className="w-24 h-24 text-blue-400 stroke-[1]" />
            </div>

            <div className="absolute bottom-4 left-4 pointer-events-none bg-slate-950/85 border border-slate-800 px-3 py-1.5 rounded text-[11px] font-mono text-slate-300 space-y-0.5">
              <div>LOCATION: {activeSpotlightCamera.locationDescription}</div>
              <div className="text-slate-400 tabular-nums">
                IP: {activeSpotlightCamera.ipAddress} |{" "}
                {activeSpotlightCamera.resolution} | {activeSpotlightCamera.fps}{" "}
                FPS
              </div>
            </div>

            <div className="absolute bottom-4 right-4">
              <button
                onClick={() => onTriggerAlertForCamera(activeSpotlightCamera)}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Run Breach Drill on Cam</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multi-Camera Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 font-mono flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <span>Campus Camera Grid (Select Feed to Spotlight)</span>
          </h3>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {cameras.length} Active Channels
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {cameras.map((camera) => {
            const hasIntruder = incident?.target.currentCameraId === camera.id;
            const isSelected = activeSpotlightCamera.id === camera.id;

            return (
              <div
                key={camera.id}
                onClick={() => handleSpotlight(camera.id)}
                className={`group relative bg-white dark:bg-slate-900 border rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-md ${
                  hasIntruder
                    ? "border-rose-500 ring-2 ring-rose-500/40"
                    : isSelected
                    ? "border-blue-600 ring-1 ring-blue-600/40"
                    : "border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700"
                }`}
              >
                <div className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        hasIntruder
                          ? "bg-rose-500 animate-ping"
                          : "bg-emerald-500"
                      }`}
                    />
                    <span className="text-[11px] font-mono font-bold text-slate-900 dark:text-white truncate">
                      {camera.id}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {hasIntruder && (
                      <span className="text-[9px] font-mono font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-800 animate-pulse">
                        BREACH
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                      REC ●
                    </span>
                  </div>
                </div>

                <div className="relative bg-slate-950 aspect-video overflow-hidden">
                  <img
                    src={camera.sampleImage}
                    alt={camera.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-2">
                    <div className="text-[11px] font-semibold text-white truncate">
                      {camera.name}
                    </div>
                    <div className="text-[10px] font-mono text-slate-300 truncate">
                      {camera.zone}
                    </div>
                  </div>
                </div>

                <div className="px-3 py-2 bg-slate-50 dark:bg-slate-950/70 flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 tabular-nums">
                  <span>{camera.resolution.split(" ")[0]}</span>
                  <span>{camera.ipAddress}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
