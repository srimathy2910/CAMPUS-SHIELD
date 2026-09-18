import React from "react";
import {
  Layers,
  Camera,
  Eye,
  Maximize2,
  ShieldAlert,
  Radio,
  RefreshCw,
  Sliders,
  ZoomIn,
  ZoomOut,
  Crosshair,
  Volume2,
  Zap,
} from "lucide-react";
import { CCTVCamera, IntrusionIncident } from "../types";
import { soundService } from "../services/audioAlarm";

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
  const [spotlightCameraId, setSpotlightCameraId] = React.useState<string | null>(null);

  const activeSpotlightCamera =
    cameras.find((c) => c.id === (spotlightCameraId || activeCameraId)) || cameras[0];

  const handleSpotlight = (cameraId: string) => {
    setSpotlightCameraId(cameraId);
    onSelectCamera(cameraId);
  };

  return (
    <div className="space-y-6">
      {/* Control Room Top Telemetry Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white font-mono">
                COLLEGE CENTRAL CONTROL ROOM (MULTI-CAM VIDEO WALL)
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700">
                SYSTEM ONLINE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Monitoring 7 RTSP AI Camera Nodes across College Perimeter, Academic Quads, & Hostels.
            </p>
          </div>
        </div>

        {/* Live Multi-Cam Quick Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {incident && incident.target.status === "TRACKING_ACTIVE" && (
            <button
              onClick={onTriggerHandoffNext}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold transition-all shadow-md shadow-cyan-950/40"
              title="Simulate suspect moving into the next upcoming CCTV camera"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Simulate Next Camera Handoff</span>
            </button>
          )}

          <button
            onClick={onOpenWebcamTest}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950 border border-indigo-700/60 text-indigo-200 hover:text-white text-xs font-mono font-semibold transition-all"
          >
            <Camera className="w-3.5 h-3.5 text-indigo-400" />
            <span>Connect Live Web Camera</span>
          </button>
        </div>
      </div>

      {/* Large Spotlight Camera View (if selected or toggled) */}
      {activeSpotlightCamera && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold font-mono text-white">
                PRIMARY INSPECTION STREAM: {activeSpotlightCamera.id} - {activeSpotlightCamera.name}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {activeSpotlightCamera.zone}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setZoomLevel((prev) => Math.max(1, prev - 0.25))}
                className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-slate-400 w-10 text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={() => setZoomLevel((prev) => Math.min(2.5, prev + 0.25))}
                className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative bg-black flex items-center justify-center overflow-hidden min-h-[380px] max-h-[480px]">
            <div
              className="w-full h-full flex items-center justify-center transition-transform duration-200"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              <img
                src={activeSpotlightCamera.sampleImage}
                alt={activeSpotlightCamera.name}
                className="w-full h-full object-contain max-h-[460px]"
              />
            </div>

            {/* Target Alert indicator if suspect is currently on this camera */}
            {incident && incident.target.currentCameraId === activeSpotlightCamera.id && (
              <div className="absolute top-4 left-4 bg-rose-950/90 border border-rose-600 px-3 py-1.5 rounded-lg text-rose-200 text-xs font-mono shadow-xl flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
                <span className="font-bold">TARGET LOCKED ON THIS FEED: {incident.target.codeName}</span>
              </div>
            )}

            {/* Crosshair Center Reticle */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-30">
              <Crosshair className="w-24 h-24 text-cyan-400 stroke-[1]" />
            </div>

            {/* Overlay Telemetry Info */}
            <div className="absolute bottom-4 left-4 pointer-events-none bg-slate-950/80 border border-slate-800 px-3 py-1.5 rounded text-[11px] font-mono text-slate-300 space-y-0.5">
              <div>LOCATION: {activeSpotlightCamera.locationDescription}</div>
              <div className="text-slate-500">
                IP: {activeSpotlightCamera.ipAddress} | RESOLUTION: {activeSpotlightCamera.resolution} | FPS: {activeSpotlightCamera.fps}
              </div>
            </div>

            {/* Manual Camera Trigger */}
            <div className="absolute bottom-4 right-4 flex items-center gap-2">
              <button
                onClick={() => onTriggerAlertForCamera(activeSpotlightCamera)}
                className="px-3 py-1.5 rounded bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-mono font-bold shadow-lg transition-all flex items-center gap-1.5"
                title="Simulate intrusion specifically on this camera feed"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Simulate Breach On This Cam</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multi-Camera CCTV Grid (All 7 Cameras) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-2">
            <Camera className="w-4 h-4 text-cyan-400" />
            <span>CAMPUS CAMERA SURVEILLANCE GRID (CLICK FEED TO SPOTLIGHT)</span>
          </h4>
          <span className="text-xs font-mono text-slate-400">7 Active RTSP Channels</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {cameras.map((camera) => {
            const hasIntruder = incident?.target.currentCameraId === camera.id;
            const isSelected = activeSpotlightCamera.id === camera.id;

            return (
              <div
                key={camera.id}
                onClick={() => handleSpotlight(camera.id)}
                className={`group relative bg-slate-900 border rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  hasIntruder
                    ? "border-rose-500 ring-2 ring-rose-500/40 shadow-rose-950/50 shadow-lg"
                    : isSelected
                    ? "border-cyan-500 ring-1 ring-cyan-500/50"
                    : "border-slate-800 hover:border-slate-700"
                }`}
              >
                {/* Camera Top Ribbon */}
                <div className="px-3 py-1.5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        hasIntruder ? "bg-rose-500 animate-ping" : "bg-emerald-500"
                      }`}
                    ></span>
                    <span className="text-[11px] font-mono font-bold text-white truncate">
                      {camera.id}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {hasIntruder && (
                      <span className="text-[9px] font-mono font-bold text-rose-300 bg-rose-950 px-1.5 py-0.5 rounded border border-rose-800 animate-pulse">
                        BREACH
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-slate-400">
                      REC ●
                    </span>
                  </div>
                </div>

                {/* CCTV Snapshot / Stream */}
                <div className="relative bg-black aspect-video overflow-hidden">
                  <img
                    src={camera.sampleImage}
                    alt={camera.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Camera Name Overlay */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-2">
                    <div className="text-[11px] font-semibold text-white truncate">{camera.name}</div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">{camera.zone}</div>
                  </div>
                </div>

                {/* Camera Bottom Status Info */}
                <div className="px-3 py-2 bg-slate-950/60 flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-slate-900">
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
