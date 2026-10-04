import React, { useState, useEffect } from "react";
import { Header, NavigationTab } from "./components/Header";
import { CampusDashboard } from "./components/CampusDashboard";
import { SOSSystem } from "./components/SOSSystem";
import { IncidentReporting } from "./components/IncidentReporting";
import { AdminIncidentManager } from "./components/AdminIncidentManager";
import { CampusSafetyMap } from "./components/CampusSafetyMap";
import { SafetyAlertSystem } from "./components/SafetyAlertSystem";
import { AnalyticsDashboard } from "./components/AnalyticsDashboard";
import { UserProfileModal } from "./components/UserProfileModal";
import { ErrorBoundary } from "./components/ErrorBoundary";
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
  initialUserProfiles,
  initialCampusIncidents,
  initialSOSEmergencies,
  initialSafetyAlerts,
  initialSafetyMapFeatures,
  initialNotifications,
  generateCCTVFrame,
} from "./data/campusData";
import {
  CCTVCamera,
  IntrusionIncident,
  DispatchMessage,
  SecurityStaff,
  AuthorizedPerson,
  CampusIncident,
  SOSEmergency,
  SOSStatus,
  SafetyAlert,
  SafetyAlertType,
  SafetyMapFeature,
  UserProfile,
  UserRole,
  CampusNotification,
  IncidentCategory,
  IncidentSeverity,
  IncidentStatus,
} from "./types";
import { soundService } from "./services/audioAlarm";

export default function App() {
  // Navigation & Role State
  const [activeTab, setActiveTab] = useState<NavigationTab>("overview");
  const [userRole, setUserRole] = useState<UserRole>("STUDENT");
  const [userProfiles, setUserProfiles] = useState<Record<UserRole, UserProfile>>(initialUserProfiles);
  const currentUser = userProfiles[userRole];

  // Core Data Collections
  const [incidents, setIncidents] = useState<CampusIncident[]>(initialCampusIncidents);
  const [emergencies, setEmergencies] = useState<SOSEmergency[]>(initialSOSEmergencies);
  const [safetyAlerts, setSafetyAlerts] = useState<SafetyAlert[]>(initialSafetyAlerts);
  const [safetyMapFeatures] = useState<SafetyMapFeature[]>(initialSafetyMapFeatures);
  const [notifications, setNotifications] = useState<CampusNotification[]>(initialNotifications);

  // CCTV & Surveillance Hub (Preserved Working Engine)
  const [cameras, setCameras] = useState<CCTVCamera[]>(initialCameras);
  const [securityStaff, setSecurityStaff] = useState<SecurityStaff[]>(initialSecurityStaff);
  const [authorizedPersonnel, setAuthorizedPersonnel] = useState<AuthorizedPerson[]>(initialAuthorizedPersonnel);
  const [incident, setIncident] = useState<IntrusionIncident | null>(initialIncident);
  const [activeCameraId, setActiveCameraId] = useState<string>("CAM-01");

  // Modals & UI Controls
  const [isWebcamModalOpen, setIsWebcamModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSOSModalOpen, setIsSOSModalOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedIncidentForTracker, setSelectedIncidentForTracker] = useState<string | null>(null);

  // Initial sound chirp
  useEffect(() => {
    const timer = setTimeout(() => {
      soundService.playRadioChirp();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // ==========================================
  // SOS EMERGENCY HANDLERS
  // ==========================================
  const handleTriggerSOS = (data: {
    emergencyType: "DANGER / THREAT" | "MEDICAL" | "ACCIDENT" | "HARASSMENT" | "GENERAL_EMERGENCY";
    locationName: string;
    coordinates: { x: number; y: number };
  }) => {
    const newId = `SOS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    const newSOS: SOSEmergency = {
      id: newId,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      userPhone: currentUser.phone,
      emergencyType: data.emergencyType,
      location: {
        name: data.locationName,
        coordinates: data.coordinates,
        accuracyMeters: 4,
      },
      timestamp: nowTime,
      status: "SOS_ACTIVATED",
      assignedGuardName: "Officer Vikram Singh (Dispatched)",
      notes: [
        {
          author: "CAMPUS SHIELD CORE",
          role: "Emergency Sentry",
          text: `SOS Activated by ${currentUser.name} at ${data.locationName}. Security units dispatched.`,
          time: nowTime,
        },
      ],
    };

    setEmergencies((prev) => [newSOS, ...prev]);

    // Add urgent notification
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now().toString().slice(-4)}`,
        category: "SOS",
        title: `🚨 CRITICAL SOS ALERT #${newId}`,
        message: `${currentUser.name} triggered SOS at ${data.locationName}. Intercept unit moving!`,
        timestamp: nowTime,
        read: false,
        linkTab: "sos",
        relatedId: newId,
        severity: "urgent",
      },
      ...prev,
    ]);

    soundService.playIntrusionSiren(3);
    setActiveTab("sos");
    setIsSOSModalOpen(false);
    showToast(`EMERGENCY SOS #${newId} DISPATCHED! Control room & patrol units acknowledged.`);
  };

  const handleUpdateSOSStatus = (
    sosId: string,
    newStatus: SOSStatus,
    noteText?: string,
    resolutionSummary?: string
  ) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    setEmergencies((prev) =>
      prev.map((sos) => {
        if (sos.id === sosId) {
          const updatedNotes = [...sos.notes];
          if (noteText) {
            updatedNotes.push({
              author: currentUser.name,
              role: currentUser.role,
              text: noteText,
              time: nowTime,
            });
          }
          return {
            ...sos,
            status: newStatus,
            notes: updatedNotes,
            resolvedAt: newStatus === "RESOLVED" ? nowTime : sos.resolvedAt,
            resolutionSummary: resolutionSummary || sos.resolutionSummary,
          };
        }
        return sos;
      })
    );

    soundService.playRadioChirp();
    showToast(`SOS #${sosId} status updated to ${newStatus.replace(/_/g, " ")}.`);
  };

  // ==========================================
  // INCIDENT REPORTING & MANAGEMENT HANDLERS
  // ==========================================
  const handleSubmitIncident = (data: {
    title: string;
    category: IncidentCategory;
    description: string;
    location: string;
    severity: IncidentSeverity;
    isAnonymous: boolean;
    evidencePhotos: string[];
    campusCoordinates: { x: number; y: number };
  }) => {
    const newId = `INC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newInc: CampusIncident = {
      id: newId,
      title: data.title,
      category: data.category,
      description: data.description,
      location: data.location,
      campusCoordinates: data.campusCoordinates,
      severity: data.severity,
      reportedBy: {
        id: currentUser.id,
        name: data.isAnonymous ? "Anonymous User" : currentUser.name,
        isAnonymous: data.isAnonymous,
        role: currentUser.role,
        contact: data.isAnonymous ? undefined : currentUser.phone,
      },
      timestamp: `Today, ${nowTime}`,
      evidencePhotos: data.evidencePhotos,
      status: "REPORTED",
      assignedDepartment: "Sector Bravo Patrol Team",
      timeline: [
        {
          status: "REPORTED",
          timestamp: nowTime,
          title: "Incident Registered",
          description: `Safety report submitted via Campus Shield. Reference #${newId}`,
          updatedBy: data.isAnonymous ? "Anonymous User" : currentUser.name,
        },
      ],
      investigationNotes: [],
    };

    setIncidents((prev) => [newInc, ...prev]);

    // Create notification
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now().toString().slice(-4)}`,
        category: "INCIDENT_UPDATE",
        title: `Incident #${newId} Logged`,
        message: `${data.category}: ${data.title} reported at ${data.location}.`,
        timestamp: nowTime,
        read: false,
        linkTab: "incidents",
        relatedId: newId,
        severity: data.severity === "CRITICAL" ? "urgent" : "info",
      },
      ...prev,
    ]);

    soundService.playRadioChirp();
    showToast(`Incident #${newId} logged successfully. Assigned to Sector Patrol.`);
  };

  const handleUpdateIncident = (
    id: string,
    updates: {
      status?: IncidentStatus;
      assignedOfficer?: string;
      assignedDepartment?: string;
      severity?: IncidentSeverity;
      newNote?: { author: string; role: string; text: string };
      resolutionSummary?: string;
    }
  ) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === id) {
          const newTimeline = [...inc.timeline];
          if (updates.status && updates.status !== inc.status) {
            newTimeline.push({
              status: updates.status,
              timestamp: nowTime,
              title: `Status: ${updates.status.replace(/_/g, " ")}`,
              description: `Case moved to ${updates.status.replace(/_/g, " ")} by ${currentUser.name}.`,
              updatedBy: currentUser.name,
            });
          }

          const newNotes = inc.investigationNotes ? [...inc.investigationNotes] : [];
          if (updates.newNote) {
            newNotes.push({
              id: `NOTE-${Date.now().toString().slice(-4)}`,
              author: updates.newNote.author,
              role: updates.newNote.role,
              text: updates.newNote.text,
              timestamp: nowTime,
            });
          }

          return {
            ...inc,
            status: updates.status || inc.status,
            assignedOfficer: updates.assignedOfficer || inc.assignedOfficer,
            assignedDepartment: updates.assignedDepartment || inc.assignedDepartment,
            severity: updates.severity || inc.severity,
            timeline: newTimeline,
            investigationNotes: newNotes,
            resolutionSummary: updates.resolutionSummary || inc.resolutionSummary,
            resolvedAt: updates.status === "RESOLVED" ? nowTime : inc.resolvedAt,
          };
        }
        return inc;
      })
    );

    soundService.playRadioChirp();
    showToast(`Case #${id} updated successfully.`);
  };

  // ==========================================
  // SAFETY ALERT BROADCAST HANDLER
  // ==========================================
  const handleCreateSafetyAlert = (data: {
    title: string;
    message: string;
    type: SafetyAlertType;
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    scope: string;
    actionRequired?: string;
  }) => {
    const newAlert: SafetyAlert = {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      title: data.title,
      message: data.message,
      type: data.type,
      severity: data.severity,
      scope: data.scope,
      issuedBy: `${currentUser.name} (${currentUser.role})`,
      timestamp: "Just Now",
      isActive: true,
      actionRequired: data.actionRequired,
    };

    setSafetyAlerts((prev) => [newAlert, ...prev]);

    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now().toString().slice(-4)}`,
        category: "SAFETY_ALERT",
        title: `Campus Safety Alert: ${data.title}`,
        message: data.message,
        timestamp: "Just Now",
        read: false,
        linkTab: "alerts",
        relatedId: newAlert.id,
        severity: data.severity === "CRITICAL" ? "urgent" : "info",
      },
      ...prev,
    ]);

    soundService.playRadioChirp();
    showToast(`Campus safety alert broadcast transmitted across all sectors!`);
  };

  // ==========================================
  // NOTIFICATION HANDLERS
  // ==========================================
  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast("All notifications marked as read.");
  };

  // ==========================================
  // USER PERSONA SWITCHER
  // ==========================================
  const handleSwitchRole = (role: UserRole) => {
    setUserRole(role);
    showToast(`Switched active user persona to: ${role} (${userProfiles[role].name})`);
  };

  const handleUpdatePreferences = (prefs: UserProfile["notificationPreferences"]) => {
    setUserProfiles((prev) => ({
      ...prev,
      [userRole]: {
        ...prev[userRole],
        notificationPreferences: prefs,
      },
    }));
    showToast("Notification preferences updated.");
  };

  // ==========================================
  // PRESERVED CCTV & MULTI-CAM HANDOFF LOGIC
  // ==========================================
  const handleTriggerHandoffNext = () => {
    if (!incident) return;
    const currentCam = cameras.find((c) => c.id === incident.target.currentCameraId) || incident.currentCamera;
    const nextCamId = currentCam.connectedCameraIds[0] || "CAM-03";
    const nextCam = cameras.find((c) => c.id === nextCamId) || cameras[2];

    const newTime = new Date().toLocaleTimeString();
    const newSnapshot = generateCCTVFrame(nextCam.id, nextCam.name, true, incident.trajectory.length + 1);

    const totalDist = (incident.trajectory.length + 1) * 38;
    const headings = [48, 72, 115, 160, 210, 280, 330];
    const newHeading = headings[incident.trajectory.length % headings.length];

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

    const newStep = {
      stepNumber: incident.trajectory.length + 1,
      cameraId: nextCam.id,
      cameraName: nextCam.name,
      location: nextCam.locationDescription,
      timestamp: newTime,
      snapshotUrl: newSnapshot,
      status: "CURRENT_LOCK" as const,
      dwellTimeSeconds: 30,
      direction: `Moving across ${nextCam.zone} toward next junction (Heading: 0${newHeading}° NE)`,
      headingDegrees: newHeading,
      campusCoordinates: { x: nextCam.mapCoordinates.x, y: nextCam.mapCoordinates.y },
    };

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

  const handleSimulateIntrusion = () => {
    const targetCam = cameras[1];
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

    setIncident({
      id: `INC-2026-0918-${Date.now().toString().slice(-4)}`,
      timestamp: newTime,
      target: newTarget,
      originCamera: targetCam,
      currentCamera: targetCam,
      trajectory: [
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
      ],
      dispatches: [],
      isAcknowledgedByPersonalDashboard: false,
      isLockdownActive: false,
    });

    setActiveCameraId(targetCam.id);
    setActiveTab("personal");
    soundService.playIntrusionSiren(3);
    showToast("NEW INTRUSION ALERT: Suspect photo dispatched to Personal Dashboard!");
  };

  const handleIntrusionDetected = (payload: any) => {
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

    setIncident({
      id: `INC-LIVE-${Date.now().toString().slice(-4)}`,
      timestamp: newTime,
      target: newTarget,
      originCamera: cam,
      currentCamera: cam,
      trajectory: [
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
      ],
      dispatches: [],
      isAcknowledgedByPersonalDashboard: false,
      isLockdownActive: false,
    });

    setActiveCameraId(cam.id);
    setActiveTab("personal");
    showToast("LIVE CCTV DETECTION: Person photo sent to your Personal Dashboard!");
  };

  const handleTriggerUnrecognizedAlert = (payload: any) => {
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

    setIncident({
      id: `INC-BIO-${Date.now().toString().slice(-4)}`,
      timestamp: newTime,
      target: newTarget,
      originCamera: cam,
      currentCamera: cam,
      trajectory: [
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
      ],
      dispatches: [],
      isAcknowledgedByPersonalDashboard: false,
      isLockdownActive: false,
    });

    setActiveCameraId(cam.id);
    setActiveTab("personal");
    soundService.playIntrusionSiren(3);
    showToast("UNRECOGNIZED PERSON DETECTED: Alert & Photo dispatched to Personal Dashboard!");
  };

  const currentCam =
    cameras.find((c) => c.id === (incident?.target.currentCameraId || activeCameraId)) || cameras[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-rose-500 selection:text-white font-['Plus_Jakarta_Sans',sans-serif] pb-24">
      {/* System Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        unreadPersonalAlerts={incident && !incident.isAcknowledgedByPersonalDashboard ? 1 : 0}
        activeIntruderCount={incident && incident.target.status === "TRACKING_ACTIVE" ? 1 : 0}
        activeSOSCount={emergencies.filter((e) => e.status !== "RESOLVED").length}
        unreadNotificationsCount={notifications.filter((n) => !n.read).length}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        currentUser={currentUser}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onOpenSOSModal={() => setIsSOSModalOpen(true)}
        onSimulateIntrusion={handleSimulateIntrusion}
        onOpenWebcamTest={() => setIsWebcamModalOpen(true)}
        isMuted={isMuted}
        setIsMuted={setIsMuted}
        hasActiveLockdown={Boolean(incident?.isLockdownActive)}
      />

      {/* Floating Intrusion Banner (if active) */}
      {incident && (
        <IntrusionAlertBanner
          incident={incident}
          currentCamera={currentCam}
          onGoToPersonalDashboard={() => setActiveTab("personal")}
        />
      )}

      {/* Main Content Viewport with Subsystem Fault Isolation */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ErrorBoundary
          key={activeTab}
          sectionName={`Campus Shield (${activeTab.toUpperCase()})`}
          fallbackTitle={`${activeTab.toUpperCase().replace(/_/g, " ")} Subsystem Offline`}
          onReset={() => setActiveTab("overview")}
        >
          {/* 1. Overview Dashboard */}
        {activeTab === "overview" && (
          <CampusDashboard
            incidents={incidents}
            emergencies={emergencies}
            alerts={safetyAlerts}
            securityStaff={securityStaff}
            currentUser={currentUser}
            onNavigateTab={(tab) => setActiveTab(tab as NavigationTab)}
            onOpenSOSModal={() => setIsSOSModalOpen(true)}
            onSelectIncident={(inc) => {
              setSelectedIncidentForTracker(inc.id);
              setActiveTab("report_incident");
            }}
          />
        )}

        {/* 2. Emergency SOS Hub */}
        {activeTab === "sos" && (
          <SOSSystem
            emergencies={emergencies}
            currentUser={currentUser}
            onTriggerSOS={handleTriggerSOS}
            onUpdateSOSStatus={handleUpdateSOSStatus}
          />
        )}

        {/* 3. Incident Reporting & Tracking */}
        {activeTab === "report_incident" && (
          <IncidentReporting
            incidents={incidents}
            currentUser={currentUser}
            onSubmitIncident={handleSubmitIncident}
            selectedIncidentId={selectedIncidentForTracker}
          />
        )}

        {/* 4. Admin Incident Command */}
        {activeTab === "incident_manager" && (
          <AdminIncidentManager
            incidents={incidents}
            securityStaff={securityStaff}
            onUpdateIncident={handleUpdateIncident}
          />
        )}

        {/* 5. Interactive Campus Safety Map */}
        {activeTab === "map" && (
          <CampusSafetyMap
            incidents={incidents}
            emergencies={emergencies}
            cameras={cameras}
            mapFeatures={safetyMapFeatures}
            onSelectCamera={(id) => {
              setActiveCameraId(id);
              setActiveTab("control_room");
            }}
            onSelectIncident={(inc) => {
              setSelectedIncidentForTracker(inc.id);
              setActiveTab("report_incident");
            }}
          />
        )}

        {/* 6. Campus Safety Alerts */}
        {activeTab === "alerts" && (
          <SafetyAlertSystem
            alerts={safetyAlerts}
            currentUser={currentUser}
            onCreateAlert={handleCreateSafetyAlert}
          />
        )}

        {/* 7. Analytics Dashboard */}
        {activeTab === "analytics" && (
          <AnalyticsDashboard
            incidents={incidents}
            emergencies={emergencies}
          />
        )}

        {/* 8. Personal Alert Dashboard (Preserved) */}
        {activeTab === "personal" && (
          <PersonalDashboard
            incident={incident}
            cameras={cameras}
            onAcknowledgeAlert={() => {
              setIncident((prev) => (prev ? { ...prev, isAcknowledgedByPersonalDashboard: true } : null));
              soundService.playRadioChirp();
              showToast("Intrusion Alert Acknowledged by Personal Dashboard.");
            }}
            onTriggerLockdown={() => {
              const newStatus = !incident?.isLockdownActive;
              setIncident((prev) => (prev ? { ...prev, isLockdownActive: newStatus } : null));
              soundService.playRadioChirp();
              showToast(newStatus ? "CAMPUS GATES LOCKED" : "GATES UNLOCKED");
            }}
            onDispatchQuickResponse={(note) => {
              soundService.playRadioChirp();
              showToast("Emergency Dispatch transmitted to guards!");
            }}
            onTriggerCameraSiren={(camId) => {
              soundService.playIntrusionSiren(3);
              showToast(`Audible siren sounding on ${camId}`);
            }}
            onSelectCamera={(id) => {
              setActiveCameraId(id);
              setActiveTab("control_room");
            }}
            onSwitchToTracking={() => setActiveTab("tracking")}
          />
        )}

        {/* 9. Control Room Grid (Preserved) */}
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

        {/* 10. Camera Tracking Handoff (Preserved) */}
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

        {/* 11. Staff Dispatch Center (Preserved) */}
        {activeTab === "dispatch" && (
          <StaffDispatchCenter
            dispatches={incident?.dispatches || []}
            securityStaff={securityStaff}
            incident={incident}
            currentCamera={currentCam}
            onSendBroadcast={(msg, grp) => {
              soundService.playRadioChirp();
              showToast(`Broadcast sent to ${grp}: ${msg}`);
            }}
            onDispatchOfficer={(id) => {
              setSecurityStaff((prev) =>
                prev.map((s) => (s.id === id ? { ...s, status: "INTERCEPTING" } : s))
              );
              soundService.playRadioChirp();
              showToast("Officer dispatched!");
            }}
          />
        )}

        {/* 12. Facial Recognition Hub (Preserved) */}
        {activeTab === "face_recognition" && (
          <FacialRecognitionHub
            authorizedPersonnel={authorizedPersonnel}
            onAddAuthorizedPerson={(person) => {
              setAuthorizedPersonnel((prev) => [person, ...prev]);
              showToast(`Authorized individual "${person.name}" registered.`);
            }}
            cameras={cameras}
            onTriggerUnrecognizedAlert={handleTriggerUnrecognizedAlert}
            onOpenWebcamTest={() => setIsWebcamModalOpen(true)}
          />
        )}
        </ErrorBoundary>
      </main>

      {/* User Profile & Role Switcher Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={currentUser}
        allUserProfiles={userProfiles}
        onSwitchRole={handleSwitchRole}
        onUpdatePreferences={handleUpdatePreferences}
      />

      {/* SOS Activation Modal */}
      {isSOSModalOpen && (
        <SOSSystem
          emergencies={emergencies}
          currentUser={currentUser}
          onTriggerSOS={handleTriggerSOS}
          onUpdateSOSStatus={handleUpdateSOSStatus}
        />
      )}

      {/* Webcam CCTV Modal */}
      <WebcamCctvModal
        isOpen={isWebcamModalOpen}
        onClose={() => setIsWebcamModalOpen(false)}
        onIntrusionDetected={handleIntrusionDetected}
      />

      {/* System Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 right-5 z-50 bg-slate-900 border border-slate-700 text-white text-xs font-mono px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-in slide-in-from-bottom-5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
