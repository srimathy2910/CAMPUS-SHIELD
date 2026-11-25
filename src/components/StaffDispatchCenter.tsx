import React from "react";
import {
  Radio,
  Send,
  MapPin,
  CheckCheck,
  Users,
  Clock,
} from "lucide-react";
import {
  DispatchMessage,
  SecurityStaff,
  IntrusionIncident,
  CCTVCamera,
} from "../types";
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
  currentCamera,
  onSendBroadcast,
  onDispatchOfficer,
}) => {
  const [inputText, setInputText] = React.useState("");
  const [selectedRecipient, setSelectedRecipient] = React.useState(
    "ALL_CAMPUS_GUARDS"
  );

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    soundService.playRadioChirp();
    onSendBroadcast(inputText, selectedRecipient);
    setInputText("");
  };

  const handleQuickOrder = (order: string) => {
    soundService.playRadioChirp();
    const fullOrder = `[TACTICAL DIRECTIVE] ${order} at ${currentCamera.name} (${currentCamera.locationDescription}).`;
    onSendBroadcast(fullOrder, selectedRecipient);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Security Staff &amp; Patrol Dispatch Center
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold">
                RADIO DISPATCH ONLINE
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Send targeted directives with live CCTV camera coordinates to field patrol units.
            </p>
          </div>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs font-mono">
          <MapPin className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          <div>
            <div className="text-[10px] text-slate-500">ACTIVE CCTV TARGET</div>
            <div className="text-slate-900 dark:text-white font-bold">
              {currentCamera.name}
            </div>
          </div>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Dispatch Feed */}
        <div className="lg:col-span-7">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                  Dispatch Transmission Feed
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                {dispatches.length} DISPATCHES
              </span>
            </div>

            <div className="space-y-3 max-h-[520px] overflow-y-auto cs-scroll pr-1">
              {dispatches.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                  No radio dispatches recorded in this session yet. Use the broadcast form below or a quick directive button.
                </div>
              ) : (
                dispatches.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] font-mono">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold">
                          {msg.channel.replace(/_/g, " ")}
                        </span>
                        <span className="text-slate-900 dark:text-white font-semibold">
                          {msg.sender}
                        </span>
                        <span className="text-slate-400">-&gt;</span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {msg.recipientGroup}
                        </span>
                      </div>
                      <span className="text-slate-500 flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {msg.timestamp}
                      </span>
                    </div>

                    <div className="px-2.5 py-1.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-1.5 text-blue-800 dark:text-blue-300 min-w-0">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-bold truncate">
                          {msg.cameraName}
                        </span>
                      </div>
                      <span className="text-[10px] text-blue-700 dark:text-blue-400 uppercase font-bold shrink-0">
                        {msg.cameraId}
                      </span>
                    </div>

                    <div className="flex gap-3 items-start">
                      {msg.photoUrl && (
                        <div className="w-16 h-16 rounded-lg bg-slate-950 overflow-hidden shrink-0 border border-rose-300 dark:border-rose-700">
                          <img
                            src={msg.photoUrl}
                            alt="Captured frame"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex-1">
                        {msg.content}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>
                          Delivered to {msg.deliveredToCount} patrol units
                        </span>
                      </div>
                      <span>ID: {msg.id}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleBroadcast}
              className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                <span className="font-mono text-slate-600 dark:text-slate-400">
                  DISPATCH RECIPIENT:
                </span>
                <select
                  value={selectedRecipient}
                  onChange={(e) => setSelectedRecipient(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs font-mono text-blue-700 dark:text-blue-300"
                >
                  <option value="ALL_CAMPUS_GUARDS">All On-Duty Guards</option>
                  <option value="SECTOR_1_ALPHA">
                    Sector 1 (Main Gate &amp; Quad)
                  </option>
                  <option value="SECTOR_2_BRAVO">
                    Sector 2 (Library &amp; Admin)
                  </option>
                  <option value="QRT_MOBILE">Quick Reaction Team</option>
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Enter radio dispatch message..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold font-mono transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>BROADCAST</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right: Quick Directives & Staff Units */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                Quick Tactical Directives
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                ATTACHES CAM LOCATION
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() =>
                  handleQuickOrder(
                    "Intercept and verify credentials immediately."
                  )
                }
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200 dark:border-slate-800 text-left text-xs font-mono transition-all cursor-pointer"
              >
                <div className="font-bold text-blue-700 dark:text-blue-400">
                  INTERCEPT TARGET
                </div>
                <div className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-0.5">
                  Send nearest guard to camera zone
                </div>
              </button>

              <button
                onClick={() =>
                  handleQuickOrder(
                    "Close corridor perimeter gates and contain sector."
                  )
                }
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-amber-50 dark:hover:bg-amber-950/30 border border-slate-200 dark:border-slate-800 text-left text-xs font-mono transition-all cursor-pointer"
              >
                <div className="font-bold text-amber-600 dark:text-amber-400">
                  CONTAIN ZONE
                </div>
                <div className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-0.5">
                  Seal exits around sector
                </div>
              </button>

              <button
                onClick={() =>
                  handleQuickOrder(
                    "Maintain visual distance and monitor movement."
                  )
                }
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200 dark:border-slate-800 text-left text-xs font-mono transition-all cursor-pointer"
              >
                <div className="font-bold text-blue-700 dark:text-blue-400">
                  SHADOW SUBJECT
                </div>
                <div className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-0.5">
                  Observe from safe perimeter
                </div>
              </button>

              <button
                onClick={() =>
                  handleQuickOrder("Situation secured. Stand down alert.")
                }
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border border-slate-200 dark:border-slate-800 text-left text-xs font-mono transition-all cursor-pointer"
              >
                <div className="font-bold text-emerald-700 dark:text-emerald-400">
                  ALL CLEAR
                </div>
                <div className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-0.5">
                  Close active sweep
                </div>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                  On-Duty Patrol Units
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 font-bold tabular-nums">
                {securityStaff.length} ONLINE
              </span>
            </div>

            <div className="space-y-2">
              {securityStaff.map((staff) => (
                <div
                  key={staff.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      <span className="font-bold text-slate-900 dark:text-white truncate">
                        {staff.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        ({staff.badgeNumber})
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      {staff.role}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">
                      {staff.sector} • {staff.radioFrequency}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        staff.status === "INTERCEPTING"
                          ? "bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                          : staff.status === "DISPATCHED"
                          ? "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                          : "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                      }`}
                    >
                      {staff.status.replace(/_/g, " ")}
                    </span>
                    <button
                      onClick={() => onDispatchOfficer(staff.id)}
                      className="text-[11px] font-mono text-blue-700 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
                    >
                      Dispatch Unit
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
