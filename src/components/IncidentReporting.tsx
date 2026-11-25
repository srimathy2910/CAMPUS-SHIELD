import React, { useState } from "react";
import {
  AlertTriangle,
  Send,
  MapPin,
  CheckCircle2,
  Upload,
  EyeOff,
  Search,
} from "lucide-react";
import {
  CampusIncident,
  IncidentCategory,
  IncidentSeverity,
  UserProfile,
} from "../types";
import { VerticalIncidentTimeline } from "./VerticalIncidentTimeline";

interface IncidentReportingProps {
  incidents: CampusIncident[];
  currentUser: UserProfile;
  onSubmitIncident: (data: {
    title: string;
    category: IncidentCategory;
    description: string;
    location: string;
    severity: IncidentSeverity;
    isAnonymous: boolean;
    evidencePhotos: string[];
    campusCoordinates: { x: number; y: number };
  }) => Promise<CampusIncident> | CampusIncident | void;
  selectedIncidentId?: string | null;
}

export const IncidentReporting: React.FC<IncidentReportingProps> = ({
  incidents,
  onSubmitIncident,
  selectedIncidentId: initialSelectedId,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"submit" | "track">("submit");
  const [selectedIncident, setSelectedIncident] = useState<CampusIncident | null>(
    initialSelectedId
      ? incidents.find((i) => i.id === initialSelectedId) || incidents[0]
      : incidents[0] || null
  );

  // Form state
  const [category, setCategory] = useState<IncidentCategory>("Suspicious Activity");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationName, setLocationName] = useState("Science Quadrangle - Walkway");
  const [severity, setSeverity] = useState<IncidentSeverity>("MEDIUM");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [evidencePhotos, setEvidencePhotos] = useState<string[]>([]);
  const [submittedIncident, setSubmittedIncident] = useState<CampusIncident | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Search in tracker
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const categories: IncidentCategory[] = [
    "Harassment",
    "Theft",
    "Medical Emergency",
    "Fire",
    "Accident",
    "Suspicious Activity",
    "Safety Hazard",
    "Other",
  ];

  const campusLocations = [
    { name: "Science Quadrangle - Walkway", x: 42, y: 55 },
    { name: "Main Gate Alpha - Checkpoint", x: 18, y: 76 },
    { name: "Central Library - 2nd Floor Corridor", x: 50, y: 72 },
    { name: "North Perimeter Wall - Fence Line", x: 22, y: 24 },
    { name: "Sports Arena - Pavilion & Bleachers", x: 82, y: 78 },
    { name: "Engineering Block B - Robotics Lab", x: 45, y: 50 },
    { name: "Student Hostels - Dining Quad", x: 70, y: 65 },
    { name: "IT Server & Network Core", x: 68, y: 28 },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setEvidencePhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!title.trim() || !description.trim()) {
      setSubmitError("Please enter both an incident headline and detailed description.");
      return;
    }

    const locObj = campusLocations.find((l) => l.name === locationName) || {
      name: locationName,
      x: 50,
      y: 50,
    };

    setIsSubmitting(true);
    try {
      const created = await onSubmitIncident({
        title: title.trim(),
        category,
        description: description.trim(),
        location: locObj.name,
        severity,
        isAnonymous,
        evidencePhotos,
        campusCoordinates: { x: locObj.x, y: locObj.y },
      });

      if (created) {
        setSubmittedIncident(created);
        setSelectedIncident(created);
      }
      setTitle("");
      setDescription("");
      setEvidencePhotos([]);
    } catch (err: any) {
      setSubmitError(err?.message || "Failed to log incident report. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch =
      inc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || inc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeSelectedIncident =
    incidents.find((i) => i.id === selectedIncident?.id) ||
    selectedIncident ||
    incidents[0] ||
    null;

  return (
    <div className="space-y-6">
      {/* Tab Switcher Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>INCIDENT REPORTING & STATUS TRACKING</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-sans mt-0.5">
            Submit confidential safety reports or inspect the status timeline of existing cases.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-stretch sm:self-auto">
          <button
            id="subtab-report"
            onClick={() => {
              setActiveSubTab("submit");
              setSubmittedIncident(null);
            }}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
              activeSubTab === "submit"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Submit New Report
          </button>
          <button
            id="subtab-track"
            onClick={() => setActiveSubTab("track")}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
              activeSubTab === "track"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Track Reports ({incidents.length})
          </button>
        </div>
      </div>

      {/* Mode 1: Submit Form */}
      {activeSubTab === "submit" && (
        <>
          {submittedIncident ? (
            <div className="bg-white dark:bg-slate-900 border-2 border-emerald-600/80 rounded-2xl p-6 sm:p-8 shadow-md text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider">
                  REPORT LOGGED SUCCESSFULLY
                </span>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                  Incident ID: #{submittedIncident.id}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 font-sans">
                  Your safety report has been logged into the campus incident registry and queued for patrol verification.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto text-left text-xs font-mono">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block">SUBMITTED TIME</span>
                  <span className="text-slate-900 dark:text-slate-200 font-bold tabular-nums">
                    {submittedIncident.timestamp}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block">CURRENT STATUS</span>
                  <span className="text-blue-600 dark:text-blue-400 font-bold">
                    {submittedIncident.status}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block">ASSIGNED UNIT</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold truncate block">
                    {submittedIncident.assignedDepartment}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block">SEVERITY LEVEL</span>
                  <span className="text-rose-600 dark:text-rose-400 font-bold">
                    {submittedIncident.severity}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setActiveSubTab("track");
                    setSelectedIncident(submittedIncident);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold text-xs transition-colors shadow-sm cursor-pointer"
                >
                  Track This Incident Timeline →
                </button>
                <button
                  onClick={() => setSubmittedIncident(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono text-xs transition-colors cursor-pointer"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6"
            >
              {submitError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-200 text-xs font-mono">
                  {submitError}
                </div>
              )}

              {/* Category Picker */}
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block">
                  INCIDENT CATEGORY:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`p-3 rounded-xl text-xs font-mono font-bold text-left border transition-colors cursor-pointer ${
                        category === cat
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title & Description */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    INCIDENT TITLE / BRIEF HEADLINE:
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Unidentified individual near gate, or Missing laboratory multimeter"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-sans"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    DETAILED DESCRIPTION OF WHAT HAPPENED:
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide specific details: visual appearance, direction of movement, clothing, involved individuals, or hazards observed..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-sans"
                  />
                </div>
              </div>

              {/* Location & Severity Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    CAMPUS LOCATION:
                  </label>
                  <select
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  >
                    {campusLocations.map((loc) => (
                      <option key={loc.name} value={loc.name}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    ESTIMATED SEVERITY:
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(["LOW", "MEDIUM", "HIGH", "CRITICAL"] as IncidentSeverity[]).map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setSeverity(sev)}
                        className={`p-2 rounded-xl text-xs font-mono font-bold text-center border transition-colors cursor-pointer ${
                          severity === sev
                            ? sev === "CRITICAL"
                              ? "bg-rose-600 text-white border-rose-500"
                              : sev === "HIGH"
                              ? "bg-orange-600 text-white border-orange-500"
                              : sev === "MEDIUM"
                              ? "bg-blue-600 text-white border-blue-500"
                              : "bg-emerald-600 text-white border-emerald-500"
                            : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-blue-400"
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Photo Evidence & Anonymous Toggle */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    ATTACH PHOTO EVIDENCE (OPTIONAL):
                  </label>
                  <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300 hover:border-blue-400 cursor-pointer">
                    <Upload className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Upload Snapshot / Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  {evidencePhotos.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {evidencePhotos.map((p, idx) => (
                        <img
                          key={idx}
                          src={p}
                          alt="Evidence"
                          className="w-12 h-12 object-cover rounded-lg border border-slate-300 dark:border-slate-700"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <EyeOff className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>ANONYMOUS REPORTING</span>
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                      Hide personal identity from public logs
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 disabled:opacity-60 text-white font-mono font-bold text-xs shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? "TRANSMITTING REPORT..." : "TRANSMIT OFFICIAL INCIDENT REPORT"}</span>
                </button>
              </div>
            </form>
          )}
        </>
      )}

      {/* Mode 2: Incident Status Tracking Timeline */}
      {activeSubTab === "track" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Incident ID or location..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div className="flex gap-1 overflow-x-auto pb-1 text-[11px] font-mono">
                  {["ALL", "REPORTED", "INVESTIGATING", "ACTION_TAKEN", "RESOLVED"].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-2.5 py-1 rounded-lg shrink-0 transition-colors cursor-pointer ${
                        statusFilter === st
                          ? "bg-blue-600 text-white font-bold"
                          : "bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {st.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 max-h-[500px] overflow-y-auto cs-scroll pr-1">
                {filteredIncidents.map((inc) => (
                  <div
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className={`p-3 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                      activeSelectedIncident?.id === inc.id
                        ? "bg-blue-50 dark:bg-blue-950/60 border-blue-500"
                        : "bg-slate-50 dark:bg-slate-950/80 border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-slate-800 dark:text-slate-200">#{inc.id}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                          inc.status === "RESOLVED"
                            ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            : inc.status === "INVESTIGATING"
                            ? "bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                            : "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                        }`}
                      >
                        {inc.status.replace("_", " ")}
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                      {inc.title}
                    </h4>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>{inc.category}</span>
                      <span>{inc.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {activeSelectedIncident ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">
                      INCIDENT CASE FILE #{activeSelectedIncident.id}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                      Logged by: {activeSelectedIncident.reportedBy.name}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-mono">
                    {activeSelectedIncident.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 font-sans leading-relaxed">
                    {activeSelectedIncident.description}
                  </p>

                  <div className="flex items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{activeSelectedIncident.location}</span>
                    </span>
                    <span>
                      Severity:{" "}
                      <strong className="text-rose-600 dark:text-rose-400">
                        {activeSelectedIncident.severity}
                      </strong>
                    </span>
                  </div>
                </div>

                <VerticalIncidentTimeline
                  incident={activeSelectedIncident}
                  allowAdminActions={false}
                />
              </div>
            ) : (
              <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-500 dark:text-slate-400">
                Select an incident on the left to inspect its timeline.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
