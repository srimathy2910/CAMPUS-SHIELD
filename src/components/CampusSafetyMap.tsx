import React, { useState } from "react";
import {
  MapPin,
  ShieldAlert,
  AlertTriangle,
  Camera,
  Flame,
  PlusCircle,
  Eye,
  CheckCircle2,
  Navigation,
  Layers,
  PhoneCall,
  Activity,
  X,
  Crosshair,
} from "lucide-react";
import {
  CampusIncident,
  SOSEmergency,
  CCTVCamera,
  SafetyMapFeature,
} from "../types";

interface CampusSafetyMapProps {
  incidents: CampusIncident[];
  emergencies: SOSEmergency[];
  cameras: CCTVCamera[];
  mapFeatures: SafetyMapFeature[];
  onSelectCamera?: (cameraId: string) => void;
  onSelectIncident?: (incident: CampusIncident) => void;
}

export const CampusSafetyMap: React.FC<CampusSafetyMapProps> = ({
  incidents,
  emergencies,
  cameras,
  mapFeatures,
  onSelectCamera,
  onSelectIncident,
}) => {
  // Layer visibility state
  const [showIncidents, setShowIncidents] = useState(true);
  const [showSOS, setShowSOS] = useState(true);
  const [showCameras, setShowCameras] = useState(true);
  const [showSecurity, setShowSecurity] = useState(true);
  const [showMedical, setShowMedical] = useState(true);
  const [showSafeZones, setShowSafeZones] = useState(true);
  const [showFirePoints, setShowFirePoints] = useState(true);

  // Active selected item for modal/popover
  const [selectedPin, setSelectedPin] = useState<{
    type: "INCIDENT" | "SOS" | "CAMERA" | "FEATURE";
    data: any;
  } | null>(null);

  const activeEmergencies = emergencies.filter((e) => e.status !== "RESOLVED");
  const activeIncidents = incidents.filter((i) => i.status !== "RESOLVED");

  return (
    <div className="space-y-6">
      {/* Map Control Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
              <MapPin className="w-5 h-5 text-cyan-400" />
              <span>INTERACTIVE CAMPUS SAFETY & TOPOLOGY MAP</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">
              Comprehensive real-time spatial oversight of campus emergencies, CCTV sensor nodes, medical posts, and safe zones.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">COORDINATE GRID:</span>
            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-400 font-bold">
              100x100 MESH
            </span>
          </div>
        </div>

        {/* Layer Toggles */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs font-mono">
          <span className="text-slate-500 text-[11px] shrink-0 font-bold mr-1">LAYERS:</span>

          <button
            onClick={() => setShowIncidents(!showIncidents)}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 shrink-0 ${
              showIncidents
                ? "bg-amber-950/80 text-amber-300 border-amber-600 font-bold"
                : "bg-slate-950 text-slate-500 border-slate-800"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Incidents ({activeIncidents.length})</span>
          </button>

          <button
            onClick={() => setShowSOS(!showSOS)}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 shrink-0 ${
              showSOS
                ? "bg-rose-950/80 text-rose-300 border-rose-600 font-bold"
                : "bg-slate-950 text-slate-500 border-slate-800"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>SOS Alerts ({activeEmergencies.length})</span>
          </button>

          <button
            onClick={() => setShowCameras(!showCameras)}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 shrink-0 ${
              showCameras
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-600 font-bold"
                : "bg-slate-950 text-slate-500 border-slate-800"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>CCTV Mesh ({cameras.length})</span>
          </button>

          <button
            onClick={() => setShowSecurity(!showSecurity)}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 shrink-0 ${
              showSecurity
                ? "bg-indigo-950/80 text-indigo-300 border-indigo-600 font-bold"
                : "bg-slate-950 text-slate-500 border-slate-800"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Security HQ</span>
          </button>

          <button
            onClick={() => setShowMedical(!showMedical)}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 shrink-0 ${
              showMedical
                ? "bg-emerald-950/80 text-emerald-300 border-emerald-600 font-bold"
                : "bg-slate-950 text-slate-500 border-slate-800"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Medical Center</span>
          </button>

          <button
            onClick={() => setShowSafeZones(!showSafeZones)}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 shrink-0 ${
              showSafeZones
                ? "bg-emerald-950/80 text-emerald-300 border-emerald-600 font-bold"
                : "bg-slate-950 text-slate-500 border-slate-800"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Safe Zones</span>
          </button>

          <button
            onClick={() => setShowFirePoints(!showFirePoints)}
            className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 shrink-0 ${
              showFirePoints
                ? "bg-orange-950/80 text-orange-300 border-orange-600 font-bold"
                : "bg-slate-950 text-slate-500 border-slate-800"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Fire Hydrants</span>
          </button>
        </div>
      </div>

      {/* Main Map Viewport */}
      <div className="relative w-full aspect-[16/10] min-h-[500px] max-h-[680px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-60" />

        {/* SVG Campus Architectural Layout */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1000 625">
          <defs>
            <linearGradient id="roadGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="lawnGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#064e3b" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#022c22" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* Perimeter Boundary Fence */}
          <rect
            x="30"
            y="30"
            width="940"
            height="565"
            rx="20"
            fill="none"
            stroke="#334155"
            strokeWidth="3"
            strokeDasharray="12,6"
          />

          {/* Main Road Network */}
          <path
            d="M 180 600 L 180 150 L 800 150 L 800 500 L 180 500"
            fill="none"
            stroke="#1e293b"
            strokeWidth="28"
            strokeLinecap="round"
          />
          <path
            d="M 180 600 L 180 150 L 800 150 L 800 500 L 180 500"
            fill="none"
            stroke="#475569"
            strokeWidth="2"
            strokeDasharray="10,10"
          />

          {/* Central Academic Quad Lawn */}
          <rect
            x="360"
            y="280"
            width="280"
            height="180"
            rx="16"
            fill="url(#lawnGrad)"
            stroke="#059669"
            strokeWidth="1.5"
            strokeDasharray="6,4"
          />
          <text x="500" y="375" fill="#10b981" fontSize="12" fontFamily="monospace" textAnchor="middle" opacity="0.6">
            CENTRAL LAWN & SAFE ZONE ALPHA
          </text>

          {/* Building Outlines */}
          {/* Main Gate A1 */}
          <rect x="130" y="470" width="100" height="90" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="180" y="520" fill="#94a3b8" fontSize="10" fontFamily="monospace" textAnchor="middle">MAIN GATE ALPHA</text>

          {/* Science & Robotics Block */}
          <rect x="360" y="100" width="140" height="90" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="430" y="145" fill="#94a3b8" fontSize="10" fontFamily="monospace" textAnchor="middle">ROBOTICS & TECH</text>

          {/* Central Library */}
          <rect x="460" y="420" width="130" height="80" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="525" y="465" fill="#94a3b8" fontSize="10" fontFamily="monospace" textAnchor="middle">CENTRAL LIBRARY</text>

          {/* IT Server Core */}
          <rect x="620" y="120" width="120" height="80" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="680" y="165" fill="#94a3b8" fontSize="10" fontFamily="monospace" textAnchor="middle">SERVER & IT CORE</text>

          {/* Sports Complex Pavilion */}
          <rect x="760" y="420" width="160" height="130" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="840" y="490" fill="#94a3b8" fontSize="10" fontFamily="monospace" textAnchor="middle">SPORTS ARENA</text>
        </svg>

        {/* 1. CCTV Camera Pins */}
        {showCameras &&
          cameras.map((cam) => (
            <button
              key={cam.id}
              onClick={() => setSelectedPin({ type: "CAMERA", data: cam })}
              style={{ left: `${cam.mapCoordinates.x}%`, top: `${cam.mapCoordinates.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 p-1.5 rounded-full bg-slate-900 border-2 border-cyan-400 text-cyan-400 hover:scale-125 transition-all shadow-[0_0_12px_rgba(34,211,238,0.5)] z-20 group"
              title={`${cam.id}: ${cam.name}`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-700 text-[9px] font-mono text-cyan-300 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                {cam.id}
              </span>
            </button>
          ))}

        {/* 2. Active Incident Pins */}
        {showIncidents &&
          activeIncidents.map((inc) => {
            const coords = inc.campusCoordinates || { x: 50, y: 50 };
            return (
              <button
                key={inc.id}
                onClick={() => setSelectedPin({ type: "INCIDENT", data: inc })}
                style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 p-2 rounded-full bg-amber-950 border-2 border-amber-400 text-amber-300 hover:scale-125 transition-all shadow-[0_0_16px_rgba(245,158,11,0.6)] z-25 group"
              >
                <AlertTriangle className="w-4 h-4 animate-bounce" />
                <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 px-2 py-0.5 rounded bg-amber-950 border border-amber-500 text-[10px] font-mono text-amber-200 font-bold whitespace-nowrap shadow-lg z-30">
                  #{inc.id} ({inc.category})
                </span>
              </button>
            );
          })}

        {/* 3. Live SOS Emergency Pins */}
        {showSOS &&
          activeEmergencies.map((sos) => (
            <button
              key={sos.id}
              onClick={() => setSelectedPin({ type: "SOS", data: sos })}
              style={{ left: `${sos.location.coordinates.x}%`, top: `${sos.location.coordinates.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-full bg-rose-600 border-2 border-white text-white hover:scale-125 transition-all shadow-[0_0_24px_rgba(244,63,94,0.9)] z-30 group"
            >
              {/* Radar pulse effect */}
              <span className="absolute inset-0 rounded-full bg-rose-500 animate-ping opacity-75"></span>
              <ShieldAlert className="w-5 h-5 relative z-10 animate-pulse" />
              <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2.5 py-0.5 rounded bg-rose-950 border border-rose-400 text-[10px] font-mono text-rose-100 font-bold whitespace-nowrap shadow-xl z-30">
                🚨 SOS #{sos.id}: {sos.userName}
              </span>
            </button>
          ))}

        {/* 4. Safety Map Features (Security, Medical, Fire, Safe Zones) */}
        {mapFeatures.map((feat) => {
          let isVisible = false;
          let icon = <MapPin className="w-3.5 h-3.5" />;
          let colorClass = "border-slate-500 text-slate-400 bg-slate-900";

          if (feat.type === "SECURITY_OFFICE" && showSecurity) {
            isVisible = true;
            icon = <ShieldAlert className="w-3.5 h-3.5" />;
            colorClass = "border-indigo-400 text-indigo-400 bg-indigo-950";
          } else if (feat.type === "MEDICAL_CENTER" && showMedical) {
            isVisible = true;
            icon = <Activity className="w-3.5 h-3.5" />;
            colorClass = "border-emerald-400 text-emerald-400 bg-emerald-950";
          } else if (feat.type === "SAFE_ZONE" && showSafeZones) {
            isVisible = true;
            icon = <CheckCircle2 className="w-3.5 h-3.5" />;
            colorClass = "border-emerald-400 text-emerald-300 bg-emerald-950";
          } else if (feat.type === "FIRE_POINT" && showFirePoints) {
            isVisible = true;
            icon = <Flame className="w-3.5 h-3.5" />;
            colorClass = "border-orange-500 text-orange-400 bg-orange-950";
          } else if (feat.type === "EMERGENCY_PHONE") {
            isVisible = true;
            icon = <PhoneCall className="w-3.5 h-3.5" />;
            colorClass = "border-sky-400 text-sky-400 bg-sky-950";
          }

          if (!isVisible) return null;

          return (
            <button
              key={feat.id}
              onClick={() => setSelectedPin({ type: "FEATURE", data: feat })}
              style={{ left: `${feat.coordinates.x}%`, top: `${feat.coordinates.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 p-1.5 rounded-full border-2 ${colorClass} hover:scale-125 transition-all shadow-md z-15 group`}
            >
              {icon}
              <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-700 text-[9px] font-mono text-slate-300 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                {feat.name}
              </span>
            </button>
          );
        })}

        {/* Selected Item Detail Popover Card */}
        {selectedPin && (
          <div className="absolute bottom-4 right-4 z-40 w-80 bg-slate-900/95 border border-slate-700 rounded-xl p-4 shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-3 space-y-2.5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase">
                  {selectedPin.type}: {selectedPin.data.name || selectedPin.data.title || selectedPin.data.id}
                </span>
                <h4 className="text-xs font-bold text-white font-mono">
                  {selectedPin.data.location || selectedPin.data.locationName || selectedPin.data.locationDescription}
                </h4>
              </div>
              <button
                onClick={() => setSelectedPin(null)}
                className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 font-sans line-clamp-2">
              {selectedPin.data.description || selectedPin.data.details || selectedPin.data.unauthorizedReason || "Operational feature"}
            </p>

            {/* Context Actions */}
            {selectedPin.type === "CAMERA" && onSelectCamera && (
              <button
                onClick={() => onSelectCamera(selectedPin.data.id)}
                className="w-full py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold"
              >
                View Live Camera Feed ({selectedPin.data.id})
              </button>
            )}

            {selectedPin.type === "INCIDENT" && onSelectIncident && (
              <button
                onClick={() => onSelectIncident(selectedPin.data)}
                className="w-full py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-mono font-bold"
              >
                Inspect Incident Case Details
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
