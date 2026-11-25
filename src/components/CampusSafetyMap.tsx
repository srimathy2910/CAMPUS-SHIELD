import React, { useState } from "react";
import {
  MapPin,
  ShieldAlert,
  AlertTriangle,
  Camera,
  Flame,
  CheckCircle2,
  PhoneCall,
  Activity,
  X,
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
  const [showIncidents, setShowIncidents] = useState(true);
  const [showSOS, setShowSOS] = useState(true);
  const [showCameras, setShowCameras] = useState(true);
  const [showSecurity, setShowSecurity] = useState(true);
  const [showMedical, setShowMedical] = useState(true);
  const [showSafeZones, setShowSafeZones] = useState(true);
  const [showFirePoints, setShowFirePoints] = useState(true);

  const [selectedPin, setSelectedPin] = useState<{
    type: "INCIDENT" | "SOS" | "CAMERA" | "FEATURE";
    data: any;
  } | null>(null);

  const activeEmergencies = emergencies.filter((e) => e.status !== "RESOLVED");
  const activeIncidents = incidents.filter((i) => i.status !== "RESOLVED");

  return (
    <div className="space-y-6">
      {/* Map Control Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>INTERACTIVE CAMPUS SAFETY & TOPOLOGY MAP</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-sans">
              Spatial oversight of campus emergencies, CCTV sensor nodes, medical posts, and safe zones.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-500 dark:text-slate-400">COORDINATE GRID:</span>
            <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-slate-950 border border-blue-200 dark:border-slate-800 text-blue-700 dark:text-blue-400 font-bold">
              100x100 MESH
            </span>
          </div>
        </div>

        {/* Layer Toggles */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono">
          <span className="text-slate-500 text-[11px] shrink-0 font-bold mr-1">LAYERS:</span>

          <button
            onClick={() => setShowIncidents(!showIncidents)}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showIncidents
                ? "bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-400 dark:border-amber-600 font-bold"
                : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Incidents ({activeIncidents.length})</span>
          </button>

          <button
            onClick={() => setShowSOS(!showSOS)}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showSOS
                ? "bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-400 dark:border-rose-600 font-bold"
                : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>SOS Alerts ({activeEmergencies.length})</span>
          </button>

          <button
            onClick={() => setShowCameras(!showCameras)}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showCameras
                ? "bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border-blue-400 dark:border-blue-600 font-bold"
                : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>CCTV Mesh ({cameras.length})</span>
          </button>

          <button
            onClick={() => setShowSecurity(!showSecurity)}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showSecurity
                ? "bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border-blue-400 dark:border-blue-600 font-bold"
                : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Security HQ</span>
          </button>

          <button
            onClick={() => setShowMedical(!showMedical)}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showMedical
                ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-600 font-bold"
                : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Medical Center</span>
          </button>

          <button
            onClick={() => setShowSafeZones(!showSafeZones)}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showSafeZones
                ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-600 font-bold"
                : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Safe Zones</span>
          </button>

          <button
            onClick={() => setShowFirePoints(!showFirePoints)}
            className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
              showFirePoints
                ? "bg-orange-100 dark:bg-orange-950/80 text-orange-800 dark:text-orange-300 border-orange-400 dark:border-orange-600 font-bold"
                : "bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-800"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Fire Hydrants</span>
          </button>
        </div>
      </div>

      {/* Main Map Viewport */}
      <div className="relative w-full aspect-[16/10] min-h-[480px] max-h-[660px] bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-md">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-70" />

        {/* SVG Campus Architectural Layout */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1000 625">
          {/* Perimeter Boundary Fence */}
          <rect
            x="30"
            y="30"
            width="940"
            height="565"
            rx="20"
            fill="none"
            className="stroke-blue-300 dark:stroke-slate-700"
            strokeWidth="3"
            strokeDasharray="12,6"
          />

          {/* Main Road Network */}
          <path
            d="M 180 600 L 180 150 L 800 150 L 800 500 L 180 500"
            fill="none"
            className="stroke-slate-300/80 dark:stroke-slate-800"
            strokeWidth="28"
            strokeLinecap="round"
          />
          <path
            d="M 180 600 L 180 150 L 800 150 L 800 500 L 180 500"
            fill="none"
            className="stroke-blue-400/70 dark:stroke-slate-600"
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
            className="fill-emerald-500/15 dark:fill-emerald-950/35 stroke-emerald-600"
            strokeWidth="1.5"
            strokeDasharray="6,4"
          />
          <text
            x="500"
            y="375"
            className="fill-emerald-700 dark:fill-emerald-400"
            fontSize="12"
            fontFamily="monospace"
            textAnchor="middle"
            opacity="0.85"
          >
            CENTRAL LAWN & SAFE ZONE ALPHA
          </text>

          {/* Buildings */}
          <rect x="130" y="470" width="100" height="90" rx="8" className="fill-white dark:fill-slate-900 stroke-blue-300 dark:stroke-slate-600" strokeWidth="1.5" />
          <text x="180" y="520" className="fill-slate-700 dark:fill-slate-300" fontSize="10" fontFamily="monospace" textAnchor="middle">MAIN GATE ALPHA</text>

          <rect x="360" y="100" width="140" height="90" rx="8" className="fill-white dark:fill-slate-900 stroke-blue-300 dark:stroke-slate-600" strokeWidth="1.5" />
          <text x="430" y="145" className="fill-slate-700 dark:fill-slate-300" fontSize="10" fontFamily="monospace" textAnchor="middle">ROBOTICS & TECH</text>

          <rect x="460" y="420" width="130" height="80" rx="8" className="fill-white dark:fill-slate-900 stroke-blue-300 dark:stroke-slate-600" strokeWidth="1.5" />
          <text x="525" y="465" className="fill-slate-700 dark:fill-slate-300" fontSize="10" fontFamily="monospace" textAnchor="middle">CENTRAL LIBRARY</text>

          <rect x="620" y="120" width="120" height="80" rx="8" className="fill-white dark:fill-slate-900 stroke-blue-300 dark:stroke-slate-600" strokeWidth="1.5" />
          <text x="680" y="165" className="fill-slate-700 dark:fill-slate-300" fontSize="10" fontFamily="monospace" textAnchor="middle">SERVER & IT CORE</text>

          <rect x="760" y="420" width="160" height="130" rx="8" className="fill-white dark:fill-slate-900 stroke-blue-300 dark:stroke-slate-600" strokeWidth="1.5" />
          <text x="840" y="490" className="fill-slate-700 dark:fill-slate-300" fontSize="10" fontFamily="monospace" textAnchor="middle">SPORTS ARENA</text>
        </svg>

        {/* 1. CCTV Camera Pins */}
        {showCameras &&
          cameras.map((cam) => (
            <button
              key={cam.id}
              onClick={() => setSelectedPin({ type: "CAMERA", data: cam })}
              style={{ left: `${cam.mapCoordinates.x}%`, top: `${cam.mapCoordinates.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white dark:bg-slate-900 border-2 border-blue-600 dark:border-blue-400 text-blue-600 dark:text-blue-400 hover:scale-125 transition-transform shadow-md z-20 group cursor-pointer"
              title={`${cam.id}: ${cam.name}`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 px-1.5 py-0.5 rounded bg-slate-900 text-[9px] font-mono text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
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
                className="absolute -translate-x-1/2 -translate-y-1/2 p-2 rounded-full bg-amber-100 dark:bg-amber-950 border-2 border-amber-500 text-amber-700 dark:text-amber-300 hover:scale-125 transition-transform shadow-md z-25 group cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4" />
                <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 px-2 py-0.5 rounded bg-amber-950 border border-amber-500 text-[10px] font-mono text-amber-100 font-bold whitespace-nowrap shadow-lg z-30">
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
              className="absolute -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-full bg-rose-600 border-2 border-white text-white hover:scale-125 transition-transform shadow-lg z-30 group cursor-pointer"
            >
              <ShieldAlert className="w-5 h-5 relative z-10" />
              <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2.5 py-0.5 rounded bg-rose-950 border border-rose-400 text-[10px] font-mono text-rose-100 font-bold whitespace-nowrap shadow-xl z-30">
                SOS #{sos.id}: {sos.userName}
              </span>
            </button>
          ))}

        {/* 4. Safety Map Features */}
        {mapFeatures.map((feat) => {
          let isVisible = false;
          let icon = <MapPin className="w-3.5 h-3.5" />;
          let colorClass = "border-slate-400 text-slate-700 bg-white dark:text-slate-300 dark:bg-slate-900";

          if (feat.type === "SECURITY_OFFICE" && showSecurity) {
            isVisible = true;
            icon = <ShieldAlert className="w-3.5 h-3.5" />;
            colorClass = "border-blue-600 text-blue-700 bg-blue-50 dark:text-blue-300 dark:bg-blue-950";
          } else if (feat.type === "MEDICAL_CENTER" && showMedical) {
            isVisible = true;
            icon = <Activity className="w-3.5 h-3.5" />;
            colorClass = "border-emerald-600 text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950";
          } else if (feat.type === "SAFE_ZONE" && showSafeZones) {
            isVisible = true;
            icon = <CheckCircle2 className="w-3.5 h-3.5" />;
            colorClass = "border-emerald-600 text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950";
          } else if (feat.type === "FIRE_POINT" && showFirePoints) {
            isVisible = true;
            icon = <Flame className="w-3.5 h-3.5" />;
            colorClass = "border-orange-500 text-orange-700 bg-orange-50 dark:text-orange-400 dark:bg-orange-950";
          } else if (feat.type === "EMERGENCY_PHONE") {
            isVisible = true;
            icon = <PhoneCall className="w-3.5 h-3.5" />;
            colorClass = "border-blue-500 text-blue-700 bg-blue-50 dark:text-sky-400 dark:bg-sky-950";
          }

          if (!isVisible) return null;

          return (
            <button
              key={feat.id}
              onClick={() => setSelectedPin({ type: "FEATURE", data: feat })}
              style={{ left: `${feat.coordinates.x}%`, top: `${feat.coordinates.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 p-1.5 rounded-full border-2 ${colorClass} hover:scale-125 transition-transform shadow-sm z-15 group cursor-pointer`}
            >
              {icon}
              <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 px-1.5 py-0.5 rounded bg-slate-900 text-[9px] font-mono text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                {feat.name}
              </span>
            </button>
          );
        })}

        {/* Selected Item Detail Popover Card */}
        {selectedPin && (
          <div className="absolute bottom-4 right-4 z-40 w-80 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xl backdrop-blur-md space-y-2.5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-blue-700 dark:text-blue-400 uppercase">
                  {selectedPin.type}: {selectedPin.data.name || selectedPin.data.title || selectedPin.data.id}
                </span>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                  {selectedPin.data.location || selectedPin.data.locationName || selectedPin.data.locationDescription}
                </h4>
              </div>
              <button
                onClick={() => setSelectedPin(null)}
                className="p-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 font-sans line-clamp-2">
              {selectedPin.data.description || selectedPin.data.details || selectedPin.data.unauthorizedReason || "Campus safety infrastructure node"}
            </p>

            {selectedPin.type === "CAMERA" && onSelectCamera && (
              <button
                onClick={() => onSelectCamera(selectedPin.data.id)}
                className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-mono font-bold cursor-pointer"
              >
                View Live Camera Feed ({selectedPin.data.id})
              </button>
            )}

            {selectedPin.type === "INCIDENT" && onSelectIncident && (
              <button
                onClick={() => onSelectIncident(selectedPin.data)}
                className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold cursor-pointer"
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
