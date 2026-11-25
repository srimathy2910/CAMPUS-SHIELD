import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Header, NavigationTab } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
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
  initialAccessLogs,
  generateCCTVFrame,
  generateAuthorizedAvatar,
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
  AccessLogEntry,
  IDVerificationResult,
} from "./types";
import { soundService } from "./services/audioAlarm";

const ROLE_COLORS: Record<AuthorizedPerson["role"], string> = {
  FACULTY: "#0284c7",
  STUDENT: "#2563eb",
  ADMIN_STAFF: "#059669",
  SECURITY: "#e11d48",
  REGISTERED_VISITOR: "#0d9488",
};

export default function App() {
  // Navigation, Theme & Role State
  const [activeTab, setActiveTab] = useState<NavigationTab>("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("campus-shield-theme");
      if (saved === "light" || saved === "dark") return saved;
      return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [userRole, setUserRole] = useState<UserRole>("STUDENT");
  const [userProfiles, setUserProfiles] = useState<Record<UserRole, UserProfile>>(initialUserProfiles);
  const currentUser = userProfiles[userRole];

  // Core Data Collections
  const [incidents, setIncidents] = useState<CampusIncident[]>(initialCampusIncidents);
  const [emergencies, setEmergencies] = useState<SOSEmergency[]>(initialSOSEmergencies);
  const [safetyAlerts, setSafetyAlerts] = useState<SafetyAlert[]>(initialSafetyAlerts);
  const [safetyMapFeatures] = useState<SafetyMapFeature[]>(initialSafetyMapFeatures);
  const [notifications, setNotifications] = useState<CampusNotification[]>(initialNotifications);
  const [accessLogs, setAccessLogs] = useState<AccessLogEntry[]>(initialAccessLogs);

  // CCTV & Surveillance Hub
  const [cameras, setCameras] = useState<CCTVCamera[]>(initialCameras);
  const [securityStaff, setSecurityStaff] = useState<SecurityStaff[]>(initialSecurityStaff);
  const [authorizedPersonnel, setAuthorizedPersonnel] = useState<AuthorizedPerson[]>(
    initialAuthorizedPersonnel
  );
  const [incident, setIncident] = useState<IntrusionIncident | null>(initialIncident);
  const [activeCameraId, setActiveCameraId] = useState<string>("CAM-01");

  // Modals & UI Controls
  const [isWebcamModalOpen, setIsWebcamModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSOSModalOpen, setIsSOSModalOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "info" | "error" | "success" } | null>(
    null
  );
  const [selectedIncidentForTracker, setSelectedIncidentForTracker] = useState<string | null>(null);

  // Sync light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("campus-shield-theme", theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // Close SOS modal on Escape key
  useEffect(() => {
    if (!isSOSModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSOSModalOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isSOSModalOpen]);

  // Initial audio chirp + Backend state hydration
  useEffect(() => {
    const timer = setTimeout(() => {
      soundService.playRadioChirp();
    }, 600);

    const hydrateFromServer = async () => {
      try {
        const [incRes, sosRes, alertRes, notifRes, rosterRes, logsRes] = await Promise.all([
          fetch("/api/incidents"),
          fetch("/api/emergencies"),
          fetch("/api/safety-alerts"),
          fetch("/api/notifications"),
          fetch("/api/authorized-personnel"),
          fetch("/api/access-logs"),
        ]);

        if (incRes.ok) {
          const d = await incRes.json();
          if (Array.isArray(d.incidents)) setIncidents(d.incidents);
        }
        if (sosRes.ok) {
          const d = await sosRes.json();
          if (Array.isArray(d.emergencies)) setEmergencies(d.emergencies);
        }
        if (alertRes.ok) {
          const d = await alertRes.json();
          if (Array.isArray(d.alerts)) setSafetyAlerts(d.alerts);
        }
        if (notifRes.ok) {
          const d = await notifRes.json();
          if (Array.isArray(d.notifications)) setNotifications(d.notifications);
        }
        if (rosterRes.ok) {
          const d = await rosterRes.json();
          if (Array.isArray(d.personnel)) {
            setAuthorizedPersonnel(
              d.personnel.map((p: AuthorizedPerson) => ({
                ...p,
                photoUrl:
                  p.photoUrl ||
                  generateAuthorizedAvatar(
                    p.name,
                    p.role,
                    p.department,
                    ROLE_COLORS[p.role] || "#2563eb"
                  ),
              }))
            );
          }
        }
        if (logsRes.ok) {
          const d = await logsRes.json();
          if (Array.isArray(d.logs)) setAccessLogs(d.logs);
        }
      } catch {
        // Keep seeded defaults cleanly when backend is unavailable in isolated unit tests
      }
    };

    hydrateFromServer();
    return () => clearTimeout(timer);
  }, []);

  const showToast = (message: string, type: "info" | "error" | "success" = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const navigateSafe = (tab: string) => {
    const normalized = tab === "incidents" ? "incident_manager" : tab;
    setActiveTab(normalized as NavigationTab);
  };

  // ==========================================
  // SOS EMERGENCY HANDLERS
  // ==========================================
  const handleTriggerSOS = async (data: {
    emergencyType: "DANGER / THREAT" | "MEDICAL" | "ACCIDENT" | "HARASSMENT" | "GENERAL_EMERGENCY";
    locationName: string;
    coordinates: { x: number; y: number };
  }) => {
    try {
      const response = await fetch("/api/emergencies/sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
        }),
      });

      const resData = await response.json();
      if (!response.ok || !resData.emergency) {
        throw new Error(resData.error || "Failed to dispatch SOS emergency.");
      }

      const createdSOS: SOSEmergency = resData.emergency;
      setEmergencies((prev) => [createdSOS, ...prev]);

      // Refresh notifications from backend or prepend
      const notifRes = await fetch("/api/notifications").catch(() => null);
      if (notifRes?.ok) {
        const nd = await notifRes.json();
        if (Array.isArray(nd.notifications)) setNotifications(nd.notifications);
      }

      soundService.playIntrusionSiren(3);
      setActiveTab("sos");
      setIsSOSModalOpen(false);
      showToast(
        `EMERGENCY SOS #${createdSOS.id} DISPATCHED! Control room & patrol units acknowledged.`,
        "success"
      );
    } catch (err: any) {
      showToast(err?.message || "Could not dispatch SOS request to server.", "error");
    }
  };

  const handleUpdateSOSStatus = async (
    sosId: string,
    newStatus: SOSStatus,
    noteText?: string,
    resolutionSummary?: string
  ) => {
    try {
      const response = await fetch(`/api/emergencies/${encodeURIComponent(sosId)}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          resolutionSummary,
          note: noteText
            ? {
                author: currentUser.name,
                role: currentUser.role,
                text: noteText,
              }
            : undefined,
        }),
      });

      const resData = await response.json();
      if (!response.ok || !resData.emergency) {
        throw new Error(resData.error || "Failed to update SOS status.");
      }

      setEmergencies((prev) =>
        prev.map((sos) => (sos.id === sosId ? resData.emergency : sos))
      );

      soundService.playRadioChirp();
      showToast(`SOS #${sosId} status updated to ${newStatus.replace(/_/g, " ")}.`, "success");
    } catch (err: any) {
      showToast(err?.message || "Failed to update SOS status.", "error");
    }
  };

  // ==========================================
  // INCIDENT REPORTING & MANAGEMENT HANDLERS
  // ==========================================
  const handleSubmitIncident = async (data: {
    title: string;
    category: IncidentCategory;
    description: string;
    location: string;
    severity: IncidentSeverity;
    isAnonymous: boolean;
    evidencePhotos: string[];
    campusCoordinates: { x: number; y: number };
  }): Promise<CampusIncident> => {
    const response = await fetch("/api/incidents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: data.title,
        category: data.category,
        description: data.description,
        location: data.location,
        severity: data.severity,
        isAnonymous: data.isAnonymous,
        reportedBy: {
          id: currentUser.id,
          name: data.isAnonymous ? "Anonymous User" : currentUser.name,
          isAnonymous: data.isAnonymous,
          role: currentUser.role,
          contact: data.isAnonymous ? undefined : currentUser.phone,
        },
        evidencePhotos: data.evidencePhotos,
        campusCoordinates: data.campusCoordinates,
      }),
    });

    const resData = await response.json();
    if (!response.ok || !resData.incident) {
      const msg = resData.error || "Failed to log incident report.";
      showToast(msg, "error");
      throw new Error(msg);
    }

    const createdIncident: CampusIncident = resData.incident;
    setIncidents((prev) => [createdIncident, ...prev]);

    const notifRes = await fetch("/api/notifications").catch(() => null);
    if (notifRes?.ok) {
      const nd = await notifRes.json();
      if (Array.isArray(nd.notifications)) setNotifications(nd.notifications);
    }

    soundService.playRadioChirp();
    showToast(`Incident #${createdIncident.id} logged successfully.`, "success");
    return createdIncident;
  };

  const handleUpdateIncident = async (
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
    try {
      const response = await fetch(`/api/incidents/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      const resData = await response.json();
      if (!response.ok || !resData.incident) {
        throw new Error(resData.error || "Failed to update incident case.");
      }

      setIncidents((prev) =>
        prev.map((inc) => (inc.id === id ? resData.incident : inc))
      );

      soundService.playRadioChirp();
      showToast(`Case #${id} updated successfully.`, "success");
    } catch (err: any) {
      showToast(err?.message || "Could not update incident.", "error");
    }
  };

  // ==========================================
  // SAFETY ALERT BROADCAST HANDLER
  // ==========================================
  const handleCreateSafetyAlert = async (data: {
    title: string;
    message: string;
    type: SafetyAlertType;
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    scope: string;
    actionRequired?: string;
  }) => {
    try {
      const response = await fetch("/api/safety-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          issuedBy: `${currentUser.name} (${currentUser.role})`,
        }),
      });
      const resData = await response.json();
      if (!response.ok || !resData.alert) {
        throw new Error(resData.error || "Failed to broadcast safety alert.");
      }

      setSafetyAlerts((prev) => [resData.alert, ...prev]);

      const notifRes = await fetch("/api/notifications").catch(() => null);
      if (notifRes?.ok) {
        const nd = await notifRes.json();
        if (Array.isArray(nd.notifications)) setNotifications(nd.notifications);
      }

      soundService.playRadioChirp();
      showToast("Campus safety alert broadcast transmitted across all sectors.", "success");
    } catch (err: any) {
      showToast(err?.message || "Safety alert broadcast failed.", "error");
    }
  };

  // ==========================================
  // AUTHORIZED ROSTER & ID VERIFICATION HANDLERS
  // ==========================================
  const handleAddAuthorizedPerson = async (
    personInput: Omit<AuthorizedPerson, "id" | "biometricHash" | "registeredDate" | "status" | "allowedZones"> & {
      allowedZones?: string[];
    }
  ): Promise<AuthorizedPerson> => {
    const response = await fetch("/api/authorized-personnel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(personInput),
    });
    const resData = await response.json();
    if (!response.ok || !resData.person) {
      const errMsg = resData.error || "Failed to enroll individual.";
      showToast(errMsg, "error");
      throw new Error(errMsg);
    }

    const savedPerson: AuthorizedPerson = {
      ...resData.person,
      photoUrl:
        resData.person.photoUrl ||
        personInput.photoUrl ||
        generateAuthorizedAvatar(
          resData.person.name,
          resData.person.role,
          resData.person.department,
          ROLE_COLORS[resData.person.role as AuthorizedPerson["role"]] || "#2563eb"
        ),
    };

    setAuthorizedPersonnel((prev) => [savedPerson, ...prev]);
    soundService.playRadioChirp();
    showToast(`Authorized individual "${savedPerson.name}" registered.`, "success");
    return savedPerson;
  };

  const handleVerifyStudentId = async (payload: {
    credentialId: string;
    zone: string;
    cameraId: string;
    aiVerified?: boolean;
    aiConfidence?: number | null;
  }): Promise<IDVerificationResult> => {
    const response = await fetch("/api/access-logs/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        method: payload.aiVerified ? "COMBINED" : "ID_CARD",
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.log) {
      const errMsg = data.error || "ID verification request failed.";
      showToast(errMsg, "error");
      throw new Error(errMsg);
    }

    setAccessLogs((prev) => [data.log, ...prev]);

    if (data.outcome === "DENIED") {
      soundService.playIntrusionSiren(1);
      const notifRes = await fetch("/api/notifications").catch(() => null);
      if (notifRes?.ok) {
        const nd = await notifRes.json();
        if (Array.isArray(nd.notifications)) setNotifications(nd.notifications);
      }
      showToast(`ACCESS DENIED: ${data.log.credentialId} at ${data.log.zone}`, "error");
    } else {
      soundService.playRadioChirp();
      showToast(`ACCESS GRANTED: ${data.log.personName} cleared at ${data.log.zone}`, "success");
    }

    return data as IDVerificationResult;
  };

  // ==========================================
  // NOTIFICATION HANDLERS
  // ==========================================
  const handleMarkNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await fetch(`/api/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" }).catch(
      () => null
    );
  };

  const handleMarkAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await fetch("/api/notifications/read-all", { method: "POST" }).catch(() => null);
    showToast("All notifications marked as read.", "success");
  };

  // ==========================================
  // USER PERSONA SWITCHER
  // ==========================================
  const handleSwitchRole = (role: UserRole) => {
    setUserRole(role);
    showToast(`Switched active user persona to: ${role} (${userProfiles[role].name})`, "info");
  };

  const handleUpdatePreferences = (prefs: UserProfile["notificationPreferences"]) => {
    setUserProfiles((prev) => ({
      ...prev,
      [userRole]: {
        ...prev[userRole],
        notificationPreferences: prefs,
      },
    }));
    showToast("Notification preferences updated.", "success");
  };

  // ==========================================
  // PRESERVED CCTV & MULTI-CAM HANDOFF LOGIC
  // ==========================================
  const handleTriggerHandoffNext = () => {
    if (!incident) return;
    const currentCam =
      cameras.find((c) => c.id === incident.target.currentCameraId) || incident.currentCamera;
    const nextCamId = currentCam.connectedCameraIds[0] || "CAM-03";
    const nextCam = cameras.find((c) => c.id === nextCamId) || cameras[2];

    const newTime = new Date().toLocaleTimeString();
    const newSnapshot = generateCCTVFrame(
      nextCam.id,
      nextCam.name,
      true,
      incident.trajectory.length + 1
    );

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
      content: `[AUTO-CAMERA TRACKING HANDOFF] Visual contact maintained. Subject moved to ${nextCam.name} (${nextCam.locationDescription}). Coordinates: X:${nextCam.mapCoordinates.x}% Y:${nextCam.mapCoordinates.y}%.`,
      photoUrl: newSnapshot,
      deliveredToCount: 6,
      status: "TRANSMITTED",
      replies: [
        {
          author: "Officer Sarah (Bravo Sector)",
          role: "Patrol Guard",
          text: `Visual lock acquired on camera ${nextCam.id}. Moving to intercept.`,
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
            {
              name: "Science Lab Robotics Hall",
              distanceMeters: Math.max(15, 65 - incident.trajectory.length * 10),
              risk: "ELEVATED",
            },
            {
              name: "Central Server Room & Records",
              distanceMeters: Math.max(30, 140 - incident.trajectory.length * 15),
              risk: "CRITICAL",
            },
            { name: "Student Dining Complex", distanceMeters: 210, risk: "LOW" },
          ],
          isTransitioningCamera: false,
        },
      };
    });

    setActiveCameraId(nextCam.id);
    soundService.playHandoffLockSound();
    showToast(`Subject handed off to ${nextCam.id} (${nextCam.name})`, "info");
  };

  const handleSimulateIntrusion = (targetCamera?: CCTVCamera) => {
    const targetCam = targetCamera || cameras[1];
    const newTime = new Date().toLocaleTimeString();
    const newSnapshot = generateCCTVFrame(targetCam.id, targetCam.name, true, 2);

    const newTarget = {
      id: `UNK-TARGET-${Date.now().toString().slice(-4)}`,
      codeName: "UNAUTHORIZED PERIMETER BREACHER (DRILL)",
      apparel: "Grey hooded pullover, dark utility cargo pants, athletic shoes",
      physicalFeatures: "Estimated 5'9\", athletic build, avoiding floodlights",
      accessories: "Carrying dark satchel / wire-cutters observed",
      posture: "Scaling perimeter fence line into academic quadrangle",
      threatLevel: "CRITICAL" as const,
      unauthorizedReason: `Intrusion drill on ${targetCam.name}: perimeter fence breach detected`,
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
    showToast("INTRUSION DRILL ACTIVE: Suspect alert dispatched to Chief Alert Console.", "info");
  };

  const handleIntrusionDetected = (payload: any) => {
    const newTime = new Date().toLocaleTimeString();
    const cam = cameras.find((c) => c.id === payload.cameraId) || cameras[0];
    const ai = payload.aiAnalysis;

    const newTarget = {
      id: `UNK-LIVE-${Date.now().toString().slice(-4)}`,
      codeName: "UNAUTHORIZED VISITOR / TRESPASSER",
      apparel: ai?.personDescription?.apparel || "Casual attire without visible campus ID badge",
      physicalFeatures: ai?.personDescription?.features || "Subject captured directly by CCTV camera lens",
      accessories: ai?.personDescription?.accessories || "No visible RFID lanyard",
      posture: ai?.personDescription?.posture || "Approaching campus gateway",
      threatLevel: (ai?.threatLevel as any) || "HIGH",
      unauthorizedReason:
        ai?.reason || "No valid student/staff ID visible; flagged by Gemini Vision CCTV scanner",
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
    showToast("LIVE CCTV SCAN COMPLETE: Subject report sent to Chief Alert Console.", "info");
  };

  const handleTriggerUnrecognizedAlert = (payload: any) => {
    const newTime = new Date().toLocaleTimeString();
    const cam = cameras.find((c) => c.id === payload.cameraId) || cameras[0];

    const newTarget = {
      id: `UNK-FACE-${Date.now().toString().slice(-4)}`,
      codeName: "UNRECOGNIZED SUBJECT",
      apparel: "Unverified visitor attire without college RFID lanyard",
      physicalFeatures: "Unrecognized visual profile against authorized student/staff directory",
      accessories: "No valid badge credential matched",
      posture: "Moving past camera checkpoint without credential verification",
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
    showToast("UNRECOGNIZED SUBJECT ALERT: Alert dispatched to Chief Alert Console.", "error");
  };

  const handleSendBroadcast = async (msgText: string, recipientGroup: string) => {
    try {
      const response = await fetch("/api/broadcast-dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msgText,
          location: currentCam.name,
          cameraId: currentCam.id,
          recipientGroup,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Dispatch failed.");
      }

      const newMsg: DispatchMessage = {
        id: data.dispatchId || `DSP-${Date.now()}`,
        timestamp: data.timestamp || new Date().toLocaleTimeString(),
        targetId: incident?.target.id || "GENERAL",
        sender: `${currentUser.name} (${currentUser.role})`,
        recipientGroup,
        channel: "RADIO_BROADCAST",
        location: currentCam.locationDescription,
        cameraId: currentCam.id,
        cameraName: currentCam.name,
        content: msgText,
        deliveredToCount: data.recipientsCount || 5,
        status: "TRANSMITTED",
      };

      setIncident((prev) =>
        prev ? { ...prev, dispatches: [newMsg, ...prev.dispatches] } : prev
      );
      soundService.playRadioChirp();
      showToast(`Broadcast transmitted to ${recipientGroup}`, "success");
    } catch (err: any) {
      showToast(err?.message || "Radio dispatch failed.", "error");
    }
  };

  const currentCam =
    cameras.find((c) => c.id === (incident?.target.currentCameraId || activeCameraId)) ||
    cameras[0];

  const unreadPersonalAlerts = incident && !incident.isAcknowledgedByPersonalDashboard ? 1 : 0;
  const activeIntruderCount = incident && incident.target.status === "TRACKING_ACTIVE" ? 1 : 0;
  const activeSOSCount = emergencies.filter((e) => e.status !== "RESOLVED").length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex selection:bg-blue-600 selection:text-white transition-colors duration-200">
      {/* Persistent Grouped Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpenMobile={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
        activeSOSCount={activeSOSCount}
        activeIntruderCount={activeIntruderCount}
        unreadPersonalAlerts={unreadPersonalAlerts}
        onOpenWebcamTest={() => setIsWebcamModalOpen(true)}
        onSimulateIntrusion={() => handleSimulateIntrusion()}
      />

      {/* Right Column: Top Header + Alert Banner + Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          activeSOSCount={activeSOSCount}
          unreadNotificationsCount={notifications.filter((n) => !n.read).length}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          currentUser={currentUser}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onOpenSOSModal={() => setIsSOSModalOpen(true)}
          isMuted={isMuted}
          setIsMuted={setIsMuted}
          hasActiveLockdown={Boolean(incident?.isLockdownActive)}
        />

        {/* Floating Intrusion Banner */}
        {incident && (
          <IntrusionAlertBanner
            incident={incident}
            currentCamera={currentCam}
            onGoToPersonalDashboard={() => setActiveTab("personal")}
          />
        )}

        {/* Main Content Viewport with Subsystem Fault Isolation */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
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
                onNavigateTab={navigateSafe}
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
                accessLogs={accessLogs}
              />
            )}

            {/* 8. Personal Alert Dashboard */}
            {activeTab === "personal" && (
              <PersonalDashboard
                incident={incident}
                cameras={cameras}
                onAcknowledgeAlert={() => {
                  setIncident((prev) =>
                    prev ? { ...prev, isAcknowledgedByPersonalDashboard: true } : null
                  );
                  soundService.playRadioChirp();
                  showToast("Intrusion Alert Acknowledged by Chief Alert Console.", "success");
                }}
                onTriggerLockdown={() => {
                  const newStatus = !incident?.isLockdownActive;
                  setIncident((prev) =>
                    prev ? { ...prev, isLockdownActive: newStatus } : null
                  );
                  soundService.playRadioChirp();
                  showToast(
                    newStatus ? "CAMPUS GATES LOCKED" : "GATES UNLOCKED",
                    newStatus ? "error" : "success"
                  );
                }}
                onDispatchQuickResponse={(note) => {
                  handleSendBroadcast(
                    note ||
                      `Immediate intercept requested at ${currentCam.name} (${currentCam.locationDescription})`,
                    "ALL_CAMPUS_GUARDS"
                  );
                }}
                onTriggerCameraSiren={(camId) => {
                  soundService.playIntrusionSiren(3);
                  showToast(`Audible siren sounding on ${camId}`, "info");
                }}
                onSelectCamera={(id) => {
                  setActiveCameraId(id);
                  setActiveTab("control_room");
                }}
                onSwitchToTracking={() => setActiveTab("tracking")}
              />
            )}

            {/* 9. Control Room Grid */}
            {activeTab === "control_room" && (
              <ControlRoomGrid
                cameras={cameras}
                activeCameraId={activeCameraId}
                onSelectCamera={(id) => setActiveCameraId(id)}
                incident={incident}
                onTriggerAlertForCamera={(cam) => {
                  setActiveCameraId(cam.id);
                  handleSimulateIntrusion(cam);
                }}
                onTriggerHandoffNext={handleTriggerHandoffNext}
                onOpenWebcamTest={() => setIsWebcamModalOpen(true)}
              />
            )}

            {/* 10. Camera Tracking Handoff */}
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

            {/* 11. Staff Dispatch Center */}
            {activeTab === "dispatch" && (
              <StaffDispatchCenter
                dispatches={incident?.dispatches || []}
                securityStaff={securityStaff}
                incident={incident}
                currentCamera={currentCam}
                onSendBroadcast={handleSendBroadcast}
                onDispatchOfficer={(id) => {
                  setSecurityStaff((prev) =>
                    prev.map((s) => (s.id === id ? { ...s, status: "INTERCEPTING" } : s))
                  );
                  soundService.playRadioChirp();
                  showToast("Officer dispatched to active perimeter.", "success");
                }}
              />
            )}

            {/* 12. Facial Recognition, Student ID Verification & Access Log Hub */}
            {activeTab === "face_recognition" && (
              <FacialRecognitionHub
                authorizedPersonnel={authorizedPersonnel}
                onAddAuthorizedPerson={handleAddAuthorizedPerson}
                cameras={cameras}
                accessLogs={accessLogs}
                onVerifyStudentId={handleVerifyStudentId}
                onTriggerUnrecognizedAlert={handleTriggerUnrecognizedAlert}
                onOpenWebcamTest={() => setIsWebcamModalOpen(true)}
                onTriggerIntrusionDrill={() => handleSimulateIntrusion()}
              />
            )}
          </ErrorBoundary>
        </main>
      </div>

      {/* User Profile & Role Switcher Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={currentUser}
        allUserProfiles={userProfiles}
        onSwitchRole={handleSwitchRole}
        onUpdatePreferences={handleUpdatePreferences}
      />

      {/* SOS Quick-Launch Overlay Modal */}
      {isSOSModalOpen && (
        <div
          onClick={() => setIsSOSModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[90vh] overflow-y-auto cs-scroll rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 relative"
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                Quick SOS Emergency Dispatch Overlay
              </span>
              <button
                id="btn-close-sos-modal"
                onClick={() => setIsSOSModalOpen(false)}
                aria-label="Close SOS modal"
                className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <SOSSystem
              emergencies={emergencies}
              currentUser={currentUser}
              onTriggerSOS={handleTriggerSOS}
              onUpdateSOSStatus={handleUpdateSOSStatus}
            />
          </div>
        </div>
      )}

      {/* Webcam CCTV Modal */}
      <WebcamCctvModal
        isOpen={isWebcamModalOpen}
        onClose={() => setIsWebcamModalOpen(false)}
        onIntrusionDetected={handleIntrusionDetected}
      />

      {/* System Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-5 z-50 border text-xs font-mono px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 max-w-md ${
            toast.type === "error"
              ? "bg-rose-950 border-rose-700 text-rose-100"
              : toast.type === "success"
              ? "bg-emerald-950 border-emerald-700 text-emerald-100"
              : "bg-slate-900 border-blue-700 text-white"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              toast.type === "error"
                ? "bg-rose-400"
                : toast.type === "success"
                ? "bg-emerald-400"
                : "bg-blue-400"
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
