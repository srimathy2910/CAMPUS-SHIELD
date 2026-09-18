import React from "react";
import {
  Radio,
  Send,
  MapPin,
  CheckCheck,
  ShieldAlert,
  UserCheck,
  Users,
  Camera,
  Volume2,
  Clock,
  Sparkles,
} from "lucide-react";
import { DispatchMessage, SecurityStaff, IntrusionIncident, CCTVCamera } from "../types";
import { soundService } from "../services/audioAlarm";

interface StaffDispatchCenterProps {
  dispatches: DispatchMessage[];
  securityStaff: SecurityStaff[];
  incident: IntrusionIncident | null;
  currentCamera: CCTVCamera;
  onSendBroadcast: (messageText: string, recipientGroup: string) => void;
  onDispatchOfficer: (officerId: string) => void;
}

export const StaffDispatchCenter: React.FC<StaffDispatchCenterProps> = ({
  dispatches,
  securityStaff,
  incident,
  currentCamera,
  onSendBroadcast,
  onDispatchOfficer,
}) => {
  const [inputText, setInputText] = React.useState("");
  const [selectedRecipient, setSelectedRecipient] = React.useState("ALL_CAMPUS_GUARDS");

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    soundService.playRadioChirp();
    onSendBroadcast(inputText, selectedRecipient);
    setInputText("");
  };

  const handleQuickOrder = (order: string) => {
    soundService.playRadioChirp();
    const fullOrder = `[TACTICAL DIRECTIVE] ${order} at ${currentCamera.name} (${currentCamera.locationDescription}). Suspect photo attached.`;
    onSendBroadcast(fullOrder, selectedRecipient);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-indigo-400">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white font-mono">
                SECURITY FIELD STAFF & CONTROL ROOM DISPATCH CENTER
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-700">
                TETRA RADIO & SMS SYNC ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Live automated alerts and tactical dispatch messages with exact CCTV coordinates delivered to guards.
            </p>
          </div>
        </div>

        {/* Live location badge from active camera */}
        <div className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
          <MapPin className="w-4 h-4 text-cyan-400" />
          <div>
            <div className="text-[10px] text-slate-500">CURRENT TARGET CCTV LOCATION:</div>
            <div className="text-white font-bold">{currentCamera.name}</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Live Dispatch Stream (Left 7 cols) + On-Duty Staff & Quick Broadcast (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Messages Sent to Security & Staff (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  STAFF DISPATCH MESSAGE TRANSMISSION FEED
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {dispatches.length} ALERTS DELIVERED
              </span>
            </div>

            {/* Dispatches List */}
            <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
              {dispatches.map((msg) => (
                <div
                  key={msg.id}
                  className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5 shadow-md"
                >
                  {/* Message Top Meta */}
                  <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] font-mono">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-800/80 font-bold">
                        {msg.channel.replace("_", " ")}
                      </span>
                      <span className="text-white font-semibold">{msg.sender}</span>
                      <span className="text-slate-500">➔</span>
                      <span className="text-slate-300">{msg.recipientGroup}</span>
                    </div>
                    <span className="text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Attached CCTV Location Banner */}
                  <div className="px-2.5 py-1.5 rounded-lg bg-cyan-950/40 border border-cyan-800/50 flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-1.5 text-cyan-300">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-bold">{msg.cameraName}</span>
                      <span className="text-cyan-400/70 text-[11px]">({msg.location})</span>
                    </div>
                    <span className="text-[10px] text-cyan-400 uppercase font-bold">CCTV SOURCE</span>
                  </div>

                  {/* Message Content & Suspect Snapshot Thumbnail */}
                  <div className="flex gap-3 items-start">
                    {msg.photoUrl && (
                      <div className="w-16 h-16 rounded-lg bg-black overflow-hidden shrink-0 border border-rose-600/60 shadow-sm relative group">
                        <img
                          src={msg.photoUrl}
                          alt="Suspect thumbnail"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-0 inset-x-0 bg-rose-950 text-[8px] font-mono text-center text-rose-200 font-bold">
                          PHOTO
                        </span>
                      </div>
                    )}
                    <p className="text-xs text-slate-200 font-sans leading-relaxed flex-1">
                      {msg.content}
                    </p>
                  </div>

                  {/* Delivery Receipts / Replies */}
                  <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <div className="flex items-center gap-1 text-emerald-400">
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Transmitted to {msg.deliveredToCount} On-Duty Units (Receipt Confirmed)</span>
                    </div>
                    <span className="text-slate-500">ID: {msg.id}</span>
                  </div>

                  {/* Guard Radio Responses (if any) */}
                  {msg.replies && msg.replies.length > 0 && (
                    <div className="space-y-1.5 pt-1 pl-3 border-l-2 border-slate-800 mt-2">
                      {msg.replies.map((reply, rIdx) => (
                        <div key={rIdx} className="text-[11px] font-mono bg-slate-900/70 p-2 rounded">
                          <div className="flex items-center justify-between text-indigo-300 font-semibold">
                            <span>📻 {reply.author} ({reply.role})</span>
                            <span className="text-slate-500 text-[10px]">{reply.time}</span>
                          </div>
                          <p className="text-slate-300 font-sans text-xs mt-0.5">{reply.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Manual Dispatch Form */}
            <form onSubmit={handleBroadcast} className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">TRANSMIT CUSTOM MESSAGE TO GUARDS & CONTROL ROOM:</span>
                <select
                  value={selectedRecipient}
                  onChange={(e) => setSelectedRecipient(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-indigo-300 focus:outline-none"
                >
                  <option value="ALL_CAMPUS_GUARDS">All On-Duty Guards & Control Room</option>
                  <option value="SECTOR_1_ALPHA">Sector 1 (Main Gate & Quad)</option>
                  <option value="SECTOR_2_BRAVO">Sector 2 (Library & Admin)</option>
                  <option value="QRT_MOBILE">Quick Reaction Team (QRT Mobile)</option>
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Enter message to security staff... (CCTV location automatically appended)"
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-sans"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold font-mono transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>BROADCAST</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Active On-Duty Personnel & Quick Directive Buttons (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Quick Directives */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                1-CLICK TACTICAL DIRECTIVES
              </span>
              <span className="text-[10px] font-mono text-slate-400">AUTO-ATTACHES CCTV LOCATION</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => handleQuickOrder("Intercept and verify credentials immediately.")}
                className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs font-mono text-slate-200 transition-all hover:border-indigo-500"
              >
                <div className="font-bold text-indigo-400">INTERCEPT TARGET</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Direct guards to current CCTV zone</div>
              </button>

              <button
                onClick={() => handleQuickOrder("Close corridor perimeter gates. Contain suspect in zone.")}
                className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs font-mono text-slate-200 transition-all hover:border-indigo-500"
              >
                <div className="font-bold text-amber-400">CONTAIN ZONE</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Seal perimeter exits around camera</div>
              </button>

              <button
                onClick={() => handleQuickOrder("Maintain visual distance and shadow suspect. Await backup.")}
                className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs font-mono text-slate-200 transition-all hover:border-indigo-500"
              >
                <div className="font-bold text-cyan-400">SHADOW SUSPECT</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Observe from safe perimeter</div>
              </button>

              <button
                onClick={() => handleQuickOrder("Target apprehended and secured. Proceed to Control Base.")}
                className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs font-mono text-slate-200 transition-all hover:border-indigo-500"
              >
                <div className="font-bold text-emerald-400">APPREHENDED</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Clear alert and log incident</div>
              </button>
            </div>
          </div>

          {/* Active Security Staff Roster */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                  ACTIVE ON-DUTY SECURITY UNITS
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                4/4 ONLINE
              </span>
            </div>

            <div className="space-y-2">
              {securityStaff.map((staff) => (
                <div
                  key={staff.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 text-xs font-mono"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      <span className="font-bold text-white truncate">{staff.name}</span>
                      <span className="text-[10px] text-slate-500">({staff.badgeNumber})</span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-sans truncate">{staff.role}</div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-2">
                      <span>{staff.sector}</span>
                      <span>•</span>
                      <span>{staff.radioFrequency}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        staff.status === "INTERCEPTING"
                          ? "bg-rose-950 text-rose-300 border border-rose-800 animate-pulse"
                          : staff.status === "DISPATCHED"
                          ? "bg-amber-950 text-amber-300 border border-amber-800"
                          : "bg-slate-900 text-slate-300 border border-slate-800"
                      }`}
                    >
                      {staff.status.replace("_", " ")}
                    </span>
                    <button
                      onClick={() => onDispatchOfficer(staff.id)}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold underline"
                    >
                      Dispatch Specifically
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
