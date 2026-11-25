import React, { useState } from "react";
import {
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  User,
  Shield,
} from "lucide-react";
import {
  CampusIncident,
  IncidentSeverity,
  IncidentStatus,
  SecurityStaff,
} from "../types";
import { VerticalIncidentTimeline } from "./VerticalIncidentTimeline";

interface AdminIncidentManagerProps {
  incidents: CampusIncident[];
  securityStaff: SecurityStaff[];
  onUpdateIncident: (
    id: string,
    updates: {
      status?: IncidentStatus;
      assignedOfficer?: string;
      assignedDepartment?: string;
      severity?: IncidentSeverity;
      newNote?: { author: string; role: string; text: string };
      resolutionSummary?: string;
    }
  ) => void;
}

export const AdminIncidentManager: React.FC<AdminIncidentManagerProps> = ({
  incidents,
  securityStaff,
  onUpdateIncident,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedIncident, setSelectedIncident] = useState<CampusIncident | null>(
    incidents[0] || null
  );

  // Edit / Action form states
  const [actionTab, setActionTab] = useState<"timeline" | "allocation">("timeline");
  const [editingStatus, setEditingStatus] = useState<IncidentStatus>("INVESTIGATING");
  const [editingSeverity, setEditingSeverity] = useState<IncidentSeverity>("MEDIUM");
  const [assignedOfficer, setAssignedOfficer] = useState<string>("");
  const [newInvestigationNote, setNewInvestigationNote] = useState("");
  const [resolutionSummary, setResolutionSummary] = useState("");
  const [showResolveModal, setShowResolveModal] = useState(false);

  // Keep activeIncident synchronized with incoming incidents array
  const activeIncident =
    incidents.find((inc) => inc.id === selectedIncident?.id) ||
    selectedIncident ||
    incidents[0] ||
    null;

  React.useEffect(() => {
    if (activeIncident) {
      setEditingStatus(activeIncident.status);
      setEditingSeverity(activeIncident.severity);
      setAssignedOfficer(activeIncident.assignedOfficer || securityStaff[0]?.name || "");
    }
  }, [activeIncident, securityStaff]);

  const filtered = incidents.filter((inc) => {
    const matchesSearch =
      inc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.reportedBy.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === "ALL" || inc.category === categoryFilter;
    const matchesSeverity = severityFilter === "ALL" || inc.severity === severityFilter;
    const matchesStatus = statusFilter === "ALL" || inc.status === statusFilter;

    return matchesSearch && matchesCategory && matchesSeverity && matchesStatus;
  });

  const handleApplyQuickUpdate = () => {
    if (!activeIncident) return;
    onUpdateIncident(activeIncident.id, {
      status: editingStatus,
      severity: editingSeverity,
      assignedOfficer,
    });
  };

  const handleTimelineTransition = (newStatus: IncidentStatus) => {
    if (!activeIncident) return;
    if (newStatus === "RESOLVED") {
      setShowResolveModal(true);
      return;
    }
    onUpdateIncident(activeIncident.id, {
      status: newStatus,
    });
    setEditingStatus(newStatus);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIncident || !newInvestigationNote.trim()) return;

    onUpdateIncident(activeIncident.id, {
      newNote: {
        author: "Admin / Security Desk",
        role: "Investigation Lead",
        text: newInvestigationNote.trim(),
      },
    });
    setNewInvestigationNote("");
  };

  const handleResolveIncident = () => {
    if (!activeIncident) return;
    onUpdateIncident(activeIncident.id, {
      status: "RESOLVED",
      resolutionSummary:
        resolutionSummary.trim() ||
        "Investigation concluded. Corrective measures verified and campus safety confirmed.",
    });
    setShowResolveModal(false);
    setResolutionSummary("");
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>CENTRAL INCIDENT COMMAND & MANAGEMENT CONSOLE</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-sans">
              Allocate patrol officers, progress investigation stages, audit evidence, and record formal incident resolutions.
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-xl bg-blue-50 dark:bg-slate-950 border border-blue-200 dark:border-slate-800 text-blue-700 dark:text-blue-300 font-bold tabular-nums">
            {filtered.length} INCIDENTS FILTERED
          </span>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, title, student..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Categories</option>
            <option value="Harassment">Harassment</option>
            <option value="Theft">Theft</option>
            <option value="Medical Emergency">Medical Emergency</option>
            <option value="Fire">Fire</option>
            <option value="Accident">Accident</option>
            <option value="Suspicious Activity">Suspicious Activity</option>
            <option value="Safety Hazard">Safety Hazard</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="REPORTED">Reported</option>
            <option value="ACKNOWLEDGED">Acknowledged</option>
            <option value="INVESTIGATING">Investigating</option>
            <option value="ACTION_TAKEN">Action Taken</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Table of Incidents */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">INCIDENT ID</th>
                  <th className="py-3 px-4">CASE & LOCATION</th>
                  <th className="py-3 px-4">SEVERITY</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4">ASSIGNED</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {filtered.map((inc) => (
                  <tr
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className={`cursor-pointer transition-colors ${
                      activeIncident?.id === inc.id
                        ? "bg-blue-50 dark:bg-blue-950/40"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-200">
                      #{inc.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white font-sans text-xs">
                        {inc.title}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>{inc.location}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inc.severity === "CRITICAL"
                            ? "bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                            : inc.severity === "HIGH"
                            ? "bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800"
                            : inc.severity === "MEDIUM"
                            ? "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {inc.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inc.status === "RESOLVED"
                            ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            : inc.status === "INVESTIGATING"
                            ? "bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                            : "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                        }`}
                      >
                        {inc.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 text-[11px]">
                      {inc.assignedOfficer || "Unassigned"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Panel for Selected Incident */}
        <div className="lg:col-span-6 space-y-4">
          {activeIncident ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-blue-700 dark:text-blue-400 font-bold">
                      INCIDENT MANAGEMENT PANEL: #{activeIncident.id}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                      {activeIncident.category}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                    {activeIncident.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-sans">
                    {activeIncident.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{activeIncident.location}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Reported by: {activeIncident.reportedBy.name}</span>
                    </span>
                    <span>•</span>
                    <span className="text-amber-700 dark:text-amber-400 font-bold">
                      Severity: {activeIncident.severity}
                    </span>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-xl text-xs font-mono font-bold self-start shrink-0 ${
                    activeIncident.status === "RESOLVED"
                      ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      : activeIncident.status === "INVESTIGATING"
                      ? "bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                      : "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                  }`}
                >
                  {activeIncident.status.replace("_", " ")}
                </span>
              </div>

              {/* Sub-tab Switcher */}
              <div className="flex border-b border-slate-200 dark:border-slate-800 pb-2 gap-2 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setActionTab("timeline")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                    actionTab === "timeline"
                      ? "bg-blue-600 text-white font-bold shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-950"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Vertical Status Timeline</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActionTab("allocation")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                    actionTab === "allocation"
                      ? "bg-blue-600 text-white font-bold shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-950"
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Officer Allocation & Notes</span>
                </button>
              </div>

              {actionTab === "timeline" && (
                <div className="space-y-4">
                  <VerticalIncidentTimeline
                    incident={activeIncident}
                    onTransitionStatus={handleTimelineTransition}
                    allowAdminActions={true}
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono">
                    <span className="text-slate-600 dark:text-slate-400">
                      Quick Status Transition:
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleTimelineTransition("REPORTED")}
                        disabled={activeIncident.status === "REPORTED"}
                        className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-300 disabled:opacity-40 cursor-pointer transition-colors"
                      >
                        Reported
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTimelineTransition("ACKNOWLEDGED")}
                        disabled={activeIncident.status === "ACKNOWLEDGED"}
                        className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-300 disabled:opacity-40 cursor-pointer transition-colors"
                      >
                        Acknowledged
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTimelineTransition("INVESTIGATING")}
                        disabled={activeIncident.status === "INVESTIGATING"}
                        className="px-2.5 py-1 rounded-lg bg-blue-100 dark:bg-blue-900/80 hover:bg-blue-200 dark:hover:bg-blue-800 text-blue-800 dark:text-blue-200 disabled:opacity-40 cursor-pointer transition-colors"
                      >
                        Investigating
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowResolveModal(true)}
                        disabled={activeIncident.status === "RESOLVED"}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-40 cursor-pointer shadow-sm transition-colors"
                      >
                        Resolve Case ✓
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {actionTab === "allocation" && (
                <div className="space-y-4">
                  <div className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono">
                    <span className="font-bold text-slate-800 dark:text-slate-300 block">
                      CASE STATUS & ALLOCATION:
                    </span>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">
                          CURRENT STATUS:
                        </label>
                        <select
                          value={editingStatus}
                          onChange={(e) => setEditingStatus(e.target.value as IncidentStatus)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                        >
                          <option value="REPORTED">REPORTED</option>
                          <option value="ACKNOWLEDGED">ACKNOWLEDGED</option>
                          <option value="INVESTIGATING">INVESTIGATING</option>
                          <option value="ACTION_TAKEN">ACTION TAKEN</option>
                          <option value="RESOLVED">RESOLVED</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">
                          SEVERITY LEVEL:
                        </label>
                        <select
                          value={editingSeverity}
                          onChange={(e) => setEditingSeverity(e.target.value as IncidentSeverity)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                        >
                          <option value="LOW">LOW</option>
                          <option value="MEDIUM">MEDIUM</option>
                          <option value="HIGH">HIGH</option>
                          <option value="CRITICAL">CRITICAL</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">
                        ASSIGN SECURITY OFFICER:
                      </label>
                      <select
                        value={assignedOfficer}
                        onChange={(e) => setAssignedOfficer(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                      >
                        {securityStaff.map((staff) => (
                          <option key={staff.id} value={staff.name}>
                            {staff.name} ({staff.badgeNumber} - {staff.sector})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={handleApplyQuickUpdate}
                        className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors text-center cursor-pointer"
                      >
                        Update Allocation
                      </button>
                      <button
                        onClick={() => setShowResolveModal(true)}
                        className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors text-center cursor-pointer"
                      >
                        Resolve Case ✓
                      </button>
                    </div>
                  </div>

                  {/* Add Investigation Note */}
                  <form onSubmit={handleAddNote} className="space-y-2">
                    <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block">
                      APPEND INVESTIGATION NOTE:
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newInvestigationNote}
                        onChange={(e) => setNewInvestigationNote(e.target.value)}
                        placeholder="e.g. Verified CCTV footage, identity confirmed via ID card..."
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-sans"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-mono font-semibold transition-colors shrink-0 cursor-pointer"
                      >
                        Log Note
                      </button>
                    </div>
                  </form>

                  {/* Notes Log */}
                  {activeIncident.investigationNotes && activeIncident.investigationNotes.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 block">
                        RECORDED OFFICER NOTES:
                      </span>
                      <div className="space-y-2 max-h-36 overflow-y-auto cs-scroll pr-1">
                        {activeIncident.investigationNotes.map((note) => (
                          <div
                            key={note.id}
                            className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-0.5"
                          >
                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                              <span className="text-slate-800 dark:text-slate-300 font-semibold">
                                {note.author} ({note.role})
                              </span>
                              <span>{note.timestamp}</span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-300 font-sans text-xs">
                              {note.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-500 dark:text-slate-400">
              Select an incident from the table to manage its response.
            </div>
          )}
        </div>
      </div>

      {/* Resolution Confirmation Modal */}
      {showResolveModal && activeIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-emerald-600 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
              <h3 className="text-base font-bold font-mono text-slate-900 dark:text-white">
                MARK INCIDENT #{activeIncident.id} AS RESOLVED
              </h3>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 font-sans">
              Enter official resolution details before archiving this case.
            </p>

            <div>
              <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block mb-1">
                RESOLUTION SUMMARY:
              </label>
              <textarea
                rows={3}
                value={resolutionSummary}
                onChange={(e) => setResolutionSummary(e.target.value)}
                placeholder="e.g. Officer Vikram verified identity and cleared access. Area secured."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowResolveModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-mono cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleResolveIncident}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold shadow-sm cursor-pointer"
              >
                Confirm Resolution ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
