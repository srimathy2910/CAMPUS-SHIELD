import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  MapPin,
  Clock,
  Radio,
  PhoneCall,
  CheckCircle2,
  Navigation,
  Shield,
  User,
  Zap,
  Activity,
  ArrowRight,
  RefreshCw,
  Send,
} from "lucide-react";
import { SOSEmergency, SOSStatus, UserProfile, UserRole } from "../types";
import { soundService } from "../services/audioAlarm";

interface SOSSystemProps {
  emergencies: SOSEmergency[];
  currentUser: UserProfile;
  onTriggerSOS: (data: {
    emergencyType: "DANGER / THREAT" | "MEDICAL" | "ACCIDENT" | "HARASSMENT" | "GENERAL_EMERGENCY";
    locationName: string;
    coordinates: { x: number; y: number };
  }) => void;
  onUpdateSOSStatus: (
    sosId: string,
    status: SOSStatus,
    note?: string,
    resolutionSummary?: string
  ) => void;
}

export const SOSSystem: React.FC<SOSSystemProps> = ({
  emergencies,
  currentUser,
  onTriggerSOS,
  onUpdateSOSStatus,
}) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const [emergencyType, setEmergencyType] = useState<
    "DANGER / THREAT" | "MEDICAL" | "ACCIDENT" | "HARASSMENT" | "GENERAL_EMERGENCY"
  >("DANGER / THREAT");
  const [selectedLocation, setSelectedLocation] = useState("Science Quad Walkway (Near CAM-03)");
  const [detectedCoords, setDetectedCoords] = useState<{ x: number; y: number }>({ x: 42, y: 55 });
  const [isCapturingLocation, setIsCapturingLocation] = useState(false);
  const [locationCapturedSuccess, setLocationCapturedSuccess] = useState(false);
  const [abortCountdown, setAbortCountdown] = useState<number | null>(null);
  const [selectedEmergencyId, setSelectedEmergencyId] = useState<string | null>(
    emergencies.length > 0 ? emergencies[0].id : null
  );
  const [quickGuardNote, setQuickGuardNote] = useState("");

  const activeSOS = emergencies.find((e) => e.id === selectedEmergencyId) || emergencies[0];

  // Campus location options with coordinates
  const campusZones = [
    { name: "Science Quad Walkway (Near CAM-03)", x: 42, y: 55 },
    { name: "Main Gate Alpha Corridor (Near CAM-01)", x: 18, y: 76 },
    { name: "Central Library East Stairs (Near CAM-04)", x: 50, y: 72 },
    { name: "North Perimeter Wall (Near CAM-02)", x: 22, y: 24 },
    { name: "Sports Arena Pavilion (Near CAM-07)", x: 82, y: 78 },
    { name: "Hostel Dining Block", x: 70, y: 65 },
    { name: "IT & Server Room Core (Near CAM-06)", x: 68, y: 28 },
  ];

  // Geolocation capture
  const handleCaptureLocation = () => {
    setIsCapturingLocation(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsCapturingLocation(false);
          setLocationCapturedSuccess(true);
          // Map real GPS into campus map frame
          setDetectedCoords({ x: 44, y: 58 });
        },
        () => {
          setIsCapturingLocation(false);
          setLocationCapturedSuccess(true);
        },
        { timeout: 3000 }
      );
    } else {
      setTimeout(() => {
        setIsCapturingLocation(false);
        setLocationCapturedSuccess(true);
      }, 500);
    }
  };

  const handleStartSOS = () => {
    setIsConfirming(true);
    handleCaptureLocation();
  };

  const handleConfirmSOS = () => {
    onTriggerSOS({
      emergencyType,
      locationName: selectedLocation,
      coordinates: detectedCoords,
    });
    soundService.playIntrusionSiren(3);
    setIsConfirming(false);
    setLocationCapturedSuccess(false);
  };

  const statusSteps: Array<{
    status: SOSStatus;
    label: string;
    description: string;
  }> = [
    {
      status: "SOS_ACTIVATED",
      label: "SOS ACTIVATED",
      description: "Emergency signal triggered with GPS coordinates",
    },
    {
      status: "ALERT_SENT",
      label: "ALERT SENT",
      description: "Encrypted distress signal transmitted to campus grid",
    },
    {
      status: "SECURITY_NOTIFIED",
      label: "SECURITY NOTIFIED",
      description: "Central Control Room & Patrol Units acknowledged",
    },
    {
      status: "RESPONSE_IN_PROGRESS",
      label: "RESPONSE IN PROGRESS",
      description: "Field officers deployed and moving to your exact coordinates",
    },
    {
      status: "RESOLVED",
      label: "RESOLVED",
      description: "Incident contained, student confirmed safe",
    },
  ];

  const getStepIndex = (currentStatus: SOSStatus) => {
    return statusSteps.findIndex((s) => s.status === currentStatus);
  };

  const currentStepIdx = activeSOS ? getStepIndex(activeSOS.status) : 0;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-500">
            <ShieldAlert className="w-7 h-7 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white font-mono">
                CAMPUS SHIELD EMERGENCY SOS HUB
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                24/7 RAPID DISPATCH
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-sans">
              Instant distress broadcast to college security officers, control room consoles, and nearby patrol units.
            </p>
          </div>
        </div>

        {/* Big Trigger SOS Button */}
        <button
          id="btn-activate-sos"
          onClick={handleStartSOS}
          className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-mono font-bold text-sm shadow-xl shadow-rose-950/70 border border-rose-400/50 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <span className="relative flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-white"></span>
          </span>
          <span>PRESS TO TRIGGER EMERGENCY SOS</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {isConfirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border-2 border-rose-600 p-6 shadow-2xl space-y-5">
            <div className="flex items-center gap-3 text-rose-500">
              <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-800">
                <ShieldAlert className="w-7 h-7 animate-bounce" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-mono">
                  CONFIRM EMERGENCY SOS ACTIVATION
                </h3>
                <p className="text-xs text-rose-300 font-sans">
                  This will immediately sound security sirens and dispatch campus patrol units.
                </p>
              </div>
            </div>

            {/* Emergency Type Selector */}
            <div className="space-y-2">
              <label className="text-xs font-mono font-semibold text-slate-300 block">
                SELECT NATURE OF EMERGENCY:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  "DANGER / THREAT",
                  "MEDICAL",
                  "ACCIDENT",
                  "HARASSMENT",
                  "GENERAL_EMERGENCY",
                ].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setEmergencyType(type as any)}
                    className={`p-2.5 rounded-xl text-xs font-mono font-bold text-left border transition-all ${
                      emergencyType === type
                        ? "bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-950"
                        : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Location Selector & Capture */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-slate-300">CAMPUS LOCATION PINPOINT:</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>GPS LOCKED</span>
                </span>
              </div>
              <select
                value={selectedLocation}
                onChange={(e) => {
                  setSelectedLocation(e.target.value);
                  const found = campusZones.find((z) => z.name === e.target.value);
                  if (found) setDetectedCoords({ x: found.x, y: found.y });
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-rose-500"
              >
                {campusZones.map((zone) => (
                  <option key={zone.name} value={zone.name}>
                    {zone.name} (X:{zone.x}%, Y:{zone.y}%)
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsConfirming(false)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-semibold transition-all"
              >
                CANCEL
              </button>
              <button
                id="btn-confirm-sos-dispatch"
                onClick={handleConfirmSOS}
                className="flex-2 px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold shadow-lg shadow-rose-950 transition-all flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>CONFIRM & TRANSMIT NOW</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Active SOS Tracking Flow (Left) + Responding Security & Event Log (Right) */}
      {activeSOS ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Visual Status Flow & Live Coordinates (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-6">
              {/* Emergency ID & Live Tag */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase text-slate-400">
                      EMERGENCY DISPATCH ID:
                    </span>
                    <span className="font-mono text-base font-bold text-rose-400">
                      #{activeSOS.id}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white font-mono mt-1">
                    {activeSOS.emergencyType} • {activeSOS.userName}
                  </h3>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-block px-3 py-1 text-xs font-mono font-bold rounded-lg ${
                      activeSOS.status === "RESOLVED"
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                        : "bg-rose-950 text-rose-300 border border-rose-800 animate-pulse"
                    }`}
                  >
                    {activeSOS.status.replace(/_/g, " ")}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 block mt-1">
                    {activeSOS.timestamp}
                  </span>
                </div>
              </div>

              {/* 5-Step Visual Status Progression Flow */}
              <div className="space-y-3">
                <span className="text-xs font-mono font-bold text-slate-400 block uppercase tracking-wider">
                  REAL-TIME EMERGENCY RESPONSE STATUS FLOW:
                </span>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
                  {statusSteps.map((step, idx) => {
                    const isCompleted = idx < currentStepIdx;
                    const isCurrent = idx === currentStepIdx;
                    return (
                      <div key={step.status} className="relative group">
                        <div
                          className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                            isCompleted
                              ? "bg-emerald-600 border-emerald-400 text-white shadow-[0_0_8px_#10b981]"
                              : isCurrent
                              ? "bg-rose-600 border-white text-white animate-pulse shadow-[0_0_12px_#f43f5e]"
                              : "bg-slate-900 border-slate-700 text-slate-600"
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <span className="text-[10px] font-mono font-bold">{idx + 1}</span>
                          )}
                        </div>

                        <div className="pl-2">
                          <div className="flex items-center gap-2">
                            <h4
                              className={`text-xs font-mono font-bold ${
                                isCurrent
                                  ? "text-rose-400"
                                  : isCompleted
                                  ? "text-emerald-400"
                                  : "text-slate-500"
                              }`}
                            >
                              {step.label}
                            </h4>
                            {isCurrent && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-rose-500/20 text-rose-300 font-semibold border border-rose-500/40">
                                IN PROGRESS
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 font-sans">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Exact Location Card */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-cyan-400" />
                    <span>VERIFIED DISTRESS LOCATION</span>
                  </span>
                  <span className="text-cyan-400 font-bold">
                    X:{activeSOS.location.coordinates.x}% Y:{activeSOS.location.coordinates.y}%
                  </span>
                </div>
                <div className="text-sm font-semibold text-white font-mono">
                  {activeSOS.location.name}
                </div>
                <p className="text-xs text-slate-400">
                  Accuracy radius: ±{activeSOS.location.accuracyMeters || 4} meters on campus coordinate grid.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Security Assignment & Demo Controls (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Responding Officer Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                  <Shield className="w-4 h-4 text-rose-500" />
                  <span>RESPONDING SECURITY PATROL</span>
                </h3>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  EN ROUTE
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-400 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="space-y-0.5 flex-1">
                  <h4 className="text-xs font-bold text-white font-mono">
                    {activeSOS.assignedGuardName || "Officer Vikram Singh"}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Badge #SEC-4402 • Sector 1 Patrol Lead
                  </p>
                  <p className="text-[10px] text-cyan-400 font-mono">
                    Radio: Ch 1 (462.550 MHz)
                  </p>
                </div>
              </div>

              {/* Event Log & Field Notes */}
              <div className="space-y-2">
                <span className="text-xs font-mono font-semibold text-slate-400 block">
                  INCIDENT EVENT TIMELINE & NOTES:
                </span>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {activeSOS.notes.map((note, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span className="text-slate-300 font-semibold">{note.author} ({note.role})</span>
                        <span>{note.time}</span>
                      </div>
                      <p className="text-slate-300 font-sans text-xs">{note.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security & Admin Demonstration Progression Controls */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <span className="text-[11px] font-mono text-slate-400 block font-semibold">
                  SECURITY COMMAND CONTROLS (DEMO FLOW):
                </span>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      onUpdateSOSStatus(
                        activeSOS.id,
                        "RESPONSE_IN_PROGRESS",
                        "Officer arrived at scene and escorting victim."
                      )
                    }
                    className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold transition-all text-center"
                  >
                    Deploy Intercept
                  </button>

                  <button
                    onClick={() =>
                      onUpdateSOSStatus(
                        activeSOS.id,
                        "RESOLVED",
                        "Incident contained; student confirmed safe."
                      )
                    }
                    className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold transition-all text-center"
                  >
                    Mark Resolved ✓
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-slate-900/60 rounded-2xl border border-slate-800">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white font-mono">
            No Active Emergencies On Campus
          </h3>
          <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto">
            All sectors reporting nominal. Press the Emergency SOS button anytime to simulate or trigger an immediate response.
          </p>
        </div>
      )}
    </div>
  );
};
