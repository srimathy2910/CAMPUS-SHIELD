import React, { useState } from "react";
import {
  ScanFace,
  UserCheck,
  UserX,
  ShieldAlert,
  Search,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Camera,
  Upload,
  Fingerprint,
  IdCard,
  ShieldCheck,
  XCircle,
  Clock,
  Siren,
  X,
  RefreshCw,
} from "lucide-react";
import {
  AccessLogEntry,
  AuthorizedPerson,
  CCTVCamera,
  FaceRecognitionScanResult,
  IDVerificationResult,
} from "../types";
import { soundService } from "../services/audioAlarm";

interface FacialRecognitionHubProps {
  authorizedPersonnel: AuthorizedPerson[];
  onAddAuthorizedPerson: (
    person: Omit<
      AuthorizedPerson,
      "id" | "biometricHash" | "registeredDate" | "status" | "allowedZones"
    > & { allowedZones?: string[] }
  ) => Promise<AuthorizedPerson>;
  cameras: CCTVCamera[];
  accessLogs: AccessLogEntry[];
  onVerifyStudentId: (payload: {
    credentialId: string;
    zone: string;
    cameraId: string;
    aiVerified?: boolean;
    aiConfidence?: number | null;
  }) => Promise<IDVerificationResult>;
  onTriggerUnrecognizedAlert: (payload: {
    photoUrl: string;
    cameraId: string;
    cameraName: string;
    location: string;
    reason: string;
    threatLevel: "HIGH" | "CRITICAL";
  }) => void;
  onOpenWebcamTest: () => void;
  onTriggerIntrusionDrill: () => void;
}

const CAMPUS_ZONES = [
  "Zone A: Perimeter Entry",
  "Zone B: Academic Hub",
  "Zone C: Executive Core",
  "Zone D: Residential Wing",
  "Zone E: Sports & Arena",
];

export const FacialRecognitionHub: React.FC<FacialRecognitionHubProps> = ({
  authorizedPersonnel,
  onAddAuthorizedPerson,
  cameras,
  accessLogs,
  onVerifyStudentId,
  onTriggerUnrecognizedAlert,
  onOpenWebcamTest,
  onTriggerIntrusionDrill,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    "id_verification" | "scanner" | "roster"
  >("id_verification");

  // Roster Search & Enroll State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>("ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRollId, setNewRollId] = useState("");
  const [newRole, setNewRole] = useState<AuthorizedPerson["role"]>("STUDENT");
  const [newDept, setNewDept] = useState("Computer Science & AI");
  const [newClearance, setNewClearance] = useState(
    "Tier 3: Standard Academic Access"
  );
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [isEnrolling, setIsEnrolling] = useState(false);

  // Student ID & Access Log Verification State
  const [credentialInput, setCredentialInput] = useState("STU-CS-2024-041");
  const [checkpointZone, setCheckpointZone] = useState(CAMPUS_ZONES[0]);
  const [checkpointCameraId, setCheckpointCameraId] = useState(
    cameras[0]?.id || "CAM-01"
  );
  const [isVerifyingId, setIsVerifyingId] = useState(false);
  const [idVerifyError, setIdVerifyError] = useState<string | null>(null);
  const [lastIdResult, setLastIdResult] =
    useState<IDVerificationResult | null>(null);
  const [logOutcomeFilter, setLogOutcomeFilter] = useState<
    "ALL" | "GRANTED" | "DENIED"
  >("ALL");
  const [logSearch, setLogSearch] = useState("");

  // AI Vision Scanner State
  const [scanCameraId, setScanCameraId] = useState<string>(
    cameras[0]?.id || "CAM-01"
  );
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [lastScanResult, setLastScanResult] =
    useState<FaceRecognitionScanResult | null>(null);
  const [uploadedImagePreview, setUploadedImagePreview] = useState<
    string | null
  >(null);
  const [crossVerifyId, setCrossVerifyId] = useState("");
  const [crossVerifyStatus, setCrossVerifyStatus] = useState<string | null>(
    null
  );

  const activeCamera =
    cameras.find((c) => c.id === scanCameraId) || cameras[0];

  const filteredPersonnel = authorizedPersonnel.filter((person) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      person.name.toLowerCase().includes(q) ||
      person.rollOrEmployeeId.toLowerCase().includes(q) ||
      person.department.toLowerCase().includes(q);
    const matchesRole =
      selectedRoleFilter === "ALL" || person.role === selectedRoleFilter;
    return matchesQuery && matchesRole;
  });

  const filteredLogs = accessLogs.filter((entry) => {
    const matchesOutcome =
      logOutcomeFilter === "ALL" || entry.outcome === logOutcomeFilter;
    const q = logSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      entry.credentialId.toLowerCase().includes(q) ||
      entry.personName.toLowerCase().includes(q) ||
      entry.zone.toLowerCase().includes(q) ||
      entry.reason.toLowerCase().includes(q);
    return matchesOutcome && matchesQuery;
  });

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credentialInput.trim()) {
      setIdVerifyError("Enter a Student Roll Number, Staff ID, or Visitor Pass.");
      return;
    }

    setIdVerifyError(null);
    setIsVerifyingId(true);
    try {
      const result = await onVerifyStudentId({
        credentialId: credentialInput.trim(),
        zone: checkpointZone,
        cameraId: checkpointCameraId,
      });
      setLastIdResult(result);
    } catch (err: any) {
      setIdVerifyError(
        err?.message || "Checkpoint verification failed. Please retry."
      );
    } finally {
      setIsVerifyingId(false);
    }
  };

  const handleCreatePerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRollId.trim()) return;

    setEnrollError(null);
    setIsEnrolling(true);
    try {
      await onAddAuthorizedPerson({
        name: newName.trim(),
        rollOrEmployeeId: newRollId.trim(),
        role: newRole,
        department: newDept.trim() || "General Academics",
        photoUrl: "",
        accessClearance: newClearance.trim() || "Tier 3: Standard Campus Access",
      });
      setNewName("");
      setNewRollId("");
      setIsAddModalOpen(false);
      soundService.playRadioChirp();
    } catch (err: any) {
      setEnrollError(
        err?.message || "Failed to register person in biometric directory."
      );
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleRunVisionAnalysis = async () => {
    if (!uploadedImagePreview) {
      setScanError(
        "Upload a raster photo (JPEG, PNG, or WebP) or use the Live Webcam Scanner to run real Gemini Vision analysis."
      );
      return;
    }

    setScanError(null);
    setCrossVerifyStatus(null);
    setIsScanning(true);
    soundService.playRadioChirp();

    try {
      const response = await fetch("/api/facial-recognition/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: uploadedImagePreview,
          cameraId: activeCamera.id,
          cameraName: activeCamera.name,
          location: activeCamera.locationDescription,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setScanError(
          data.error ||
            "Gemini Vision analysis could not be completed. Check server configuration."
        );
        return;
      }

      const res = data.result;
      const matched = res.matchedName
        ? authorizedPersonnel.find((p) =>
            p.name.toLowerCase().includes(String(res.matchedName).toLowerCase())
          )
        : res.matchedPersonId
        ? authorizedPersonnel.find(
            (p) =>
              p.rollOrEmployeeId.toLowerCase() ===
              String(res.matchedPersonId).toLowerCase()
          )
        : undefined;

      if (res.isAuthorizedMatch) {
        const scanObj: FaceRecognitionScanResult = {
          id: `SCAN-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
          cameraId: activeCamera.id,
          cameraName: activeCamera.name,
          location: activeCamera.locationDescription,
          photoUrl: uploadedImagePreview,
          status: "AUTHORIZED_MATCH",
          matchedPerson: matched,
          confidenceScore: Math.round(Number(res.confidenceScore || 85) * 10) / 10,
          topCandidateMatches: matched
            ? [
                {
                  personId: matched.id,
                  name: matched.name,
                  role: matched.role,
                  score: Math.round(Number(res.confidenceScore || 85) * 10) / 10,
                },
              ]
            : [],
          facialLandmarksCount: 128,
          alertTriggered: false,
          notes:
            res.reason ||
            `Visual inspection cleared at ${activeCamera.name}.`,
        };
        setLastScanResult(scanObj);
        if (matched) setCrossVerifyId(matched.rollOrEmployeeId);
        soundService.playRadioChirp();
      } else {
        const score = Math.round(Number(res.confidenceScore || 15) * 10) / 10;
        const scanObj: FaceRecognitionScanResult = {
          id: `SCAN-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
          cameraId: activeCamera.id,
          cameraName: activeCamera.name,
          location: activeCamera.locationDescription,
          photoUrl: uploadedImagePreview,
          status: "UNRECOGNIZED_PERSON",
          confidenceScore: score,
          topCandidateMatches: authorizedPersonnel.slice(0, 3).map((p, idx) => ({
            personId: p.id,
            name: p.name,
            role: p.role,
            score: Number(Math.max(5, 18 - idx * 4.2).toFixed(1)),
          })),
          facialLandmarksCount: 128,
          alertTriggered: true,
          notes:
            res.reason ||
            "Gemini Vision could not verify an authorized campus identity or visible credential.",
        };
        setLastScanResult(scanObj);
        soundService.playIntrusionSiren(2);

        onTriggerUnrecognizedAlert({
          photoUrl: uploadedImagePreview,
          cameraId: activeCamera.id,
          cameraName: activeCamera.name,
          location: activeCamera.locationDescription,
          reason:
            res.reason ||
            `Unrecognized subject analyzed at ${activeCamera.name}.`,
          threatLevel:
            res.threatLevel === "CRITICAL" ? "CRITICAL" : "HIGH",
        });
      }
    } catch (err: any) {
      setScanError(
        err?.message || "Network error contacting Gemini Vision analysis route."
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleCrossVerifyWithId = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crossVerifyId.trim() || !lastScanResult) return;
    try {
      const result = await onVerifyStudentId({
        credentialId: crossVerifyId.trim(),
        zone: activeCamera.zone,
        cameraId: activeCamera.id,
        aiVerified: lastScanResult.status === "AUTHORIZED_MATCH",
        aiConfidence: lastScanResult.confidenceScore,
      });
      setCrossVerifyStatus(
        `${result.outcome}: ${result.reason}`
      );
    } catch (err: any) {
      setCrossVerifyStatus(err?.message || "Cross-verification failed.");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setScanError(
        "Unsupported file type. Please upload a JPEG, PNG, or WebP photograph."
      );
      return;
    }
    setScanError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400">
            <ScanFace className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                ID Verification, Gemini Vision &amp; Access Log
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold">
                {authorizedPersonnel.length} ENROLLED PROFILES
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Verify Student &amp; Staff IDs across campus zones, inspect live CCTV frames with Gemini Vision, and audit gate entry logs.
            </p>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          <button
            id="subtab-id-verification"
            onClick={() => setActiveSubTab("id_verification")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === "id_verification"
                ? "bg-blue-700 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <IdCard className="w-3.5 h-3.5" />
            <span>ID Verification &amp; Log</span>
          </button>

          <button
            id="subtab-face-scanner"
            onClick={() => setActiveSubTab("scanner")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === "scanner"
                ? "bg-blue-700 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <ScanFace className="w-3.5 h-3.5" />
            <span>AI Vision Scanner</span>
          </button>

          <button
            id="subtab-authorized-roster"
            onClick={() => setActiveSubTab("roster")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === "roster"
                ? "bg-blue-700 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Authorized Roster ({authorizedPersonnel.length})</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: STUDENT ID CHECKPOINT VERIFICATION & ACCESS LOG */}
      {activeSubTab === "id_verification" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Verification Form & Verdict (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Gate &amp; Zone ID Checkpoint
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-blue-700 dark:text-blue-400">
                  ZERO-TRUST CHECK
                </span>
              </div>

              <form onSubmit={handleVerifySubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Student Roll / Employee / Visitor Credential ID
                  </label>
                  <input
                    id="input-credential-id"
                    type="text"
                    value={credentialInput}
                    onChange={(e) => setCredentialInput(e.target.value)}
                    placeholder="e.g. STU-CS-2024-041 or FAC-ENG-108"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                  />
                  {/* Quick-test preset chips */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[
                      { label: "Rohan (Student)", id: "STU-CS-2024-041" },
                      { label: "Dr. Sundaram (Faculty)", id: "FAC-ENG-108" },
                      { label: "Karan (Expired Pass)", id: "VIS-TMP-309" },
                      { label: "Unregistered ID", id: "UNK-999" },
                    ].map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setCredentialInput(preset.id)}
                        className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-[11px] font-mono text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Target Security Zone
                    </label>
                    <select
                      value={checkpointZone}
                      onChange={(e) => setCheckpointZone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                    >
                      {CAMPUS_ZONES.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Checkpoint Camera
                    </label>
                    <select
                      value={checkpointCameraId}
                      onChange={(e) => setCheckpointCameraId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                    >
                      {cameras.map((cam) => (
                        <option key={cam.id} value={cam.id}>
                          {cam.id} — {cam.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {idVerifyError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{idVerifyError}</span>
                  </div>
                )}

                <button
                  id="btn-verify-student-id"
                  type="submit"
                  disabled={isVerifyingId}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-mono font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {isVerifyingId
                      ? "VERIFYING CREDENTIAL..."
                      : "VERIFY CREDENTIAL & LOG ACCESS"}
                  </span>
                </button>
              </form>

              {/* Verification Outcome Card */}
              {lastIdResult && (
                <div
                  id="id-verification-verdict"
                  className={`p-4 rounded-xl border space-y-3 ${
                    lastIdResult.outcome === "GRANTED"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800"
                      : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {lastIdResult.outcome === "GRANTED" ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                      )}
                      <span
                        className={`text-xs font-mono font-bold uppercase ${
                          lastIdResult.outcome === "GRANTED"
                            ? "text-emerald-800 dark:text-emerald-300"
                            : "text-rose-800 dark:text-rose-300"
                        }`}
                      >
                        ACCESS {lastIdResult.outcome}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {lastIdResult.log.id}
                    </span>
                  </div>

                  {lastIdResult.person && (
                    <div className="flex items-center gap-3 pt-1">
                      <img
                        src={lastIdResult.person.photoUrl}
                        alt={lastIdResult.person.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {lastIdResult.person.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate">
                          {lastIdResult.person.rollOrEmployeeId} •{" "}
                          {lastIdResult.person.role}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                          {lastIdResult.person.accessClearance}
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-slate-700 dark:text-slate-200">
                    {lastIdResult.reason}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Campus Access Log Table (7 cols) */}
          <div className="lg:col-span-7">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Real-Time Campus Access Audit Log ({accessLogs.length})
                  </h3>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {(["ALL", "GRANTED", "DENIED"] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setLogOutcomeFilter(filter)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer ${
                        logOutcomeFilter === filter
                          ? filter === "DENIED"
                            ? "bg-rose-600 text-white"
                            : filter === "GRANTED"
                            ? "bg-emerald-600 text-white"
                            : "bg-blue-700 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Filter access log by ID, name, zone, or verification reason..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="overflow-x-auto max-h-[460px] cs-scroll">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 px-3">Credential / Person</th>
                      <th className="py-2.5 px-3">Zone &amp; Cam</th>
                      <th className="py-2.5 px-3">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredLogs.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-8 text-center text-slate-500 dark:text-slate-400"
                        >
                          No access log entries match your current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredLogs.map((entry) => (
                        <tr
                          key={entry.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-950/60"
                        >
                          <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap tabular-nums">
                            {entry.timestamp}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {entry.personName}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              {entry.credentialId} • {entry.method}
                            </div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 max-w-xs truncate">
                              {entry.reason}
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="text-slate-800 dark:text-slate-200 font-medium">
                              {entry.zone}
                            </div>
                            <div className="text-[11px] font-mono text-blue-700 dark:text-blue-400">
                              {entry.cameraId}
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono font-bold text-[11px] ${
                                entry.outcome === "GRANTED"
                                  ? "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                  : "bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                              }`}
                            >
                              {entry.outcome}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: REAL GEMINI AI VISION SCANNER */}
      {activeSubTab === "scanner" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Live Camera Viewfinder & Photo Upload (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                    CCTV NODE: {activeCamera.id} ({activeCamera.name})
                  </span>
                </div>
                <select
                  value={scanCameraId}
                  onChange={(e) => setScanCameraId(e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-mono rounded-lg px-2.5 py-1 focus:outline-none focus:border-blue-600"
                >
                  {cameras.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} - {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Camera Frame */}
              <div className="relative bg-slate-950 flex items-center justify-center min-h-[300px] overflow-hidden">
                <img
                  src={uploadedImagePreview || activeCamera.sampleImage}
                  alt="CCTV frame for Gemini Vision verification"
                  className="w-full max-h-[360px] object-cover"
                />

                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="relative w-44 h-52 border-2 border-dashed border-blue-400/80 rounded-3xl flex items-center justify-center">
                    <div className="absolute -top-3 left-4 bg-slate-950 border border-blue-500 px-2 py-0.5 rounded text-[10px] font-mono text-blue-300 font-bold">
                      GEMINI VISION RETICLE
                    </div>
                    {isScanning && (
                      <div className="absolute inset-x-0 h-1 bg-emerald-400 animate-bounce shadow-[0_0_15px_#10b981]" />
                    )}
                  </div>
                </div>

                <div className="absolute bottom-3 left-3 bg-slate-950/85 border border-slate-800 px-2.5 py-1 rounded text-[11px] font-mono text-slate-200">
                  ZONE: {activeCamera.zone}
                </div>
                <div className="absolute bottom-3 right-3 bg-slate-950/85 border border-slate-800 px-2.5 py-1 rounded text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>GEMINI VISION READY</span>
                </div>
              </div>

              {/* Action Controls */}
              <div className="p-4 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800 space-y-3">
                {scanError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200 flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{scanError}</span>
                    </div>
                    {uploadedImagePreview && (
                      <button
                        onClick={handleRunVisionAnalysis}
                        className="px-2.5 py-1 rounded bg-rose-600 text-white text-[11px] font-mono font-bold shrink-0 cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer border border-slate-300 dark:border-slate-700">
                      <Upload className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Upload Raster Photo (JPEG/PNG)</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>

                    <button
                      onClick={handleRunVisionAnalysis}
                      disabled={isScanning || !uploadedImagePreview}
                      className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <ScanFace className="w-3.5 h-3.5" />
                      <span>
                        {isScanning ? "ANALYZING..." : "Analyze With Gemini Vision"}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={onOpenWebcamTest}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Live Webcam Scan</span>
                    </button>

                    <button
                      onClick={onTriggerIntrusionDrill}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-xs font-semibold transition-all cursor-pointer"
                    >
                      <Siren className="w-3.5 h-3.5" />
                      <span>Run Intrusion Drill</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Verdict & Cross-Check (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Fingerprint className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                    Gemini Vision Verdict
                  </span>
                </div>
                {lastScanResult ? (
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded font-bold ${
                      lastScanResult.status === "AUTHORIZED_MATCH"
                        ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                        : "bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                    }`}
                  >
                    {lastScanResult.status === "AUTHORIZED_MATCH"
                      ? "AUTHORIZED"
                      : "UNRECOGNIZED ALERT"}
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-slate-500">
                    AWAITING IMAGE
                  </span>
                )}
              </div>

              {lastScanResult ? (
                <div className="space-y-4">
                  <div
                    className={`p-4 rounded-xl border space-y-2 ${
                      lastScanResult.status === "AUTHORIZED_MATCH"
                        ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800"
                        : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                        {lastScanResult.status === "AUTHORIZED_MATCH"
                          ? lastScanResult.matchedPerson?.name ||
                            "Authorized Subject"
                          : "UNRECOGNIZED SUBJECT"}
                      </span>
                      <span className="text-xs font-mono font-bold tabular-nums text-blue-700 dark:text-blue-300">
                        {lastScanResult.confidenceScore}% confidence
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200">
                      {lastScanResult.notes}
                    </p>
                  </div>

                  {/* Cross-verify with Student ID */}
                  <form
                    onSubmit={handleCrossVerifyWithId}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <label className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 block uppercase">
                      Cross-Verify &amp; Log Credential ID
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={crossVerifyId}
                        onChange={(e) => setCrossVerifyId(e.target.value)}
                        placeholder="Enter ID e.g. STU-CS-2024-041"
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold cursor-pointer"
                      >
                        Verify &amp; Log
                      </button>
                    </div>
                    {crossVerifyStatus && (
                      <div className="text-[11px] font-mono text-blue-700 dark:text-blue-300">
                        {crossVerifyStatus}
                      </div>
                    )}
                  </form>
                </div>
              ) : (
                <div className="p-6 text-center space-y-2 text-slate-500 dark:text-slate-400">
                  <ScanFace className="w-8 h-8 mx-auto text-blue-600 dark:text-blue-400" />
                  <p className="text-xs">
                    Upload a JPEG/PNG snapshot or launch the live webcam scanner to run Gemini Vision inspection against the Campus Shield directory.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: AUTHORIZED PERSONNEL DIRECTORY */}
      {activeSubTab === "roster" && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search students, faculty, staff by name, roll ID, or department..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-1 rounded-xl">
                {(["ALL", "STUDENT", "FACULTY", "ADMIN_STAFF", "SECURITY"] as const).map(
                  (role) => (
                    <button
                      key={role}
                      onClick={() => setSelectedRoleFilter(role)}
                      className={`px-2.5 py-1 text-[11px] font-mono rounded-lg transition-all cursor-pointer ${
                        selectedRoleFilter === role
                          ? "bg-blue-700 text-white font-bold"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {role === "ALL" ? "All" : role}
                    </button>
                  )
                )}
              </div>

              <button
                id="btn-open-add-person"
                onClick={() => {
                  setEnrollError(null);
                  setIsAddModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition-all shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Register Authorized Person</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredPersonnel.map((person) => (
              <div
                key={person.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="relative">
                      <img
                        src={person.photoUrl}
                        alt={person.name}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <span
                        className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center ${
                          person.status === "ACTIVE"
                            ? "bg-emerald-500"
                            : "bg-rose-500"
                        }`}
                      >
                        <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        {person.role}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                          person.status === "ACTIVE"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {person.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {person.name}
                    </h4>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 block">
                      {person.rollOrEmployeeId}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-300 block mt-1">
                      {person.department}
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>CLEARANCE:</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      {person.accessClearance.split(":")[0]}
                    </span>
                  </div>
                  <div className="truncate">HASH: {person.biometricHash}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: REGISTER NEW AUTHORIZED PERSON */}
      {isAddModalOpen && (
        <div
          onClick={() => setIsAddModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <IdCard className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                  Register Authorized Individual
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {enrollError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200">
                {enrollError}
              </div>
            )}

            <form onSubmit={handleCreatePerson} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Srimathy Ramanathan"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Roll Number or Employee Badge ID
                </label>
                <input
                  type="text"
                  required
                  value={newRollId}
                  onChange={(e) => setNewRollId(e.target.value)}
                  placeholder="e.g. STU-AI-2026-104"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Role
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) =>
                      setNewRole(e.target.value as AuthorizedPerson["role"])
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white font-mono"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="FACULTY">Faculty</option>
                    <option value="ADMIN_STAFF">Admin Staff</option>
                    <option value="SECURITY">Security</option>
                    <option value="REGISTERED_VISITOR">Registered Visitor</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Access Clearance
                </label>
                <input
                  type="text"
                  value={newClearance}
                  onChange={(e) => setNewClearance(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isEnrolling}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-mono font-bold transition-all cursor-pointer"
                >
                  {isEnrolling ? "Enrolling..." : "Enroll Individual"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
