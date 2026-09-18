import React, { useState } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  UserX,
  MapPin,
  Camera,
  Radio,
  Lock,
  Unlock,
  CheckCircle2,
  Clock,
  Send,
  Zap,
  Maximize2,
  Bell,
  Eye,
  Navigation,
  Sparkles,
  Download,
  Fingerprint,
} from "lucide-react";
import { IntrusionIncident, CCTVCamera } from "../types";
import { soundService } from "../services/audioAlarm";

interface PersonalDashboardProps {
  incident: IntrusionIncident | null;
  cameras: CCTVCamera[];
  onAcknowledgeAlert: () => void;
  onTriggerLockdown: () => void;
  onDispatchQuickResponse: (customNote?: string) => void;
  onTriggerCameraSiren: (cameraId: string) => void;
  onSelectCamera: (cameraId: string) => void;
  onSwitchToTracking: () => void;
}

export const PersonalDashboard: React.FC<PersonalDashboardProps> = ({
  incident,
  cameras,
  onAcknowledgeAlert,
  onTriggerLockdown,
  onDispatchQuickResponse,
  onTriggerCameraSiren,
  onSelectCamera,
  onSwitchToTracking,
}) => {
  const [quickNote, setQuickNote] = useState("");
  const [isPhotoZoomed, setIsPhotoZoomed] = useState(false);
  const [sirenActive, setSirenActive] = useState(false);
  const [activeFeedTab, setActiveFeedTab] = useState<"locked" | "upcoming" | "origin">("locked");

  if (!incident) {
    return (
      <div className="p-8 text-center bg-slate-900/60 rounded-2xl border border-slate-800 my-6">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-white font-mono">College Campus Security Perimeter Secure</h3>
        <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto font-sans">
          No unauthorized persons currently detected across the 7 college CCTV camera sectors.
          All automated tracking nodes and facial recognition databases report 100% nominal status.
        </p>
      </div>
    );
  }

  const currentCam = cameras.find((c) => c.id === incident.target.currentCameraId) || incident.currentCamera;
  const originCam = cameras.find((c) => c.id === incident.target.firstCameraId) || incident.originCamera;

  // Next camera in path
  const upcomingCandidates = currentCam.connectedCameraIds
    .map((id) => cameras.find((c) => c.id === id))
    .filter(Boolean) as CCTVCamera[];
  const upcomingCam = upcomingCandidates[0] || cameras[2];

  // Pick feed to display
  const activeDisplayedCam =
    activeFeedTab === "locked" ? currentCam : activeFeedTab === "upcoming" ? upcomingCam : originCam;

  const handleSiren = () => {
    setSirenActive(true);
    soundService.playIntrusionSiren(3);
    onTriggerCameraSiren(currentCam.id);
    setTimeout(() => setSirenActive(false), 3000);
  };

  const handleSendDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    onDispatchQuickResponse(quickNote || undefined);
    setQuickNote("");
  };

  const handleDownloadDossier = () => {
    const text = `COLLEGE SECURITY COMMAND DOSSIER
Incident ID: ${incident.id}
Timestamp: ${incident.timestamp}
Suspect Code: ${incident.target.codeName}
Threat Level: ${incident.target.threatLevel}
Breach Reason: ${incident.target.unauthorizedReason}
Current Camera: ${currentCam.id} (${currentCam.name})
Location: ${currentCam.locationDescription}
Apparel: ${incident.target.apparel}
Posture: ${incident.target.posture}
Biometric Status: ${incident.target.faceRecognitionStatus || "UNRECOGNIZED"}
Confidence: ${incident.target.facialMatchConfidence || 12.4}%
Trajectory Steps: ${incident.trajectory.map(s => `${s.cameraId} (${s.timestamp})`).join(" -> ")}`;

    const element = document.createElement("a");
    const file = new Blob([text], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `Suspect_Dossier_${incident.target.id}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      {/* Alert Header Ribbon */}
      <div
        id="personal-dashboard-alert-banner"
        className={`p-4 rounded-2xl border transition-all shadow-2xl ${
          incident.target.threatLevel === "CRITICAL"
            ? "bg-rose-950/80 border-rose-600/80 text-rose-200"
            : "bg-red-950/60 border-red-700/60 text-red-200"
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-600/30 border border-rose-500 text-rose-400 shrink-0">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-white text-sm">
                  PERSONAL SECURITY ALERT #{incident.id}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-rose-600 text-white tracking-wider">
                  THREAT: {incident.target.threatLevel}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-900 text-slate-300 border border-slate-700">
                  {incident.target.status.replace("_", " ")}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-rose-900/80 text-rose-200 border border-rose-600 font-bold flex items-center gap-1">
                  <Fingerprint className="w-3 h-3" />
                  {incident.target.faceRecognitionStatus || "UNRECOGNIZED FACE"}
                </span>
              </div>
              <p className="text-xs text-rose-300/90 mt-0.5 font-sans">
                Unauthorized individual detected at <span className="font-mono font-bold text-white">{originCam.name}</span>. Real-time alert dispatched to your personal dashboard and college control room.
              </p>
            </div>
          </div>

          {/* Acknowledgement Status */}
          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            {incident.isAcknowledgedByPersonalDashboard ? (
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-950/80 border border-emerald-700/80 text-emerald-300 text-xs font-mono font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>ACKNOWLEDGED BY CHIEF</span>
              </div>
            ) : (
              <button
                id="btn-acknowledge-alert"
                onClick={onAcknowledgeAlert}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold font-mono transition-all shadow-md shadow-emerald-950/50 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>ACKNOWLEDGE ALERT</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Suspect Photo & Attributes (Left) + Relevant CCTV Feeds & Actions (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Suspect Capture Photo & Facial Recognition Data (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            {/* Photo Header */}
            <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-rose-500" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  CAPTURED PHOTO OF UNAUTHORIZED PERSON
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadDossier}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-mono transition-all"
                  title="Download Suspect Report"
                >
                  <Download className="w-3 h-3 text-cyan-400" />
                  <span>Dossier</span>
                </button>
                <button
                  onClick={() => setIsPhotoZoomed(!isPhotoZoomed)}
                  className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white"
                  title="Toggle Zoom"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Suspect Photo Viewport */}
            <div className="relative bg-black flex items-center justify-center overflow-hidden group">
              <img
                id="cctv-suspect-photo"
                src={incident.target.photoUrl}
                alt="Unauthorized person captured by college CCTV"
                className={`w-full object-cover transition-all duration-300 ${
                  isPhotoZoomed ? "max-h-[500px]" : "max-h-[340px]"
                }`}
              />

              {/* Facial Recognition Mesh Bounding Reticle */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="relative w-36 h-44 border-2 border-rose-500 rounded-xl shadow-[0_0_20px_rgba(244,63,94,0.4)]">
                  <div className="absolute -top-3 left-2 bg-rose-950 border border-rose-500 px-1.5 py-0.5 rounded text-[9px] font-mono text-rose-300 font-bold">
                    UNRECOGNIZED 12.4%
                  </div>
                  {/* Corner tags */}
                  <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-white"></div>
                  <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-white"></div>
                  <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-white"></div>
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-white"></div>
                </div>
              </div>

              {/* Camera Source Tag */}
              <div className="absolute bottom-3 left-3 pointer-events-none">
                <div className="bg-slate-950/90 border border-slate-700/80 px-2 py-0.5 rounded text-[10px] font-mono text-slate-200 flex items-center gap-1.5">
                  <Camera className="w-3 h-3 text-cyan-400" />
                  <span>SRC: {originCam.id} ({originCam.name})</span>
                </div>
              </div>

              {/* Biometric Status Tag */}
              <div className="absolute bottom-3 right-3 pointer-events-none">
                <div className="bg-rose-950/90 border border-rose-600 px-2 py-0.5 rounded text-[10px] font-mono text-rose-200 font-bold">
                  DATABASE MATCH: 0 / {cameras.length}
                </div>
              </div>
            </div>

            {/* Suspect Extracted Intelligence Details */}
            <div className="p-4 space-y-3 bg-slate-900/60">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    TARGET IDENTITY CLASSIFICATION
                  </div>
                  <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    <UserX className="w-4 h-4 text-rose-500" />
                    {incident.target.codeName}
                  </h4>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-rose-950/80 border border-rose-800 text-rose-300 font-semibold">
                  UNREGISTERED VISITOR
                </span>
              </div>

              {/* Breach Reason */}
              <div className="p-2.5 rounded-xl bg-rose-950/30 border border-rose-800/40 text-xs text-rose-200">
                <span className="font-semibold text-rose-400 font-mono mr-1">BREACH REASON:</span>
                {incident.target.unauthorizedReason}
              </div>

              {/* Traits Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">CLOTHING / APPAREL</span>
                  <span className="text-slate-200 font-sans">{incident.target.apparel}</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">PHYSICAL TRAITS</span>
                  <span className="text-slate-200 font-sans">{incident.target.physicalFeatures}</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">CARRIED ACCESSORIES</span>
                  <span className="text-slate-200 font-sans">{incident.target.accessories}</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">MOVEMENT & POSTURE</span>
                  <span className="text-slate-200 font-sans">{incident.target.posture}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Feeds from Relevant CCTV Cameras & Continuous Location (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          {/* Live Relevant CCTV Feeds Viewer */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            {/* Feed Selector Bar */}
            <div className="p-2 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  id="feed-tab-locked"
                  onClick={() => setActiveFeedTab("locked")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                    activeFeedTab === "locked"
                      ? "bg-rose-600 text-white shadow-md shadow-rose-950/50"
                      : "bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Locked Feed ({currentCam.id})</span>
                </button>
                <button
                  id="feed-tab-upcoming"
                  onClick={() => setActiveFeedTab("upcoming")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                    activeFeedTab === "upcoming"
                      ? "bg-sky-600 text-white shadow-md shadow-sky-950/50"
                      : "bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Upcoming ({upcomingCam.id})</span>
                </button>
                <button
                  id="feed-tab-origin"
                  onClick={() => setActiveFeedTab("origin")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                    activeFeedTab === "origin"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/50"
                      : "bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Breach ({originCam.id})</span>
                </button>
              </div>

              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 pr-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>24 FPS LIVE</span>
              </span>
            </div>

            {/* Live Feed Viewport */}
            <div className="relative bg-black flex items-center justify-center min-h-[260px] max-h-[300px] overflow-hidden">
              <img
                src={activeDisplayedCam.sampleImage}
                alt={`Live feed from ${activeDisplayedCam.name}`}
                className="w-full object-cover"
              />

              <div className="absolute top-3 left-3 bg-slate-950/90 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-white font-bold">
                {activeDisplayedCam.id}: {activeDisplayedCam.name}
              </div>

              <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300">
                ZONE: {activeDisplayedCam.zone} • {activeDisplayedCam.locationDescription}
              </div>
            </div>
          </div>

          {/* Continuous Real-Time Location of Unauthorized Individual */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  CONTINUOUS REAL-TIME LOCATION & DISPLACEMENT
                </span>
              </div>
              <button
                onClick={onSwitchToTracking}
                className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
              >
                <span>Automated Tracker View</span>
                <Navigation className="w-3 h-3" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-cyan-400">
                  {currentCam.id}: {currentCam.name}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {currentCam.zone}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-sans">{currentCam.locationDescription}</p>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-900 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-slate-500 block">CAMPUS COORDS</span>
                  <span className="text-slate-200 font-bold">X:{currentCam.mapCoordinates.x}% Y:{currentCam.mapCoordinates.y}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">TRAVERSED DISTANCE</span>
                  <span className="text-cyan-400 font-bold">{incident.trajectory.length * 38} meters</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">CCTV HANDOFFS</span>
                  <span className="text-emerald-400 font-bold">{incident.trajectory.length} Cams</span>
                </div>
              </div>
            </div>

            {/* Executive Emergency Commands */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                id="btn-trigger-cam-siren"
                onClick={handleSiren}
                className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                  sirenActive
                    ? "bg-rose-600 text-white border-rose-500 animate-pulse"
                    : "bg-slate-800 hover:bg-slate-700 text-rose-300 border-slate-700"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{sirenActive ? "SIREN BLARING!" : "SOUND CAMERA SIREN"}</span>
              </button>

              <button
                id="btn-trigger-campus-lockdown"
                onClick={onTriggerLockdown}
                className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                  incident.isLockdownActive
                    ? "bg-amber-600 text-white border-amber-500"
                    : "bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700"
                }`}
              >
                {incident.isLockdownActive ? (
                  <>
                    <Unlock className="w-3.5 h-3.5" />
                    <span>UNLOCK TURNSTILES</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>LOCKDOWN GATES</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Dispatch Order to Security Guards */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  RADIO DISPATCH TO SECURITY STAFF & CONTROL ROOM
                </span>
              </div>
              <span className="text-[10px] font-mono text-indigo-300 bg-indigo-950/80 border border-indigo-800 px-1.5 py-0.5 rounded">
                CHANNEL 1
              </span>
            </div>

            <form onSubmit={handleSendDispatch} className="space-y-2">
              <div className="text-xs text-slate-400">
                Suspect photo and live CCTV location (<span className="text-white font-mono">{currentCam.name}</span>) will be broadcast to all field security staff.
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder="e.g., Intercept suspect immediately at Science Quad walkway..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-sans"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold font-mono transition-all flex items-center gap-1.5 shrink-0 shadow-md shadow-indigo-950/50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>TRANSMIT</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
