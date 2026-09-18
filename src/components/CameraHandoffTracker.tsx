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
  Layers,
  Sparkles,
  Play,
  Pause,
  Compass,
  Zap,
  Activity,
  Maximize2,
  Volume2,
} from "lucide-react";
import { CCTVCamera, IntrusionIncident, TrajectoryStep } from "../types";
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
  const [dwellCounter, setDwellCounter] = useState(0);

  // Active cameras
  const currentCam = incident
    ? cameras.find((c) => c.id === incident.target.currentCameraId) || incident.currentCamera
    : cameras[0];
  const originCam = incident
    ? cameras.find((c) => c.id === incident.target.firstCameraId) || incident.originCamera
    : cameras[0];

  // Upcoming candidate cameras
  const upcomingCandidates = currentCam.connectedCameraIds
    .map((id) => cameras.find((c) => c.id === id))
    .filter(Boolean) as CCTVCamera[];
  const predictedNextCam = upcomingCandidates[0] || cameras[2];

  // Telemetry values
  const currentHeading = incident?.trajectory[incident.trajectory.length - 1]?.headingDegrees || 48;
  const distanceTraversed = incident?.telemetry?.distanceTraversedMeters || (incident ? incident.trajectory.length * 42 : 0);
  const currentVelocity = 1.4; // standard brisk walking speed in m/s

  // Reset timer on camera change
  useEffect(() => {
    setSecondsRemaining(autoSwitchIntervalSec);
    setIsTransitioning(true);
    const t = setTimeout(() => setIsTransitioning(false), 900);
    return () => clearTimeout(t);
  }, [currentCam.id, autoSwitchIntervalSec]);

  // Automated tracking loop: counts down and seamlessly switches to the next available CCTV camera
  useEffect(() => {
    if (!autoTrackingActive || !incident || incident.target.status !== "TRACKING_ACTIVE") return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Seamlessly switch to next camera!
          onTriggerHandoffNext();
          return autoSwitchIntervalSec;
        }
        return prev - 1;
      });
      setDwellCounter((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [autoTrackingActive, incident, autoSwitchIntervalSec, onTriggerHandoffNext]);

  if (!incident) {
    return (
      <div className="p-8 text-center bg-slate-900/60 rounded-2xl border border-slate-800 my-6">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-white font-mono">No Active Target Tracking Profile</h3>
        <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto font-sans">
          The automated camera tracking engine is standing by. When an unauthorized person is detected, the system will
          automatically lock onto them and seamlessly switch between sequential CCTV cameras along their movement path.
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
      {/* Header Bar with Auto-Tracking Telemetry Controls */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400 shrink-0">
            <Eye className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-white font-mono">
                AUTOMATED CCTV CAMERA TRACKING & SEAMLESS HANDOFF
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700">
                ACTIVE AI RE-ID
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700">
                AUTO-SWITCH: {autoTrackingActive ? "RUNNING" : "PAUSED"}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Continuously locks visual contact on <span className="text-white font-mono">{incident.target.codeName}</span>, following their trajectory across campus.
            </p>
          </div>
        </div>

        {/* Auto-Handoff Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Interval Selector */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-xs font-mono text-slate-300">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">Rate:</span>
            <select
              value={autoSwitchIntervalSec}
              onChange={(e) => setAutoSwitchIntervalSec(Number(e.target.value))}
              className="bg-transparent text-cyan-400 font-bold focus:outline-none cursor-pointer"
            >
              <option value={5} className="bg-slate-900">5s Fast</option>
              <option value={8} className="bg-slate-900">8s Standard</option>
              <option value={12} className="bg-slate-900">12s Relaxed</option>
            </select>
          </div>

          {/* Pause / Play Toggle */}
          <button
            id="btn-toggle-auto-tracking"
            onClick={() => setAutoTrackingActive(!autoTrackingActive)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all ${
              autoTrackingActive
                ? "bg-emerald-950/60 border-emerald-700 text-emerald-300 hover:bg-emerald-900/50"
                : "bg-amber-950/60 border-amber-700 text-amber-300 hover:bg-amber-900/50"
            }`}
          >
            {autoTrackingActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{autoTrackingActive ? "Pause Auto-Follow" : "Resume Auto-Follow"}</span>
          </button>

          {/* Manual Switch Button */}
          <button
            id="btn-advance-handoff"
            onClick={handleManualSwitch}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold transition-all shadow-md shadow-cyan-950/40 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Switch To Next Camera Now</span>
          </button>
        </div>
      </div>

      {/* Real-time Telemetry & Location Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {/* Current Camera Lock */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">CURRENT CCTV CAMERA</span>
          <span className="text-sm font-bold text-rose-400 font-mono block mt-0.5 truncate">
            {currentCam.id}
          </span>
          <span className="text-[11px] text-slate-300 truncate block">{currentCam.name}</span>
        </div>

        {/* Continuous Campus Coordinates */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">CAMPUS GRID / GPS</span>
          <span className="text-sm font-bold text-cyan-400 font-mono block mt-0.5">
            X:{currentCam.mapCoordinates.x}% Y:{currentCam.mapCoordinates.y}%
          </span>
          <span className="text-[11px] font-mono text-slate-400">12.9716° N, 77.5946° E</span>
        </div>

        {/* Heading Vector & Speed */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">HEADING VECTOR</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Compass className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-bold text-amber-300 font-mono">
              0{currentHeading}° NE
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Speed: {currentVelocity} m/s</span>
        </div>

        {/* Total Distance Traversed */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">TOTAL DISTANCE</span>
          <span className="text-sm font-bold text-white font-mono block mt-0.5">
            {distanceTraversed} meters
          </span>
          <span className="text-[11px] font-mono text-slate-400">{incident.trajectory.length} Cams Passed</span>
        </div>

        {/* Next Upcoming Camera */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">UPCOMING IN PATH</span>
          <span className="text-sm font-bold text-sky-400 font-mono block mt-0.5 truncate">
            {predictedNextCam.id}
          </span>
          <span className="text-[11px] text-slate-300 truncate block">{predictedNextCam.name}</span>
        </div>

        {/* Auto-Handoff Countdown */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg flex flex-col justify-between">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">NEXT CAMERA HANDOFF</span>
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold font-mono text-emerald-400">
              {autoTrackingActive ? `${secondsRemaining}s` : "PAUSED"}
            </span>
            <div className="w-7 h-7 rounded-full border-2 border-slate-800 border-t-emerald-400 animate-spin flex items-center justify-center">
              <Zap className="w-3 h-3 text-emerald-400" />
            </div>
          </div>
          <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-emerald-400 transition-all duration-1000"
              style={{ width: `${(secondsRemaining / autoSwitchIntervalSec) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Main Grid: Visual Feeds (Current vs Upcoming Handoff) + 2D Campus Map & Audit Chain */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Visual Seamless Camera Viewfinder (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            {/* Viewfinder Header */}
            <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-rose-500" />
                <span className="text-xs font-bold font-mono text-white">
                  SEAMLESS ACTIVE FEED: {currentCam.id} ({currentCam.name})
                </span>
              </div>
              <span className="text-[10px] font-mono text-rose-400 bg-rose-950/80 border border-rose-800 px-2 py-0.5 rounded flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                VISUAL CONTACT MAINTAINED
              </span>
            </div>

            {/* Seamless Transition Viewport */}
            <div className="relative bg-black flex items-center justify-center min-h-[300px] overflow-hidden group">
              <img
                src={currentCam.sampleImage}
                alt="Active CCTV feed following suspect"
                className={`w-full max-h-[340px] object-cover transition-all duration-500 ${
                  isTransitioning ? "opacity-30 scale-105 filter blur-xs" : "opacity-100 scale-100"
                }`}
              />

              {/* Optical Transition Flash Overlay */}
              {isTransitioning && (
                <div className="absolute inset-0 bg-cyan-500/20 backdrop-blur-xs flex items-center justify-center z-10 animate-pulse">
                  <div className="bg-slate-950/90 border border-cyan-400 px-3 py-1.5 rounded-xl font-mono text-xs text-cyan-300 font-bold flex items-center gap-2 shadow-2xl">
                    <Zap className="w-4 h-4 text-cyan-400 animate-spin" />
                    <span>HANDOFF ACQUIRED: LOCKING {currentCam.id}...</span>
                  </div>
                </div>
              )}

              {/* Target Bounding HUD */}
              <div className="absolute top-3 left-3 pointer-events-none">
                <div className="bg-rose-950/90 border border-rose-600 px-2 py-0.5 rounded text-[10px] font-mono text-rose-200 shadow-md">
                  TARGET: {incident.target.codeName}
                </div>
              </div>

              {/* Real-time coordinate tag */}
              <div className="absolute bottom-3 left-3 pointer-events-none">
                <div className="bg-slate-950/90 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 flex items-center gap-2">
                  <Navigation className="w-3 h-3 text-cyan-400" />
                  <span>LOCATION: {currentCam.locationDescription}</span>
                </div>
              </div>

              {/* Switch Countdown HUD */}
              <div className="absolute bottom-3 right-3 pointer-events-none">
                <div className="bg-slate-950/90 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  <span>AUTO-HANDOFF IN: {secondsRemaining}s</span>
                </div>
              </div>
            </div>

            {/* Upcoming Camera Preparation Preview Strip */}
            <div className="p-3 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] font-mono uppercase text-slate-400 shrink-0">
                  NEXT IN PATH:
                </span>
                <span className="text-xs font-mono font-bold text-sky-400 truncate">
                  {predictedNextCam.id} - {predictedNextCam.name}
                </span>
              </div>
              <button
                onClick={handleManualSwitch}
                className="px-2.5 py-1 rounded-lg bg-sky-950 border border-sky-700 text-sky-300 hover:bg-sky-900 text-xs font-mono font-semibold transition-all shrink-0 flex items-center gap-1"
              >
                <span>Handoff Now</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Proximity to Vital College Infrastructure */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  PROXIMITY TO CAMPUS CRITICAL ZONES
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">RADAR ACTIVE</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">SCIENCE ROBOTICS LAB</span>
                <span className="text-amber-400 font-bold text-sm">45m</span>
                <span className="text-[10px] text-amber-500 block">ELEVATED RISK</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">CENTRAL RECORDS VAULT</span>
                <span className="text-rose-400 font-bold text-sm">110m</span>
                <span className="text-[10px] text-rose-500 block">CRITICAL PERIMETER</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[10px] block">STUDENT DORMITORY A</span>
                <span className="text-emerald-400 font-bold text-sm">220m</span>
                <span className="text-[10px] text-emerald-500 block">STANDARD BUFFER</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Campus Topology Map & Trajectory Chain (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  COLLEGE CAMPUS CCTV TOPOLOGY MAP
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>REAL-TIME TRACKING</span>
              </span>
            </div>

            {/* SVG Map Canvas */}
            <div className="relative w-full aspect-[4/3] bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner flex items-center justify-center">
              <svg className="w-full h-full" viewBox="0 0 1000 750" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="campus-grid-pattern" width="50" height="50" patternUnits="userSpaceOnUse">
                    <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#1e293b" strokeWidth="0.5" strokeOpacity="0.4" />
                  </pattern>
                  <radialGradient id="target-active-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />
                    <stop offset="60%" stopColor="#ef4444" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Background Grid */}
                <rect width="1000" height="750" fill="url(#campus-grid-pattern)" />

                {/* Campus Walkways */}
                <path
                  d="M 180 570 L 420 412 L 620 300 L 780 487 L 500 660 Z"
                  fill="#0f172a"
                  stroke="#1e293b"
                  strokeWidth="4"
                />
                <path
                  d="M 140 210 L 420 412 L 820 165"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="3"
                  strokeDasharray="6,4"
                />

                {/* Building Zones */}
                <rect x="360" y="340" width="130" height="90" fill="#1e293b" rx="6" opacity="0.6" />
                <text x="425" y="390" fill="#64748b" fontSize="11" fontFamily="monospace" textAnchor="middle">
                  SCIENCE & ENGG QUAD
                </text>

                <rect x="560" y="240" width="130" height="90" fill="#1e293b" rx="6" opacity="0.6" />
                <text x="625" y="290" fill="#64748b" fontSize="11" fontFamily="monospace" textAnchor="middle">
                  CENTRAL LIBRARY
                </text>

                <rect x="720" y="430" width="130" height="90" fill="#1e293b" rx="6" opacity="0.6" />
                <text x="785" y="480" fill="#64748b" fontSize="11" fontFamily="monospace" textAnchor="middle">
                  ADMIN COMPLEX
                </text>

                <rect x="110" y="520" width="130" height="70" fill="#1e293b" rx="6" opacity="0.6" />
                <text x="175" y="560" fill="#64748b" fontSize="11" fontFamily="monospace" textAnchor="middle">
                  MAIN GATE ALPHA
                </text>

                {/* Trajectory Polyline */}
                {incident.trajectory.length > 1 && (
                  <polyline
                    points={incident.trajectory
                      .map((step) => {
                        const cam = cameras.find((c) => c.id === step.cameraId);
                        return cam ? `${cam.mapCoordinates.x * 10},${cam.mapCoordinates.y * 7.5}` : "";
                      })
                      .join(" ")}
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="3"
                    strokeDasharray="8,4"
                  />
                )}

                {/* Predicted trajectory line */}
                {predictedNextCam && (
                  <line
                    x1={currentCam.mapCoordinates.x * 10}
                    y1={currentCam.mapCoordinates.y * 7.5}
                    x2={predictedNextCam.mapCoordinates.x * 10}
                    y2={predictedNextCam.mapCoordinates.y * 7.5}
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    strokeDasharray="5,5"
                    strokeOpacity="0.8"
                  />
                )}

                {/* Camera Nodes */}
                {cameras.map((camera) => {
                  const cx = camera.mapCoordinates.x * 10;
                  const cy = camera.mapCoordinates.y * 7.5;
                  const isCurrent = camera.id === currentCam.id;
                  const isUpcoming = camera.id === predictedNextCam.id;

                  return (
                    <g
                      key={camera.id}
                      className="cursor-pointer transition-transform hover:scale-110"
                      onClick={() => onSelectCamera(camera.id)}
                    >
                      {isCurrent && (
                        <>
                          <circle cx={cx} cy={cy} r="65" fill="url(#target-active-glow)" />
                          <circle cx={cx} cy={cy} r="45" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3,3" />
                        </>
                      )}

                      <circle
                        cx={cx}
                        cy={cy}
                        r={isCurrent ? 14 : 9}
                        fill={isCurrent ? "#ef4444" : isUpcoming ? "#0284c7" : "#334155"}
                        stroke={isCurrent ? "#ffffff" : isUpcoming ? "#38bdf8" : "#64748b"}
                        strokeWidth="2"
                      />

                      <text
                        x={cx}
                        y={cy - 18}
                        fill={isCurrent ? "#f43f5e" : isUpcoming ? "#38bdf8" : "#cbd5e1"}
                        fontSize="12"
                        fontFamily="monospace"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {camera.id}
                      </text>

                      {isCurrent && (
                        <text
                          x={cx}
                          y={cy + 28}
                          fill="#ef4444"
                          fontSize="10"
                          fontFamily="monospace"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          ● TARGET LOCKED
                        </text>
                      )}
                      {isUpcoming && !isCurrent && (
                        <text
                          x={cx}
                          y={cy + 26}
                          fill="#38bdf8"
                          fontSize="9"
                          fontFamily="monospace"
                          textAnchor="middle"
                        >
                          UPCOMING
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Sequential Handoff Audit Chain */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  CHRONOLOGICAL CAMERA AUDIT CHAIN
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {incident.trajectory.length} CAMS RECORDED
              </span>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {incident.trajectory.map((step, index) => {
                const isCurrent = step.status === "CURRENT_LOCK";
                return (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-mono transition-all ${
                      isCurrent
                        ? "bg-rose-950/40 border-rose-600/70 text-rose-200"
                        : "bg-slate-950/70 border-slate-800 text-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 text-[10px] flex items-center justify-center font-bold">
                        {step.stepNumber}
                      </span>
                      <span className="font-bold text-white">{step.cameraId}</span>
                      <span className="text-[11px] text-slate-400 truncate max-w-[180px]">
                        {step.cameraName}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400">{step.timestamp}</span>
                      {isCurrent ? (
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px]">
                          LOCKED
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">PAST</span>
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
