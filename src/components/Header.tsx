import React from "react";
import {
  ShieldAlert,
  Radio,
  Eye,
  BellRing,
  Volume2,
  VolumeX,
  Camera,
  Layers,
  MapPin,
  Clock,
  Sparkles,
  ScanFace,
} from "lucide-react";
import { soundService } from "../services/audioAlarm";

interface HeaderProps {
  activeTab: "personal" | "control_room" | "tracking" | "dispatch" | "face_recognition";
  setActiveTab: (tab: "personal" | "control_room" | "tracking" | "dispatch" | "face_recognition") => void;
  unreadPersonalAlerts: number;
  activeIntruderCount: number;
  onSimulateIntrusion: () => void;
  onOpenWebcamTest: () => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  hasActiveLockdown: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  unreadPersonalAlerts,
  activeIntruderCount,
  onSimulateIntrusion,
  onOpenWebcamTest,
  isMuted,
  setIsMuted,
  hasActiveLockdown,
}) => {
  const [timeString, setTimeString] = React.useState<string>("");

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleSound = () => {
    const newMuted = !isMuted;
    soundService.isMuted = newMuted;
    setIsMuted(newMuted);
    if (!newMuted) {
      soundService.playRadioChirp();
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 border-b border-slate-800 backdrop-blur-md">
      {/* Top emergency lockdown bar if active */}
      {hasActiveLockdown && (
        <div className="bg-rose-600 text-white text-xs font-mono font-bold py-1 px-4 text-center tracking-wider flex items-center justify-center gap-2 animate-pulse">
          <ShieldAlert className="w-4 h-4" />
          CAMPUS SECURITY LOCKDOWN ACTIVE: ALL PEDESTRIAN GATES ARMED & ACCESS CONTROL RESTRICTED
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between py-3 gap-3">
          {/* Logo & Identity */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-amber-500 p-0.5 shadow-lg shadow-rose-950/50">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <ShieldAlert className="w-5 h-5 text-rose-500 animate-pulse" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight text-white font-['Chakra_Petch',sans-serif]">
                    CAMPUS SENTRY AI
                  </h1>
                  <span className="text-[10px] font-mono uppercase bg-rose-950/80 text-rose-300 border border-rose-800/80 px-2 py-0.5 rounded font-semibold">
                    CCTV INTRUSION ENGINE
                  </span>
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-2 font-mono">
                  <span>COLLEGE CENTRAL CONTROL ROOM</span>
                  <span className="inline-block w-1 h-1 rounded-full bg-emerald-400"></span>
                  <span className="text-emerald-400">AI MULTI-CAM MESH ACTIVE</span>
                </p>
              </div>
            </div>

            {/* Quick Mobile Action Icons */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={toggleSound}
                className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                title={isMuted ? "Unmute sirens" : "Mute sirens"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              </button>
            </div>
          </div>

          {/* Center / Action Buttons */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
            {/* Live Time Clock */}
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{timeString}</span>
              <span className="text-[10px] text-slate-500">UTC</span>
            </div>

            {/* Webcam Live Testing */}
            <button
              id="btn-test-webcam"
              onClick={onOpenWebcamTest}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-950/60 text-indigo-200 border border-indigo-700/60 hover:bg-indigo-900/80 hover:text-white transition-all shadow-sm"
              title="Test unauthorized detection with your device camera"
            >
              <Camera className="w-3.5 h-3.5 text-indigo-400" />
              <span>Live CCTV Cam Test</span>
            </button>

            {/* Trigger Simulation Button */}
            <button
              id="btn-trigger-simulation"
              onClick={onSimulateIntrusion}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-md shadow-rose-950/40"
              title="Spawn simulated intruder detection at campus perimeter"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simulate Intrusion Alert</span>
            </button>

            {/* Audio Toggle */}
            <button
              id="btn-toggle-sound"
              onClick={toggleSound}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                isMuted
                  ? "bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200"
                  : "bg-emerald-950/40 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/50"
              }`}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sirens On</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 pt-1 border-t border-slate-800/60 scrollbar-none">
          {/* 1. Personal Dashboard */}
          <button
            id="tab-personal-dashboard"
            onClick={() => setActiveTab("personal")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "personal"
                ? "bg-rose-600/90 text-white shadow-md shadow-rose-950/50"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <BellRing className="w-4 h-4" />
            <span>Personal Dashboard</span>
            {unreadPersonalAlerts > 0 && (
              <span className="bg-rose-900 text-rose-100 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full border border-rose-500 animate-pulse">
                {unreadPersonalAlerts} PHOTO ALERT
              </span>
            )}
          </button>

          {/* 2. Control Room */}
          <button
            id="tab-control-room"
            onClick={() => setActiveTab("control_room")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "control_room"
                ? "bg-slate-800 text-white border border-slate-700"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Control Room (Multi-Cam Grid)</span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/50">
              7 CAMS
            </span>
          </button>

          {/* 3. Upcoming Camera Handoff & Trajectory */}
          <button
            id="tab-tracking-matrix"
            onClick={() => setActiveTab("tracking")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "tracking"
                ? "bg-slate-800 text-white border border-slate-700"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Eye className="w-4 h-4 text-cyan-400" />
            <span>Upcoming Camera Tracking</span>
            {activeIntruderCount > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-mono text-amber-300 bg-amber-950/70 border border-amber-700/60 px-1.5 py-0.5 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                ACTIVE LOCK
              </span>
            )}
          </button>

          {/* 4. Facial Recognition & Biometric Database */}
          <button
            id="tab-facial-recognition"
            onClick={() => setActiveTab("face_recognition")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "face_recognition"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/50"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <ScanFace className="w-4 h-4 text-indigo-400" />
            <span>Facial Recognition Hub</span>
            <span className="text-[10px] font-mono text-indigo-300 bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-800">
              AUTHORIZED DB
            </span>
          </button>

          {/* 5. Security & Staff Dispatch Messages */}
          <button
            id="tab-dispatch-messenger"
            onClick={() => setActiveTab("dispatch")}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === "dispatch"
                ? "bg-slate-800 text-white border border-slate-700"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Radio className="w-4 h-4 text-indigo-400" />
            <span>Security & Staff Dispatch</span>
            <span className="text-[10px] font-mono text-slate-300 bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-800">
              RADIO/SMS
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
