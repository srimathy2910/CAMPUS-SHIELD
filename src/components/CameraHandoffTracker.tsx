import React, { useState, useEffect } from "react";
import {
  MapPin,
  Eye,
  ArrowRight,
  ShieldAlert,
  Navigation,
  CheckCircle2,
  Clock,
  Camera,
  Play,
  Pause,
  Compass,
  Zap,
} from "lucide-react";
import { CCTVCamera, IntrusionIncident } from "../types";
import { soundService } from "../services/audioAlarm";

interface CameraHandoffTrackerProps {
  cameras: CCTVCamera[];
  incident: IntrusionIncident | null;
  onTriggerHandoffNext: () => void;
  onSelectCamera: (cameraId: string) => void;
}

export const CameraHandoffTracker: React.FC<CameraHandoffTrackerProps> = ({
  cameras,
  incident,
  onTriggerHandoffNext,
  onSelectCamera,
}) => {
  const [autoTrackingActive, setAutoTrackingActive] = useState(true);
  const [autoSwitchIntervalSec, setAutoSwitchIntervalSec] = useState(8);
  const [secondsRemaining, setSecondsRemaining] = useState(8);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const currentCam = incident
    ? cameras.find((c) => c.id === incident.target.currentCameraId) ||
      incident.currentCamera
    : cameras[0];

  const upcomingCandidates = currentCam.connectedCameraIds
    .map((id) => cameras.find((c) => c.id === id))
    .filter(Boolean) as CCTVCamera[];
  const predictedNextCam = upcomingCandidates[0] || cameras[2];

  const currentHeading =
    incident?.trajectory[incident.trajectory.length - 1]?.headingDegrees || 48;
  const distanceTraversed =
    incident?.telemetry?.distanceTraversedMeters ||
    (incident ? incident.trajectory.length * 42 : 0);

  useEffect(() => {
    setSecondsRemaining(autoSwitchIntervalSec);
    setIsTransitioning(true);
    const t = setTimeout(() => setIsTransitioning(false), 700);
    return () => clearTimeout(t);
  }, [currentCam.id, autoSwitchIntervalSec]);

  useEffect(() => {
    if (
      !autoTrackingActive ||
      !incident ||
      incident.target.status !== "TRACKING_ACTIVE"
    )
      return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          onTriggerHandoffNext();
          return autoSwitchIntervalSec;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [autoTrackingActive, incident, autoSwitchIntervalSec, onTriggerHandoffNext]);

  if (!incident) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 my-6 shadow-sm">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
          No Active Target Tracking Profile
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1 max-w-md mx-auto">
          Automated CCTV handoff tracking is on standby. When an unauthorized person alert is triggered, visual contact automatically switches across sequential campus cameras.
        </p>
      </div>
    );
  }

  const handleManualSwitch = () => {
    setSecondsRemaining(autoSwitchIntervalSec);
    soundService.playHandoffLockSound();
    onTriggerHandoffNext();
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 shrink-0">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Automated Camera Handoff Tracker
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold">
                AUTO-FOLLOW {autoTrackingActive ? "ACTIVE" : "PAUSED"}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Following <span className="font-mono font-bold text-slate-900 dark:text-white">{incident.target.codeName}</span> across campus corridors.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-xl text-xs font-mono text-slate-700 dark:text-slate-300">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Interval:</span>
            <select
              value={autoSwitchIntervalSec}
              onChange={(e) => setAutoSwitchIntervalSec(Number(e.target.value))}
              className="bg-transparent text-blue-700 dark:text-blue-400 font-bold focus:outline-none cursor-pointer"
            >
              <option value={5}>5s Fast</option>
              <option value={8}>8s Standard</option>
              <option value={12}>12s Relaxed</option>
            </select>
          </div>

          <button
            id="btn-toggle-auto-tracking"
            onClick={() => setAutoTrackingActive(!autoTrackingActive)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
              autoTrackingActive
                ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300"
            }`}
          >
            {autoTrackingActive ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{autoTrackingActive ? "Pause Follow" : "Resume Follow"}</span>
          </button>

          <button
            id="btn-advance-handoff"
            onClick={handleManualSwitch}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-mono font-bold transition-all shadow-sm cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Switch Next Camera</span>
          </button>
        </div>
      </div>

      {/* Telemetry Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            Current Camera
          </span>
          <span className="text-sm font-bold text-rose-600 dark:text-rose-400 font-mono block mt-0.5 truncate">
            {currentCam.id}
          </span>
          <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate block">
            {currentCam.name}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            Campus Grid
          </span>
          <span className="text-sm font-bold text-blue-700 dark:text-blue-400 font-mono block mt-0.5 tabular-nums">
            X:{currentCam.mapCoordinates.x}% Y:{currentCam.mapCoordinates.y}%
          </span>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate block">
            {currentCam.zone}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            Heading Vector
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Compass className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              0{currentHeading}° NE
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Pace: 1.4 m/s
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            Path Distance
          </span>
          <span className="text-sm font-bold text-slate-900 dark:text-white font-mono block mt-0.5 tabular-nums">
            {distanceTraversed} m
          </span>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {incident.trajectory.length} Nodes Passed
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            Upcoming Node
          </span>
          <span className="text-sm font-bold text-blue-700 dark:text-blue-400 font-mono block mt-0.5 truncate">
            {predictedNextCam.id}
          </span>
          <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate block">
            {predictedNextCam.name}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block uppercase">
            Next Handoff
          </span>
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
              {autoTrackingActive ? `${secondsRemaining}s` : "PAUSED"}
            </span>
            <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-1000"
              style={{
                width: `${(secondsRemaining / autoSwitchIntervalSec) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Split: Feed + Topology Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-rose-500" />
                <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                  LOCKED FEED: {currentCam.id} ({currentCam.name})
                </span>
              </div>
              <span className="text-[10px] font-mono text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 px-2 py-0.5 rounded font-bold">
                CONTACT ACTIVE
              </span>
            </div>

            <div className="relative bg-slate-950 flex items-center justify-center min-h-[290px] overflow-hidden">
              <img
                src={currentCam.sampleImage}
                alt="Active CCTV feed following subject"
                className={`w-full max-h-[340px] object-cover transition-all duration-500 ${
                  isTransitioning ? "opacity-40 scale-105" : "opacity-100 scale-100"
                }`}
              />

              {isTransitioning && (
                <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center z-10">
                  <div className="bg-slate-950/90 border border-blue-400 px-3 py-1.5 rounded-xl font-mono text-xs text-blue-300 font-bold flex items-center gap-2">
                    <Zap className="w-4 h-4 text-blue-400" />
                    <span>HANDOFF ACQUIRED: {currentCam.id}</span>
                  </div>
                </div>
              )}

              <div className="absolute top-3 left-3 bg-rose-950/90 border border-rose-600 px-2 py-0.5 rounded text-[10px] font-mono text-rose-200">
                TARGET: {incident.target.codeName}
              </div>

              <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-200 flex items-center gap-1.5">
                <Navigation className="w-3 h-3 text-blue-400" />
                <span>{currentCam.locationDescription}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] font-mono uppercase text-slate-500">
                  NEXT IN PATH:
                </span>
                <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400 truncate">
                  {predictedNextCam.id} — {predictedNextCam.name}
                </span>
              </div>
              <button
                onClick={handleManualSwitch}
                className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-mono font-semibold shrink-0 flex items-center gap-1 cursor-pointer"
              >
                <span>Handoff</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                  Sector Zone Buffers
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                ACTIVE
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 text-[10px] block">
                  ROBOTICS LAB
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-bold text-sm tabular-nums">
                  45m
                </span>
                <span className="text-[10px] text-amber-600 dark:text-amber-500 block">
                  ELEVATED
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 text-[10px] block">
                  RECORDS VAULT
                </span>
                <span className="text-rose-600 dark:text-rose-400 font-bold text-sm tabular-nums">
                  110m
                </span>
                <span className="text-[10px] text-rose-600 dark:text-rose-500 block">
                  CRITICAL ZONE
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 text-[10px] block">
                  DORMITORY A
                </span>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold text-sm tabular-nums">
                  220m
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-500 block">
                  STANDARD BUFFER
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Adaptive Topology Map & Audit Trail */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                  CCTV Topology Tracking Map
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>LIVE VECTOR</span>
              </span>
            </div>

            <div className="relative w-full aspect-[4/3] bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center">
              <svg
                className="w-full h-full"
                viewBox="0 0 1000 750"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <pattern
                    id="tracker-grid-pattern"
                    width="50"
                    height="50"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 50 0 L 0 0 0 50"
                      fill="none"
                      className="stroke-slate-300/70 dark:stroke-slate-800/60"
                      strokeWidth="0.7"
                    />
                  </pattern>
                </defs>

                <rect width="1000" height="750" fill="url(#tracker-grid-pattern)" />

                <path
                  d="M 180 570 L 420 412 L 620 300 L 780 487 L 500 660 Z"
                  className="fill-slate-200/70 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-800"
                  strokeWidth="4"
                />

                <rect
                  x="360"
                  y="340"
                  width="130"
                  height="90"
                  rx="6"
                  className="fill-slate-300/70 dark:fill-slate-800/70"
                />
                <text
                  x="425"
                  y="390"
                  className="fill-slate-600 dark:fill-slate-400"
                  fontSize="11"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  SCIENCE QUAD
                </text>

                <rect
                  x="560"
                  y="240"
                  width="130"
                  height="90"
                  rx="6"
                  className="fill-slate-300/70 dark:fill-slate-800/70"
                />
                <text
                  x="625"
                  y="290"
                  className="fill-slate-600 dark:fill-slate-400"
                  fontSize="11"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  CENTRAL LIBRARY
                </text>

                <rect
                  x="720"
                  y="430"
                  width="130"
                  height="90"
                  rx="6"
                  className="fill-slate-300/70 dark:fill-slate-800/70"
                />
                <text
                  x="785"
                  y="480"
                  className="fill-slate-600 dark:fill-slate-400"
                  fontSize="11"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  ADMIN COMPLEX
                </text>

                {incident.trajectory.length > 1 && (
                  <polyline
                    points={incident.trajectory
                      .map((step) => {
                        const cam = cameras.find((c) => c.id === step.cameraId);
                        return cam
                          ? `${cam.mapCoordinates.x * 10},${cam.mapCoordinates.y * 7.5}`
                          : "";
                      })
                      .join(" ")}
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="3"
                    strokeDasharray="8,4"
                  />
                )}

                {predictedNextCam && (
                  <line
                    x1={currentCam.mapCoordinates.x * 10}
                    y1={currentCam.mapCoordinates.y * 7.5}
                    x2={predictedNextCam.mapCoordinates.x * 10}
                    y2={predictedNextCam.mapCoordinates.y * 7.5}
                    stroke="#2563eb"
                    strokeWidth="2.5"
                    strokeDasharray="5,5"
                  />
                )}

                {cameras.map((camera) => {
                  const cx = camera.mapCoordinates.x * 10;
                  const cy = camera.mapCoordinates.y * 7.5;
                  const isCurrent = camera.id === currentCam.id;
                  const isUpcoming = camera.id === predictedNextCam.id;

                  return (
                    <g
                      key={camera.id}
                      className="cursor-pointer"
                      onClick={() => onSelectCamera(camera.id)}
                    >
                      {isCurrent && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="42"
                          fill="none"
                          stroke="#e11d48"
                          strokeWidth="2"
                          strokeDasharray="4,3"
                        />
                      )}

                      <circle
                        cx={cx}
                        cy={cy}
                        r={isCurrent ? 14 : 9}
                        fill={
                          isCurrent
                            ? "#e11d48"
                            : isUpcoming
                            ? "#2563eb"
                            : "#10b981"
                        }
                        stroke="#ffffff"
                        strokeWidth="2"
                      />

                      <text
                        x={cx}
                        y={cy - 18}
                        className="fill-slate-800 dark:fill-slate-200"
                        fontSize="12"
                        fontFamily="monospace"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {camera.id}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Audit Chain */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                  Camera Handoff Chain
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 tabular-nums">
                {incident.trajectory.length} RECORDED
              </span>
            </div>

            <div className="space-y-2 max-h-[210px] overflow-y-auto cs-scroll pr-1">
              {incident.trajectory.map((step, index) => {
                const isCurrent = step.status === "CURRENT_LOCK";
                return (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-mono ${
                      isCurrent
                        ? "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-700 text-rose-800 dark:text-rose-200"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px] flex items-center justify-center font-bold shrink-0">
                        {step.stepNumber}
                      </span>
                      <span className="font-bold">{step.cameraId}</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {step.cameraName}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-slate-500 tabular-nums">
                        {step.timestamp}
                      </span>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px]">
                          LOCKED
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
