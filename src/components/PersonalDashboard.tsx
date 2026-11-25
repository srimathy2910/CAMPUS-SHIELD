import React, { useState } from "react";
import {
  ShieldAlert,
  UserX,
  MapPin,
  Camera,
  Radio,
  Lock,
  Unlock,
  CheckCircle2,
  Send,
  Zap,
  Maximize2,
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
  onSwitchToTracking,
}) => {
  const [quickNote, setQuickNote] = useState("");
  const [isPhotoZoomed, setIsPhotoZoomed] = useState(false);
  const [sirenActive, setSirenActive] = useState(false);
  const [activeFeedTab, setActiveFeedTab] = useState<
    "locked" | "upcoming" | "origin"
  >("locked");

  if (!incident) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 my-6 shadow-sm">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
          Campus Perimeter Secure
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-sm mt-1 max-w-md mx-auto">
          No unauthorized persons currently detected across the campus CCTV camera sectors. All nodes report nominal status.
        </p>
      </div>
    );
  }

  const currentCam =
    cameras.find((c) => c.id === incident.target.currentCameraId) ||
    incident.currentCamera;
  const originCam =
    cameras.find((c) => c.id === incident.target.firstCameraId) ||
    incident.originCamera;

  const upcomingCandidates = currentCam.connectedCameraIds
    .map((id) => cameras.find((c) => c.id === id))
    .filter(Boolean) as CCTVCamera[];
  const upcomingCam = upcomingCandidates[0] || cameras[2];

  const activeDisplayedCam =
    activeFeedTab === "locked"
      ? currentCam
      : activeFeedTab === "upcoming"
      ? upcomingCam
      : originCam;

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
    const text = `CAMPUS SHIELD SECURITY DOSSIER
Incident ID: ${incident.id}
Timestamp: ${incident.timestamp}
Subject Code: ${incident.target.codeName}
Threat Level: ${incident.target.threatLevel}
Reason: ${incident.target.unauthorizedReason}
Current Camera: ${currentCam.id} (${currentCam.name})
Location: ${currentCam.locationDescription}
Apparel: ${incident.target.apparel}
Posture: ${incident.target.posture}
Biometric Status: ${incident.target.faceRecognitionStatus || "UNRECOGNIZED"}
Trajectory: ${incident.trajectory.map((s) => `${s.cameraId} (${s.timestamp})`).join(" -> ")}`;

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
      {/* Alert Header Banner */}
      <div
        id="personal-dashboard-alert-banner"
        className="p-4 sm:p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-700/80 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-600 text-white shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-rose-950 dark:text-white text-sm">
                  CHIEF ALERT #{incident.id}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-rose-600 text-white">
                  {incident.target.threatLevel}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {incident.target.status.replace(/_/g, " ")}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-rose-100 dark:bg-rose-900/80 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-700 font-bold flex items-center gap-1">
                  <Fingerprint className="w-3 h-3" />
                  {incident.target.faceRecognitionStatus || "UNRECOGNIZED"}
                </span>
              </div>
              <p className="text-xs text-rose-800 dark:text-rose-200 mt-1">
                Unauthorized individual detected at{" "}
                <span className="font-mono font-bold">{originCam.name}</span>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            {incident.isAcknowledgedByPersonalDashboard ? (
              <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-mono font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>ACKNOWLEDGED</span>
              </div>
            ) : (
              <button
                id="btn-acknowledge-alert"
                onClick={onAcknowledgeAlert}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-mono transition-all shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>ACKNOWLEDGE ALERT</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Suspect Capture Photo & Details */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-rose-500" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                  Captured Subject Photo
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadDossier}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-mono cursor-pointer"
                >
                  <Download className="w-3 h-3 text-blue-700 dark:text-blue-400" />
                  <span>Dossier</span>
                </button>
                <button
                  onClick={() => setIsPhotoZoomed(!isPhotoZoomed)}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="relative bg-slate-950 flex items-center justify-center overflow-hidden">
              <img
                id="cctv-suspect-photo"
                src={incident.target.photoUrl}
                alt="Unauthorized person captured by CCTV"
                className={`w-full object-cover transition-all duration-300 ${
                  isPhotoZoomed ? "max-h-[480px]" : "max-h-[320px]"
                }`}
              />

              <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-slate-800 px-2.5 py-1 rounded text-[10px] font-mono text-slate-200 flex items-center gap-1.5">
                <Camera className="w-3 h-3 text-blue-400" />
                <span>
                  SRC: {originCam.id} ({originCam.name})
                </span>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Identity Classification
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
                    <UserX className="w-4 h-4 text-rose-500" />
                    {incident.target.codeName}
                  </h4>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-semibold">
                  UNVERIFIED
                </span>
              </div>

              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 text-xs text-rose-800 dark:text-rose-200">
                <span className="font-semibold font-mono mr-1">REASON:</span>
                {incident.target.unauthorizedReason}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 font-mono text-[10px] block">
                    APPAREL
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {incident.target.apparel}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 font-mono text-[10px] block">
                    TRAITS
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {incident.target.physicalFeatures}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live CCTV Feeds, Location & Radio Dispatch */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1">
                <button
                  id="feed-tab-locked"
                  onClick={() => setActiveFeedTab("locked")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeFeedTab === "locked"
                      ? "bg-rose-600 text-white"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Locked ({currentCam.id})</span>
                </button>
                <button
                  id="feed-tab-upcoming"
                  onClick={() => setActiveFeedTab("upcoming")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeFeedTab === "upcoming"
                      ? "bg-blue-700 text-white"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Upcoming ({upcomingCam.id})</span>
                </button>
                <button
                  id="feed-tab-origin"
                  onClick={() => setActiveFeedTab("origin")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeFeedTab === "origin"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Origin ({originCam.id})</span>
                </button>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                LIVE FEED
              </span>
            </div>

            <div className="relative bg-slate-950 flex items-center justify-center min-h-[240px] max-h-[290px] overflow-hidden">
              <img
                src={activeDisplayedCam.sampleImage}
                alt={`Feed from ${activeDisplayedCam.name}`}
                className="w-full object-cover"
              />
              <div className="absolute top-3 left-3 bg-slate-950/90 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-white font-bold">
                {activeDisplayedCam.id}: {activeDisplayedCam.name}
              </div>
              <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300">
                {activeDisplayedCam.zone} • {activeDisplayedCam.locationDescription}
              </div>
            </div>
          </div>

          {/* Continuous Location Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                  Live Subject Location
                </span>
              </div>
              <button
                onClick={onSwitchToTracking}
                className="text-xs font-mono text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
              >
                <span>Open Tracker</span>
                <Navigation className="w-3 h-3" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-blue-700 dark:text-blue-400">
                  {currentCam.id}: {currentCam.name}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {currentCam.zone}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {currentCam.locationDescription}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-trigger-cam-siren"
                onClick={handleSiren}
                className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                  sirenActive
                    ? "bg-rose-600 text-white border-rose-500"
                    : "bg-slate-100 dark:bg-slate-800 text-rose-700 dark:text-rose-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{sirenActive ? "SIREN ACTIVE" : "SOUND CAMERA SIREN"}</span>
              </button>

              <button
                id="btn-trigger-campus-lockdown"
                onClick={onTriggerLockdown}
                className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                  incident.isLockdownActive
                    ? "bg-amber-600 text-white border-amber-500"
                    : "bg-slate-100 dark:bg-slate-800 text-amber-700 dark:text-amber-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {incident.isLockdownActive ? (
                  <>
                    <Unlock className="w-3.5 h-3.5" />
                    <span>UNLOCK GATES</span>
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

          {/* Radio Dispatch Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                  Quick Radio Dispatch
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded">
                CHANNEL 1
              </span>
            </div>

            <form onSubmit={handleSendDispatch} className="flex gap-2">
              <input
                type="text"
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder={`Intercept directive for ${currentCam.name}...`}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold font-mono transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>TRANSMIT</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
