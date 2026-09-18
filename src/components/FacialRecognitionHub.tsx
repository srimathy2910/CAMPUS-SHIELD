import React, { useState } from "react";
import {
  ScanFace,
  UserCheck,
  UserX,
  ShieldAlert,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Camera,
  RefreshCw,
  Sparkles,
  Award,
  IdCard,
  Building,
  Upload,
  ArrowRight,
  Fingerprint,
  Info,
} from "lucide-react";
import { AuthorizedPerson, CCTVCamera, FaceRecognitionScanResult } from "../types";
import { soundService } from "../services/audioAlarm";
import { generateAuthorizedAvatar } from "../data/campusData";

interface FacialRecognitionHubProps {
  authorizedPersonnel: AuthorizedPerson[];
  onAddAuthorizedPerson: (person: AuthorizedPerson) => void;
  cameras: CCTVCamera[];
  onTriggerUnrecognizedAlert: (payload: {
    photoUrl: string;
    cameraId: string;
    cameraName: string;
    location: string;
    reason: string;
    threatLevel: "HIGH" | "CRITICAL";
  }) => void;
  onOpenWebcamTest: () => void;
}

export const FacialRecognitionHub: React.FC<FacialRecognitionHubProps> = ({
  authorizedPersonnel,
  onAddAuthorizedPerson,
  cameras,
  onTriggerUnrecognizedAlert,
  onOpenWebcamTest,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"roster" | "scanner">("scanner");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>("ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Person Form State
  const [newName, setNewName] = useState("");
  const [newRollId, setNewRollId] = useState("");
  const [newRole, setNewRole] = useState<AuthorizedPerson["role"]>("STUDENT");
  const [newDept, setNewDept] = useState("Computer Science & AI");
  const [newClearance, setNewClearance] = useState("Tier 3: Standard Academic Access");

  // Scanner State
  const [scanCameraId, setScanCameraId] = useState<string>(cameras[0]?.id || "CAM-01");
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanResult, setLastScanResult] = useState<FaceRecognitionScanResult | null>(null);
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);

  const activeCamera = cameras.find((c) => c.id === scanCameraId) || cameras[0];

  // Filtered Authorized Personnel
  const filteredPersonnel = authorizedPersonnel.filter((person) => {
    const matchesQuery =
      person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.rollOrEmployeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = selectedRoleFilter === "ALL" || person.role === selectedRoleFilter;
    return matchesQuery && matchesRole;
  });

  // Handle Add Person Submit
  const handleCreatePerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRollId.trim()) return;

    const color =
      newRole === "FACULTY"
        ? "#0284c7"
        : newRole === "STUDENT"
        ? "#4f46e5"
        : newRole === "ADMIN_STAFF"
        ? "#059669"
        : newRole === "SECURITY"
        ? "#e11d48"
        : "#d97706";

    const newPerson: AuthorizedPerson = {
      id: `AUTH-${Date.now().toString().slice(-4)}`,
      name: newName,
      rollOrEmployeeId: newRollId,
      role: newRole,
      department: newDept,
      photoUrl: generateAuthorizedAvatar(newName, newRole, newDept, color),
      accessClearance: newClearance,
      biometricHash: `BIO-HASH-${Math.floor(10000 + Math.random() * 90000)}-${newRollId.replace(/[^A-Z0-9]/gi, "")}`,
      registeredDate: new Date().toISOString().split("T")[0],
      status: "ACTIVE",
      allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub"],
    };

    onAddAuthorizedPerson(newPerson);
    setNewName("");
    setNewRollId("");
    setIsAddModalOpen(false);
    soundService.playRadioChirp();
  };

  // Run Facial Comparison Test
  const handleRunFaceComparison = async (type: "match_student" | "match_faculty" | "unrecognized" | "custom_upload") => {
    setIsScanning(true);
    soundService.playRadioChirp();

    let targetPersonName: string | undefined = undefined;
    let imageToScan = activeCamera.sampleImage;

    if (type === "match_student") {
      targetPersonName = "Rohan Mehta";
      imageToScan = authorizedPersonnel.find((p) => p.name === "Rohan Mehta")?.photoUrl || activeCamera.sampleImage;
    } else if (type === "match_faculty") {
      targetPersonName = "Dr. Rajeshwari Sundaram";
      imageToScan = authorizedPersonnel.find((p) => p.name === "Dr. Rajeshwari Sundaram")?.photoUrl || activeCamera.sampleImage;
    } else if (type === "custom_upload" && uploadedImagePreview) {
      imageToScan = uploadedImagePreview;
    }

    try {
      const response = await fetch("/api/facial-recognition/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imageToScan,
          cameraId: activeCamera.id,
          cameraName: activeCamera.name,
          location: activeCamera.locationDescription,
          matchTargetName: targetPersonName,
        }),
      });

      const data = await response.json();
      const res = data.result;

      if (res?.isAuthorizedMatch && targetPersonName) {
        const matched = authorizedPersonnel.find((p) => p.name.toLowerCase().includes(targetPersonName!.toLowerCase())) || authorizedPersonnel[1];
        const scanObj: FaceRecognitionScanResult = {
          id: `SCAN-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
          cameraId: activeCamera.id,
          cameraName: activeCamera.name,
          location: activeCamera.locationDescription,
          photoUrl: imageToScan,
          status: "AUTHORIZED_MATCH",
          matchedPerson: matched,
          confidenceScore: res.confidenceScore || 97.8,
          topCandidateMatches: [
            { personId: matched.id, name: matched.name, role: matched.role, score: res.confidenceScore || 97.8 },
            { personId: authorizedPersonnel[0].id, name: authorizedPersonnel[0].name, role: authorizedPersonnel[0].role, score: 32.1 },
          ],
          facialLandmarksCount: 128,
          alertTriggered: false,
          notes: `Face verified against authorized database: ${matched.name} (${matched.rollOrEmployeeId}) - Access Granted.`,
        };
        setLastScanResult(scanObj);
        soundService.playRadioChirp();
      } else {
        // UNRECOGNIZED FACE -> Trigger Alert!
        const scanObj: FaceRecognitionScanResult = {
          id: `SCAN-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
          cameraId: activeCamera.id,
          cameraName: activeCamera.name,
          location: activeCamera.locationDescription,
          photoUrl: imageToScan,
          status: "UNRECOGNIZED_PERSON",
          confidenceScore: res?.confidenceScore || 14.5,
          topCandidateMatches: authorizedPersonnel.slice(0, 3).map((p, idx) => ({
            personId: p.id,
            name: p.name,
            role: p.role,
            score: Number((18 - idx * 4.2).toFixed(1)),
          })),
          facialLandmarksCount: 128,
          alertTriggered: true,
          notes: "CRITICAL: Facial recognition scan failed to find any matching authorized student, faculty, or staff member in the college database.",
        };
        setLastScanResult(scanObj);
        soundService.playIntrusionSiren(3);

        // Notify parent to trigger campus intrusion alert and auto-track!
        onTriggerUnrecognizedAlert({
          photoUrl: imageToScan,
          cameraId: activeCamera.id,
          cameraName: activeCamera.name,
          location: activeCamera.locationDescription,
          reason: `Unrecognized face detected by CCTV biometric scanner on ${activeCamera.name}. Zero match found in authorized college database (Top similarity: ${scanObj.confidenceScore}%).`,
          threatLevel: "HIGH",
        });
      }
    } catch (err) {
      console.error("Facial scan failure:", err);
    } finally {
      setIsScanning(false);
    }
  };

  // Handle image upload from file input
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-indigo-400">
            <ScanFace className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white font-mono">
                COLLEGE FACIAL RECOGNITION & BIOMETRIC AUTHENTICATION HUB
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700">
                128-D VECTOR ENGINE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Continuously verifies faces on college CCTV cameras against the authorized roster. Unrecognized faces trigger instant intrusion alarms and automated camera tracking.
            </p>
          </div>
        </div>

        {/* Sub-Tabs: Scanner vs Roster */}
        <div className="flex items-center gap-2">
          <button
            id="subtab-face-scanner"
            onClick={() => setActiveSubTab("scanner")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
              activeSubTab === "scanner"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40"
                : "bg-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <ScanFace className="w-3.5 h-3.5" />
            <span>Biometric Scanner</span>
          </button>
          <button
            id="subtab-authorized-roster"
            onClick={() => setActiveSubTab("roster")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
              activeSubTab === "roster"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40"
                : "bg-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Authorized Roster ({authorizedPersonnel.length})</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: BIOMETRIC SCANNER & FACE COMPARISON */}
      {activeSubTab === "scanner" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Live Scan Camera Viewfinder & Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
              {/* Scan HUD Header */}
              <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-mono font-bold text-slate-200">
                    CCTV SCAN SOURCE: {activeCamera.id} ({activeCamera.name})
                  </span>
                </div>
                <select
                  value={scanCameraId}
                  onChange={(e) => setScanCameraId(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono rounded px-2 py-1 focus:outline-none focus:border-cyan-400"
                >
                  {cameras.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} - {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Viewfinder Image */}
              <div className="relative bg-black flex items-center justify-center min-h-[320px] overflow-hidden group">
                <img
                  src={uploadedImagePreview || activeCamera.sampleImage}
                  alt="CCTV frame for facial recognition"
                  className="w-full max-h-[380px] object-cover"
                />

                {/* Facial Recognition Mesh Overlay */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="relative w-48 h-56 border-2 border-dashed border-cyan-400/70 rounded-3xl flex items-center justify-center">
                    <div className="absolute -top-3 left-4 bg-cyan-950 border border-cyan-500 px-2 py-0.5 rounded text-[10px] font-mono text-cyan-300 font-bold">
                      SCAN RETICLE
                    </div>
                    {/* Crosshair markers */}
                    <div className="w-full h-[1px] bg-cyan-400/30"></div>
                    <div className="absolute h-full w-[1px] bg-cyan-400/30"></div>
                    {isScanning && (
                      <div className="absolute inset-x-0 h-1 bg-cyan-400 animate-bounce shadow-[0_0_15px_#22d3ee]"></div>
                    )}
                  </div>
                </div>

                {/* Status HUD tags */}
                <div className="absolute bottom-3 left-3 bg-slate-950/80 border border-slate-800 px-2.5 py-1 rounded text-[11px] font-mono text-slate-300">
                  <span>ZONE: {activeCamera.zone}</span>
                </div>
                <div className="absolute bottom-3 right-3 bg-slate-950/80 border border-slate-800 px-2.5 py-1 rounded text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>AI FACIAL RECOGNITION ONLINE</span>
                </div>
              </div>

              {/* Interactive Test Action Controls */}
              <div className="p-4 bg-slate-950/70 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>INSTANT BIOMETRIC BENCHMARK TESTS:</span>
                  <span>Select an authorized member or unrecognized scenario:</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    id="btn-test-rohan"
                    onClick={() => handleRunFaceComparison("match_student")}
                    disabled={isScanning}
                    className="flex flex-col items-start p-2.5 rounded-xl bg-slate-900 border border-indigo-700/50 hover:border-indigo-500 text-left transition-all hover:bg-slate-800"
                  >
                    <span className="text-xs font-bold text-indigo-300 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                      Test Student Face
                    </span>
                    <span className="text-[11px] text-slate-300 mt-0.5">Rohan Mehta</span>
                    <span className="text-[10px] font-mono text-emerald-400">Expect: Authorized Match ✓</span>
                  </button>

                  <button
                    id="btn-test-faculty"
                    onClick={() => handleRunFaceComparison("match_faculty")}
                    disabled={isScanning}
                    className="flex flex-col items-start p-2.5 rounded-xl bg-slate-900 border border-sky-700/50 hover:border-sky-500 text-left transition-all hover:bg-slate-800"
                  >
                    <span className="text-xs font-bold text-sky-300 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                      Test Faculty Face
                    </span>
                    <span className="text-[11px] text-slate-300 mt-0.5">Dr. R. Sundaram</span>
                    <span className="text-[10px] font-mono text-emerald-400">Expect: Authorized Match ✓</span>
                  </button>

                  <button
                    id="btn-test-unrecognized"
                    onClick={() => handleRunFaceComparison("unrecognized")}
                    disabled={isScanning}
                    className="flex flex-col items-start p-2.5 rounded-xl bg-rose-950/40 border border-rose-700/60 hover:border-rose-500 text-left transition-all hover:bg-rose-900/40"
                  >
                    <span className="text-xs font-bold text-rose-300 flex items-center gap-1">
                      <UserX className="w-3.5 h-3.5 text-rose-400" />
                      Test Unrecognized Face
                    </span>
                    <span className="text-[11px] text-rose-200 mt-0.5">Unknown Person</span>
                    <span className="text-[10px] font-mono text-rose-400 font-bold">Expect: ALARM TRIGGER ⚠️</span>
                  </button>
                </div>

                {/* Upload or webcam buttons */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono cursor-pointer transition-all border border-slate-700">
                      <Upload className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Upload Face Photo</span>
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                    {uploadedImagePreview && (
                      <button
                        onClick={() => handleRunFaceComparison("custom_upload")}
                        disabled={isScanning}
                        className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold transition-all"
                      >
                        Compare Uploaded Face
                      </button>
                    )}
                  </div>

                  <button
                    onClick={onOpenWebcamTest}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950 border border-indigo-700 text-indigo-300 hover:text-white text-xs font-mono transition-all"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Test With Live Webcam</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Facial Recognition Comparison Outcome Card (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Fingerprint className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                    BIOMETRIC MATCH VERDICT
                  </span>
                </div>
                {lastScanResult ? (
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      lastScanResult.status === "AUTHORIZED_MATCH"
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-700"
                        : "bg-rose-950 text-rose-300 border border-rose-700"
                    }`}
                  >
                    {lastScanResult.status === "AUTHORIZED_MATCH" ? "AUTHORIZED PASS" : "UNRECOGNIZED ALERT"}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-slate-400">READY TO SCAN</span>
                )}
              </div>

              {lastScanResult ? (
                <div className="space-y-4">
                  {/* Verdict Display */}
                  {lastScanResult.status === "AUTHORIZED_MATCH" && lastScanResult.matchedPerson ? (
                    <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-700/60 space-y-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={lastScanResult.matchedPerson.photoUrl}
                          alt={lastScanResult.matchedPerson.name}
                          className="w-14 h-14 rounded-xl border border-emerald-500 object-cover shadow-md"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-bold text-white font-mono">
                              AUTHORIZED COLLEGE MEMBER
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-emerald-200 font-sans mt-0.5">
                            {lastScanResult.matchedPerson.name}
                          </h4>
                          <span className="text-[11px] font-mono text-slate-300">
                            {lastScanResult.matchedPerson.rollOrEmployeeId} • {lastScanResult.matchedPerson.department}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                        <div className="p-2 rounded bg-slate-950/70 border border-slate-800">
                          <span className="text-slate-400 text-[10px] block">MATCH CONFIDENCE</span>
                          <span className="text-emerald-300 font-bold text-sm">
                            {lastScanResult.confidenceScore}%
                          </span>
                        </div>
                        <div className="p-2 rounded bg-slate-950/70 border border-slate-800">
                          <span className="text-slate-400 text-[10px] block">ACCESS STATUS</span>
                          <span className="text-emerald-400 font-semibold text-xs">
                            CLEARED (PASS)
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 font-sans">{lastScanResult.notes}</p>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-600/70 space-y-3">
                      <div className="flex items-center gap-2 text-rose-300 font-mono font-bold text-xs">
                        <ShieldAlert className="w-5 h-5 text-rose-500 animate-pulse" />
                        <span>UNRECOGNIZED FACE - NOT FOUND IN DATABASE!</span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-black/50 border border-rose-800/60 text-xs text-rose-200 font-mono">
                        <div>MAX ROSTER SIMILARITY: {lastScanResult.confidenceScore}% (THRESHOLD: &gt; 75%)</div>
                        <div className="text-[11px] text-slate-300 mt-1 font-sans">
                          Person does not possess authorized college biometric credentials. Access rejected at {lastScanResult.cameraName}.
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-rose-900/40 border border-rose-700 text-xs text-white font-sans space-y-1">
                        <div className="font-bold flex items-center gap-1.5 text-rose-300">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          AUTOMATIC RESPONSES EXECUTED:
                        </div>
                        <ul className="list-disc list-inside text-[11px] text-slate-200 space-y-0.5 font-mono">
                          <li>Photo captured and forwarded to Personal Security Dashboard</li>
                          <li>Automated camera tracking locked suspect onto upcoming camera</li>
                          <li>Radio dispatch transmitted to on-duty sector patrol guards</li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Database Comparison Breakdown */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      COMPARISON AGAINST AUTHORIZED ROSTER ({authorizedPersonnel.length} PROFILES)
                    </span>
                    <div className="space-y-1.5">
                      {lastScanResult.topCandidateMatches.map((cand, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs font-mono p-2 rounded-lg bg-slate-950 border border-slate-800"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400 text-[10px]">#{idx + 1}</span>
                            <span className="text-white font-semibold">{cand.name}</span>
                            <span className="text-[10px] text-slate-400">({cand.role})</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${cand.score > 75 ? "bg-emerald-500" : "bg-slate-600"}`}
                                style={{ width: `${Math.min(cand.score, 100)}%` }}
                              ></div>
                            </div>
                            <span
                              className={`text-[11px] font-bold ${
                                cand.score > 75 ? "text-emerald-400" : "text-slate-400"
                              }`}
                            >
                              {cand.score}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center space-y-2 text-slate-400">
                  <ScanFace className="w-8 h-8 mx-auto text-slate-500 animate-pulse" />
                  <p className="text-xs font-mono">
                    Select a preset on the left or upload an image to run a facial recognition verification against the college database.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: AUTHORIZED PERSONNEL DATABASE */}
      {activeSubTab === "roster" && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-xl">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search authorized students, professors, staff by name or roll ID..."
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-sans"
              />
            </div>

            {/* Role Filter */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 p-1 rounded-xl">
                {(["ALL", "STUDENT", "FACULTY", "ADMIN_STAFF", "SECURITY"] as const).map((role) => (
                  <button
                    key={role}
                    onClick={() => setSelectedRoleFilter(role)}
                    className={`px-2.5 py-1 text-[11px] font-mono rounded-lg transition-all ${
                      selectedRoleFilter === role
                        ? "bg-indigo-600 text-white font-bold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {role === "ALL" ? "All Roles" : role}
                  </button>
                ))}
              </div>

              {/* Add Person Button */}
              <button
                id="btn-open-add-person"
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-bold transition-all shadow-md shadow-indigo-950/50"
              >
                <Plus className="w-4 h-4" />
                <span>Register Authorized Person</span>
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredPersonnel.map((person) => (
              <div
                key={person.id}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col justify-between hover:border-slate-700 transition-all group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="relative">
                      <img
                        src={person.photoUrl}
                        alt={person.name}
                        className="w-16 h-16 rounded-xl object-cover border border-slate-700 shadow"
                      />
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center">
                        <CheckCircle2 className="w-2.5 h-2.5 text-black" />
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        person.role === "FACULTY"
                          ? "bg-sky-950 text-sky-300 border border-sky-800"
                          : person.role === "STUDENT"
                          ? "bg-indigo-950 text-indigo-300 border border-indigo-800"
                          : person.role === "SECURITY"
                          ? "bg-rose-950 text-rose-300 border border-rose-800"
                          : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                      }`}
                    >
                      {person.role}
                    </span>
                  </div>

                  <div className="mt-3">
                    <h4 className="text-sm font-bold text-white font-sans group-hover:text-indigo-300 transition-colors">
                      {person.name}
                    </h4>
                    <span className="text-[11px] font-mono text-slate-400 block">{person.rollOrEmployeeId}</span>
                    <span className="text-xs text-slate-300 font-sans block mt-1">{person.department}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5 text-[10px] font-mono text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>CLEARANCE:</span>
                    <span className="text-emerald-400 font-semibold">{person.accessClearance.split(":")[0]}</span>
                  </div>
                  <div className="truncate text-slate-500">HASH: {person.biometricHash}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: REGISTER NEW AUTHORIZED PERSON */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <IdCard className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-white font-mono">
                  REGISTER NEW AUTHORIZED COLLEGE INDIVIDUAL
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePerson} className="space-y-3">
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Srimathy Ramanathan"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">
                  Roll Number or Employee Badge ID
                </label>
                <input
                  type="text"
                  required
                  value={newRollId}
                  onChange={(e) => setNewRollId(e.target.value)}
                  placeholder="e.g. STU-AI-2026-104 or FAC-MATH-88"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-mono text-slate-300 block mb-1">Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="FACULTY">Faculty / Professor</option>
                    <option value="ADMIN_STAFF">Admin Staff</option>
                    <option value="SECURITY">Security Guard</option>
                    <option value="REGISTERED_VISITOR">Registered Visitor</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-mono text-slate-300 block mb-1">Department</label>
                  <input
                    type="text"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    placeholder="e.g. Robotics & AI"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Access Clearance</label>
                <input
                  type="text"
                  value={newClearance}
                  onChange={(e) => setNewClearance(e.target.value)}
                  placeholder="e.g. Tier 1: 24/7 Full Campus"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold transition-all shadow-md shadow-indigo-950/50"
                >
                  Enroll In Biometric Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
