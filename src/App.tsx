import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { PersonalDashboard } from "./components/PersonalDashboard";
import { ControlRoomGrid } from "./components/ControlRoomGrid";
import { CameraHandoffTracker } from "./components/CameraHandoffTracker";
import { StaffDispatchCenter } from "./components/StaffDispatchCenter";
import { FacialRecognitionHub } from "./components/FacialRecognitionHub";
import { WebcamCctvModal } from "./components/WebcamCctvModal";
import { IntrusionAlertBanner } from "./components/IntrusionAlertBanner";
import {
  initialCameras,
  initialSecurityStaff,
  initialIncident,
  initialAuthorizedPersonnel,
  generateCCTVFrame,
} from "./data/campusData";
import { CCTVCamera, IntrusionIncident, DispatchMessage, SecurityStaff, AuthorizedPerson } from "./types";
import { soundService } from "./services/audioAlarm";

export default function App() {
  const [activeTab, setActiveTab] = useState<"personal" | "control_room" | "tracking" | "dispatch" | "face_recognition">("personal");
  const [cameras, setCameras] = useState<CCTVCamera[]>(initialCameras);
  const [securityStaff, setSecurityStaff] = useState<SecurityStaff[]>(initialSecurityStaff);
  const [authorizedPersonnel, setAuthorizedPersonnel] = useState<AuthorizedPerson[]>(initialAuthorizedPersonnel);
  const [incident, setIncident] = useState<IntrusionIncident | null>(initialIncident);
  const [activeCameraId, setActiveCameraId] = useState<string>("CAM-01");
  const [isWebcamModalOpen, setIsWebcamModalOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Play initial brief radio sound on load if unmuted
  useEffect(() => {
    const timer = setTimeout(() => {
      soundService.playRadioChirp();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  // Quick toast helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // 1. Advance Suspect to Upcoming Camera (Automated Multi-Camera Handoff)
  const handleTriggerHandoffNext = () => {
    if (!incident) return;

    const currentCam = cameras.find((c) => c.id === incident.target.currentCameraId) || incident.currentCamera;
    
    // Find next connected camera in path (cycles smoothly through campus network)
    const nextCamId = currentCam.connectedCameraIds[0] || "CAM-03";
    const nextCam = cameras.find((c) => c.id === nextCamId) || cameras[2];

    const newTime = new Date().toLocaleTimeString();
    const newSnapshot = generateCCTVFrame(nextCam.id, nextCam.name, true, incident.trajectory.length + 1);

    // Calculate heading and distance
    const totalDist = (incident.trajectory.length + 1) * 38;
    const headings = [48, 72, 115, 160, 210, 280, 330];
    const newHeading = headings[(incident.trajectory.length) % headings.length];

    // Update cameras to show intrusion on new camera and clear previous
    setCameras((prev) =>
      prev.map((cam) => {
        if (cam.id === nextCam.id) {
          return { ...cam, status: "ALERT_LOCK", sampleImage: newSnapshot };
        }
        if (cam.id === currentCam.id) {
          return {
            ...cam,
            status: "ONLINE",
            sampleImage: generateCCTVFrame(cam.id, cam.name, false, 2),
          };
        }
        return cam;
      })
    );

    // Create new trajectory step
    const newStep = {
      stepNumber: incident.trajectory.length + 1,
      cameraId: nextCam.id,
      cameraName: nextCam.name,
      location: nextCam.locationDescription,
      timestamp: newTime,
      snapshotUrl: newSnapshot,
      status: "CURRENT_LOCK" as const,
      dwellTimeSeconds: 30,
      direction: `Moving across ${nextCam.zone} toward next CCTV node (Heading: 0${newHeading}° NE)`,
      headingDegrees: newHeading,
      campusCoordinates: { x: nextCam.mapCoordinates.x, y: nextCam.mapCoordinates.y },
    };

    // Auto-generate dispatch to security staff with new location
    const newDispatch: DispatchMessage = {
      id: `DSP-${Date.now()}`,
      timestamp: newTime,
      targetId: incident.target.id,
      sender: `CCTV MESH SENTRY (${nextCam.id})`,
      recipientGroup: "Control Room Console & Sector Patrol Guards",
      channel: "RADIO_BROADCAST",
      location: `${nextCam.name} (${nextCam.locationDescription})`,
      cameraId: nextCam.id,
      cameraName: nextCam.name,
      content: `[AUTO-CAMERA TRACKING HANDOFF] Visual contact maintained! Suspect seamlessly switched to ${nextCam.name} (${nextCam.locationDescription}). Coordinates: X:${nextCam.mapCoordinates.x}% Y:${nextCam.mapCoordinates.y}%. All sector units converge.`,
      photoUrl: newSnapshot,
      deliveredToCount: 6,
      status: "TRANSMITTED",
      replies: [
        {
          author: "Officer Sarah (Bravo Sector)",
          role: "Patrol Guard",
          text: `Visual lock acquired on camera ${nextCam.id}. Moving to flank suspect.`,
          time: newTime,
        },
      ],
    };

    setIncident((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        target: {
          ...prev.target,
          currentCameraId: nextCam.id,
          posture: `Detected on ${nextCam.id} entering ${nextCam.zone}`,
        },
        currentCamera: nextCam,
        trajectory: [
          ...prev.trajectory.map((s) => ({ ...s, status: "PAST" as const })),
          newStep,
        ],
        dispatches: [newDispatch, ...prev.dispatches],
        telemetry: {
          isAutoTrackingActive: true,
          autoSwitchCountdownSec: 8,
          currentCoordinates: { x: nextCam.mapCoordinates.x, y: nextCam.mapCoordinates.y },
          headingDegrees: newHeading,
          velocityMps: 1.4,
          distanceTraversedMeters: totalDist,
          proximityToCriticalPoints: [
            { name: "Science Lab Robotics Hall", distanceMeters: Math.max(15, 65 - incident.trajectory.length * 10), risk: "ELEVATED" },
            { name: "Central Server Room & Records", distanceMeters: Math.max(30, 140 - incident.trajectory.length * 15), risk: "CRITICAL" },
            { name: "Student Dining Complex", distanceMeters: 210, risk: "LOW" },
          ],
          isTransitioningCamera: false,
        },
      };
    });

    setActiveCameraId(nextCam.id);
    soundService.playHandoffLockSound();
    showToast(`Suspect followed by upcoming camera: ${nextCam.id} (${nextCam.name})`);
  };

  // Add Authorized Person Handler
  const handleAddAuthorizedPerson = (newPerson: AuthorizedPerson) => {
    setAuthorizedPersonnel((prev) => [newPerson, ...prev]);
    showToast(`Authorized individual "${newPerson.name}" successfully enrolled in college biometric database.`);
  };

  // Trigger Unrecognized Face Alert Handler (from Facial Recognition Scanner)
  const handleTriggerUnrecognizedAlert = (payload: {
    photoUrl: string;
    cameraId: string;
    cameraName: string;
    location: string;
    reason: string;
    threatLevel: "HIGH" | "CRITICAL";
  }) => {
    const newTime = new Date().toLocaleTimeString();
    const cam = cameras.find((c) => c.id === payload.cameraId) || cameras[0];

    const newTarget = {
      id: `UNK-FACE-${Date.now().toString().slice(-4)}`,
      codeName: "UNRECOGNIZED TRESPASSER",
      apparel: "Dark casual windbreaker / unauthorized attire without valid college lanyard",
      physicalFeatures: "Unrecognized facial structure (zero match in authorized student/staff database)",
      accessories: "Carrying shoulder pack, no RFID card swiped",
      posture: "Moving past camera turnstile without badge authentication",
      threatLevel: payload.threatLevel,
      unauthorizedReason: payload.reason,
      photoUrl: payload.photoUrl,
      firstDetectedTime: newTime,
      firstCameraId: cam.id,
      currentCameraId: cam.id,
      status: "TRACKING_ACTIVE" as const,
      faceRecognitionStatus: "UNRECOGNIZED" as const,
      facialMatchConfidence: 14.2,
    };

    const newTrajectory = [
      {
        stepNumber: 1,
        cameraId: cam.id,
        cameraName: cam.name,
        location: cam.locationDescription,
        timestamp: newTime,
        snapshotUrl: payload.photoUrl,
        status: "CURRENT_LOCK" as const,
        dwellTimeSeconds: 20,
        direction: "Heading toward Academic Quadrangle",
        headingDegrees: 48,
        campusCoordinates: { x: cam.mapCoordinates.x, y: cam.mapCoordinates.y },
      },
    ];

    const newDispatch: DispatchMessage = {
      id: `DSP-${Date.now()}`,
      timestamp: newTime,
      targetId: newTarget.id,
      sender: `BIOMETRIC CCTV MESH (${cam.id})`,
      recipientGroup: "Personal VIP Dashboard & Control Room Staff",
      channel: "PERSONAL_DASHBOARD",
      location: `${cam.name} (${cam.locationDescription})`,
      cameraId: cam.id,
      cameraName: cam.name,
      content: `[FACIAL RECOGNITION ALARM] Unrecognized person detected at ${cam.name}! Zero match in authorized college database. Suspect photo forwarded to Personal Dashboard. Automated camera tracking initiated.`,
      photoUrl: payload.photoUrl,
      deliveredToCount: 6,
      status: "TRANSMITTED",
      replies: [
        {
          author: "Control Room Chief",
          role: "Operator",
          text: "Facial scan alert received. Biometric vector logged as unrecognized. Following suspect on upcoming cameras.",
          time: newTime,
        },
      ],
    };

    setCameras((prev) =>
      prev.map((c) =>
        c.id === cam.id
          ? { ...c, status: "ALERT_LOCK", sampleImage: payload.photoUrl }
          : c
      )
    );

    setIncident({
      id: `INC-BIO-${Date.now().toString().slice(-4)}`,
      timestamp: newTime,
      target: newTarget,
      originCamera: cam,
      currentCamera: cam,
      trajectory: newTrajectory,
      dispatches: [newDispatch],
      isAcknowledgedByPersonalDashboard: false,
      isLockdownActive: false,
      telemetry: {
        isAutoTrackingActive: true,
        autoSwitchCountdownSec: 8,
        currentCoordinates: { x: cam.mapCoordinates.x, y: cam.mapCoordinates.y },
        headingDegrees: 48,
        velocityMps: 1.4,
        distanceTraversedMeters: 25,
        proximityToCriticalPoints: [
          { name: "Science Lab Robotics Hall", distanceMeters: 65, risk: "ELEVATED" },
          { name: "Central Server Room & Records", distanceMeters: 140, risk: "CRITICAL" },
          { name: "Student Dining Complex", distanceMeters: 210, risk: "LOW" },
        ],
        isTransitioningCamera: false,
      },
    });

    setActiveCameraId(cam.id);
    setActiveTab("personal");
    soundService.playIntrusionSiren(3);
    showToast("UNRECOGNIZED PERSON DETECTED: Alert & Photo dispatched to Personal Dashboard!");
  };

  // 2. Acknowledge Alert by Personal Dashboard
  const handleAcknowledgeAlert = () => {
    if (!incident) return;
    setIncident((prev) => (prev ? { ...prev, isAcknowledgedByPersonalDashboard: true } : null));
    soundService.playRadioChirp();
    showToast("Intrusion Alert Acknowledged by Personal Security Dashboard.");
  };

  // 3. Campus Lockdown Toggle
  const handleTriggerLockdown = () => {
    if (!incident) return;
    const newStatus = !incident.isLockdownActive;
    setIncident((prev) => (prev ? { ...prev, isLockdownActive: newStatus } : null));
    soundService.playRadioChirp();
    showToast(
      newStatus
        ? "CAMPUS SECURITY LOCKDOWN ARMED: Sector Gates & Electronic Turnstiles Sealed."
        : "CAMPUS LOCKDOWN DISARMED: Gates returned to standard access mode."
    );
  };

  // 4. Quick Dispatch from Personal Dashboard
  const handleDispatchQuickResponse = (customNote?: string) => {
    if (!incident) return;
    const newTime = new Date().toLocaleTimeString();
    const currentCam = cameras.find((c) => c.id === incident.target.currentCameraId) || incident.currentCamera;

    const messageContent = customNote
      ? `[PERSONAL DASHBOARD DIRECTIVE] ${customNote} - Location: ${currentCam.name} (${currentCam.locationDescription}).`
      : `[EXECUTIVE ORDER] Chief Security Officer has issued immediate intercept directive for target at ${currentCam.name}.`;

    const newDispatch: DispatchMessage = {
      id: `DSP-${Date.now()}`,
      timestamp: newTime,
      targetId: incident.target.id,
      sender: "CHIEF OFFICER (PERSONAL DASHBOARD)",
      recipientGroup: "Quick Reaction Team & Field Guards",
      channel: "PERSONAL_DASHBOARD",
      location: `${currentCam.name} (${currentCam.locationDescription})`,
      cameraId: currentCam.id,
      cameraName: currentCam.name,
      content: messageContent,
      photoUrl: incident.target.photoUrl,
      deliveredToCount: 5,
      status: "TRANSMITTED",
      replies: [
        {
          author: "Captain Arjun (QRT Mobile 1)",
          role: "QRT Lead",
          text: "Copy Chief. Intercept unit rolling out to location now.",
          time: newTime,
        },
      ],
    };

    setIncident((prev) => (prev ? { ...prev, dispatches: [newDispatch, ...prev.dispatches] } : null));
    soundService.playRadioChirp();
    showToast("Emergency Dispatch transmitted to all security guards and control room!");
  };

  // 5. Camera Deterrent Siren
  const handleTriggerCameraSiren = (cameraId: string) => {
    soundService.playIntrusionSiren(3);
    showToast(`Deterrent Strobe & Audible Alarm broadcast on ${cameraId}!`);
  };

  // 6. Broadcast Message from Staff Dispatch Center
  const handleSendBroadcast = (messageText: string, recipientGroup: string) => {
    if (!incident) return;
    const newTime = new Date().toLocaleTimeString();
    const currentCam = cameras.find((c) => c.id === incident.target.currentCameraId) || incident.currentCamera;

    const newDispatch: DispatchMessage = {
      id: `DSP-${Date.now()}`,
      timestamp: newTime,
      targetId: incident.target.id,
      sender: "CONTROL ROOM DESK",
      recipientGroup: recipientGroup.replace(/_/g, " "),
      channel: "RADIO_BROADCAST",
      location: `${currentCam.name} (${currentCam.locationDescription})`,
      cameraId: currentCam.id,
      cameraName: currentCam.name,
      content: `${messageText} [CCTV Location: ${currentCam.name}]`,
      photoUrl: incident.target.photoUrl,
      deliveredToCount: 7,
      status: "TRANSMITTED",
      replies: [
        {
          author: "Officer Priya (Control Base)",
          role: "Operator",
          text: "Message logged and echoed across guard TETRA channels.",
          time: newTime,
        },
      ],
    };

    setIncident((prev) => (prev ? { ...prev, dispatches: [newDispatch, ...prev.dispatches] } : null));
    showToast("Broadcast transmitted to security units!");
  };

  // 7. Dispatch Specific Officer
  const handleDispatchOfficer = (officerId: string) => {
    setSecurityStaff((prev) =>
      prev.map((s) => (s.id === officerId ? { ...s, status: "INTERCEPTING" } : s))
    );
    const officer = securityStaff.find((s) => s.id === officerId);
    soundService.playRadioChirp();
    showToast(`${officer?.name || "Officer"} dispatched specifically to target location!`);
  };

  // 8. Simulate Intrusion Incident at random camera or North Gate
  const handleSimulateIntrusion = () => {
    const targetCam = cameras[1]; // North Perimeter Fence
    const newTime = new Date().toLocaleTimeString();
    const newSnapshot = generateCCTVFrame(targetCam.id, targetCam.name, true, 2);

    const newTarget = {
      id: `UNK-TARGET-${Date.now().toString().slice(-4)}`,
      codeName: "UNAUTHORIZED PERIMETER BREACHER",
      apparel: "Grey hooded pullover, dark utility cargo pants, athletic shoes",
      physicalFeatures: "Estimated 5'9\", athletic build, attempting to avoid floodlights",
      accessories: "Carrying dark satchel / wire-cutters observed",
      posture: "Scaling perimeter fence line into academic quadrangle",
      threatLevel: "CRITICAL" as const,
      unauthorizedReason: "Perimeter fence breach detected: scaling outer security wall into sports complex",
      photoUrl: newSnapshot,
      firstDetectedTime: newTime,
      firstCameraId: targetCam.id,
      currentCameraId: targetCam.id,
      status: "TRACKING_ACTIVE" as const,
    };

    const newTrajectory = [
      {
        stepNumber: 1,
        cameraId: targetCam.id,
        cameraName: targetCam.name,
        location: targetCam.locationDescription,
        timestamp: newTime,
        snapshotUrl: newSnapshot,
        status: "CURRENT_LOCK" as const,
        dwellTimeSeconds: 15,
        direction: "Heading toward Academic Quad / Sports Arena",
      },
    ];

    const newDispatch: DispatchMessage = {
      id: `DSP-${Date.now()}`,
      timestamp: newTime,
      targetId: newTarget.id,
      sender: `CCTV INTRUSION SENSOR (${targetCam.id})`,
      recipientGroup: "Personal Dashboard & College Control Room",
      channel: "PERSONAL_DASHBOARD",
      location: `${targetCam.name} (${targetCam.locationDescription})`,
      cameraId: targetCam.id,
      cameraName: targetCam.name,
      content: `CRITICAL ALERT: Unauthorized intruder detected scaling perimeter wall at ${targetCam.name}. Suspect photo transmitted to Personal Dashboard. Upcoming cameras armed for tracking.`,
      photoUrl: newSnapshot,
      deliveredToCount: 5,
      status: "TRANSMITTED",
      replies: [
        {
          author: "Control Room Desk",
          role: "Operator",
          text: "Alert received. Locking cameras 06 & 07 onto trajectory.",
          time: newTime,
        },
      ],
    };

    setCameras((prev) =>
      prev.map((c) =>
        c.id === targetCam.id
          ? { ...c, status: "ALERT_LOCK", sampleImage: newSnapshot }
          : { ...c, status: "ONLINE", sampleImage: generateCCTVFrame(c.id, c.name, false, 1) }
      )
    );

    setIncident({
      id: `INC-2026-0918-${Date.now().toString().slice(-4)}`,
      timestamp: newTime,
      target: newTarget,
      originCamera: targetCam,
      currentCamera: targetCam,
      trajectory: newTrajectory,
      dispatches: [newDispatch],
      isAcknowledgedByPersonalDashboard: false,
      isLockdownActive: false,
    });

    setActiveCameraId(targetCam.id);
    setActiveTab("personal");
    soundService.playIntrusionSiren(3);
    showToast("NEW INTRUSION ALERT: Suspect photo dispatched to your Personal Dashboard!");
  };

  // 9. Handle Live Webcam or Uploaded Photo Detection
  const handleIntrusionDetected = (payload: {
    photoUrl: string;
    cameraId: string;
    cameraName: string;
    location: string;
    aiAnalysis?: any;
  }) => {
    const newTime = new Date().toLocaleTimeString();
    const cam = cameras.find((c) => c.id === payload.cameraId) || cameras[0];
    const ai = payload.aiAnalysis;

    const newTarget = {
      id: `UNK-LIVE-${Date.now().toString().slice(-4)}`,
      codeName: "UNAUTHORIZED VISITOR / TRESPASSER",
      apparel: ai?.personDescription?.apparel || "Casual dark attire without campus identification lanyard",
      physicalFeatures: ai?.personDescription?.features || "Target captured directly by CCTV camera lens",
      accessories: ai?.personDescription?.accessories || "Bypassed electronic badge scanner",
      posture: ai?.personDescription?.posture || "Approaching campus gateway without authentication",
      threatLevel: (ai?.threatLevel as any) || "HIGH",
      unauthorizedReason: ai?.reason || "No valid student/staff RFID badge visible; unauthorized entry flagged by AI CCTV lens",
      photoUrl: payload.photoUrl,
      firstDetectedTime: newTime,
      firstCameraId: cam.id,
      currentCameraId: cam.id,
      status: "TRACKING_ACTIVE" as const,
    };

    const newTrajectory = [
      {
        stepNumber: 1,
        cameraId: cam.id,
        cameraName: cam.name,
        location: cam.locationDescription,
        timestamp: newTime,
        snapshotUrl: payload.photoUrl,
        status: "CURRENT_LOCK" as const,
        dwellTimeSeconds: 20,
        direction: "Entering main gate corridor toward Science Quadrangle",
      },
    ];

    const newDispatch: DispatchMessage = {
      id: `DSP-${Date.now()}`,
      timestamp: newTime,
      targetId: newTarget.id,
      sender: `CCTV AI SENTRY (${cam.id})`,
      recipientGroup: "Personal VIP Dashboard & Security Staff",
      channel: "PERSONAL_DASHBOARD",
      location: `${cam.name} (${cam.locationDescription})`,
      cameraId: cam.id,
      cameraName: cam.name,
      content: ai?.dispatchMessage || `URGENT ALERT: Unauthorized person detected at ${cam.name}. Live photo captured and transmitted to Personal Dashboard. Upcoming cameras armed.`,
      photoUrl: payload.photoUrl,
      deliveredToCount: 6,
      status: "TRANSMITTED",
      replies: [
        {
          author: "Officer Vikram",
          role: "Main Gate Lead",
          text: "Live photo confirmed on mobile terminal. Intercept team closing in.",
          time: newTime,
        },
      ],
    };

    // Update cameras state with user's snapshot
    setCameras((prev) =>
      prev.map((c) =>
        c.id === cam.id
          ? { ...c, status: "ALERT_LOCK", sampleImage: payload.photoUrl }
          : c
      )
    );

    setIncident({
      id: `INC-LIVE-${Date.now().toString().slice(-4)}`,
      timestamp: newTime,
      target: newTarget,
      originCamera: cam,
      currentCamera: cam,
      trajectory: newTrajectory,
      dispatches: [newDispatch],
      isAcknowledgedByPersonalDashboard: false,
      isLockdownActive: false,
    });

    setActiveCameraId(cam.id);
    setActiveTab("personal");
    showToast("LIVE CCTV DETECTION: Person photo sent to your Personal Dashboard!");
  };

  const currentCam =
    cameras.find((c) => c.id === (incident?.target.currentCameraId || activeCameraId)) || cameras[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-rose-500 selection:text-white font-['Plus_Jakarta_Sans',sans-serif]">
      {/* System Header with Mode Tabs */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        unreadPersonalAlerts={incident && !incident.isAcknowledgedByPersonalDashboard ? 1 : 0}
        activeIntruderCount={incident && incident.target.status === "TRACKING_ACTIVE" ? 1 : 0}
        onSimulateIntrusion={handleSimulateIntrusion}
        onOpenWebcamTest={() => setIsWebcamModalOpen(true)}
        isMuted={isMuted}
        setIsMuted={setIsMuted}
        hasActiveLockdown={Boolean(incident?.isLockdownActive)}
      />

      {/* Persistent Floating Emergency Alert Banner */}
      {incident && (
        <IntrusionAlertBanner
          incident={incident}
          currentCamera={currentCam}
          onGoToPersonalDashboard={() => setActiveTab("personal")}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "personal" && (
          <PersonalDashboard
            incident={incident}
            cameras={cameras}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onTriggerLockdown={handleTriggerLockdown}
            onDispatchQuickResponse={handleDispatchQuickResponse}
            onTriggerCameraSiren={handleTriggerCameraSiren}
            onSelectCamera={(id) => {
              setActiveCameraId(id);
              setActiveTab("control_room");
            }}
            onSwitchToTracking={() => setActiveTab("tracking")}
          />
        )}

        {activeTab === "control_room" && (
          <ControlRoomGrid
            cameras={cameras}
            activeCameraId={activeCameraId}
            onSelectCamera={(id) => setActiveCameraId(id)}
            incident={incident}
            onTriggerAlertForCamera={(cam) => {
              setActiveCameraId(cam.id);
              handleSimulateIntrusion();
            }}
            onTriggerHandoffNext={handleTriggerHandoffNext}
            onOpenWebcamTest={() => setIsWebcamModalOpen(true)}
          />
        )}

        {activeTab === "tracking" && (
          <CameraHandoffTracker
            cameras={cameras}
            incident={incident}
            onTriggerHandoffNext={handleTriggerHandoffNext}
            onSelectCamera={(id) => {
              setActiveCameraId(id);
              setActiveTab("control_room");
            }}
          />
        )}

        {activeTab === "dispatch" && (
          <StaffDispatchCenter
            dispatches={incident?.dispatches || []}
            securityStaff={securityStaff}
            incident={incident}
            currentCamera={currentCam}
            onSendBroadcast={handleSendBroadcast}
            onDispatchOfficer={handleDispatchOfficer}
          />
        )}

        {activeTab === "face_recognition" && (
          <FacialRecognitionHub
            authorizedPersonnel={authorizedPersonnel}
            onAddAuthorizedPerson={handleAddAuthorizedPerson}
            cameras={cameras}
            onTriggerUnrecognizedAlert={handleTriggerUnrecognizedAlert}
            onOpenWebcamTest={() => setIsWebcamModalOpen(true)}
          />
        )}
      </main>

      {/* Webcam CCTV Modal */}
      <WebcamCctvModal
        isOpen={isWebcamModalOpen}
        onClose={() => setIsWebcamModalOpen(false)}
        onIntrusionDetected={handleIntrusionDetected}
      />

      {/* Floating System Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-slate-700 text-white text-xs font-mono px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
