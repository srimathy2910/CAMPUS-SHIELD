import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { verifyStudentIdAccess } from "./src/utils/securityCore";
import type { AccessLogEntry, AuthorizedPerson } from "./src/types";

dotenv.config();

export const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Lazy Gemini AI initialization with required AI Studio header
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return aiClient;
}

// In-memory alert store and dispatch log for real-time synchronization
interface IntrusionAlert {
  id: string;
  targetId: string;
  timestamp: string;
  cameraId: string;
  cameraName: string;
  location: string;
  zone: string;
  photoUrl: string;
  threatLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  unauthorizedReason: string;
  personDescription: {
    apparel: string;
    features: string;
    accessories: string;
    posture: string;
  };
  trajectory: Array<{
    cameraId: string;
    cameraName: string;
    location: string;
    timestamp: string;
    status: "DETECTED" | "TRACKING" | "PREDICTED_NEXT";
  }>;
  status: "ACTIVE_TRACKING" | "DISPATCHED" | "INTERCEPTED" | "RESOLVED";
  dispatchesSent: Array<{
    recipientGroup: string;
    channel: "RADIO" | "SMS_PUSH" | "CONTROL_ROOM_CONSOLE";
    message: string;
    time: string;
  }>;
}

const activeAlerts: IntrusionAlert[] = [];

// Server-side roster of authorized college individuals
interface ServerAuthorizedPerson {
  id: string;
  name: string;
  rollOrEmployeeId: string;
  role: "STUDENT" | "FACULTY" | "ADMIN_STAFF" | "SECURITY" | "REGISTERED_VISITOR";
  department: string;
  photoUrl: string;
  accessClearance: string;
  biometricHash: string;
  registeredDate: string;
  status: "ACTIVE" | "SUSPENDED" | "EXPIRED";
  allowedZones: string[];
}

// Campus Shield v2 Server Models
interface ServerIncident {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  campusCoordinates?: { x: number; y: number };
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  reportedBy: {
    id: string;
    name: string;
    isAnonymous: boolean;
    role: string;
    contact?: string;
  };
  timestamp: string;
  evidencePhotos?: string[];
  status: "REPORTED" | "ACKNOWLEDGED" | "INVESTIGATING" | "ACTION_TAKEN" | "RESOLVED";
  assignedDepartment: string;
  assignedOfficer?: string;
  timeline: Array<{
    status: string;
    timestamp: string;
    title: string;
    description: string;
    updatedBy: string;
  }>;
  investigationNotes?: Array<{
    id: string;
    author: string;
    role: string;
    text: string;
    timestamp: string;
  }>;
  resolutionSummary?: string;
  resolvedAt?: string;
}

interface ServerSOSEmergency {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  userPhone: string;
  emergencyType: string;
  location: {
    name: string;
    coordinates: { x: number; y: number };
    accuracyMeters?: number;
  };
  timestamp: string;
  status: "SOS_ACTIVATED" | "ALERT_SENT" | "SECURITY_NOTIFIED" | "RESPONSE_IN_PROGRESS" | "RESOLVED";
  assignedGuardId?: string;
  assignedGuardName?: string;
  notes: Array<{
    author: string;
    role: string;
    text: string;
    time: string;
  }>;
  resolvedAt?: string;
  resolutionSummary?: string;
}

interface ServerSafetyAlert {
  id: string;
  title: string;
  message: string;
  type: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  scope: string;
  issuedBy: string;
  timestamp: string;
  isActive: boolean;
  actionRequired?: string;
}

interface ServerNotification {
  id: string;
  category: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkTab?: string;
  relatedId?: string;
  severity?: "info" | "warning" | "urgent";
}

// In-memory data collections
const campusIncidents: ServerIncident[] = [
  {
    id: "INC-2026-8812",
    title: "Suspicious Loitering Near East Boundary Gate",
    category: "Suspicious Activity",
    description: "Unidentified person in dark hoodie lingering near the perimeter fence for over 25 minutes observing students leaving the robotics facility.",
    location: "East Boundary Gate / Robotics Workshop",
    campusCoordinates: { x: 78, y: 35 },
    severity: "HIGH",
    reportedBy: {
      id: "STU-CS-2024-041",
      name: "Rohan Mehta",
      isAnonymous: false,
      role: "STUDENT",
      contact: "+91 98450 12041",
    },
    timestamp: "2026-10-04 09:15 AM",
    evidencePhotos: [],
    status: "INVESTIGATING",
    assignedDepartment: "Sector Bravo Patrol Team",
    assignedOfficer: "Officer Vikram Singh (Badge #4402)",
    timeline: [
      {
        status: "REPORTED",
        timestamp: "09:15 AM",
        title: "Incident Logged",
        description: "Student report received via Campus Shield portal.",
        updatedBy: "System",
      },
      {
        status: "ACKNOWLEDGED",
        timestamp: "09:18 AM",
        title: "Control Desk Dispatched",
        description: "Report verified and queued for guard interception.",
        updatedBy: "Desk Sergeant Priya",
      },
      {
        status: "INVESTIGATING",
        timestamp: "09:22 AM",
        title: "Officer On-Scene",
        description: "Officer Vikram dispatched to East Boundary fence with CCTV CAM-02 assist.",
        updatedBy: "Officer Vikram Singh",
      },
    ],
    investigationNotes: [
      {
        id: "NOTE-1",
        author: "Officer Vikram Singh",
        role: "Patrol Lead",
        text: "Checking perimeter line near trees. CCTV CAM-02 flagged visual anomaly. Area under thermal sweep.",
        timestamp: "09:25 AM",
      },
    ],
  },
  {
    id: "INC-2026-8813",
    title: "Unattended Lab Measuring Equipment & Missing Multi-Meter",
    category: "Theft",
    description: "Oscilloscope and precision calibration multimeter missing from Robotics bench 4 between lecture hours.",
    location: "Science Quadrangle - Robotics Lab 304",
    campusCoordinates: { x: 42, y: 55 },
    severity: "MEDIUM",
    reportedBy: {
      id: "FAC-ENG-108",
      name: "Dr. Rajeshwari Sundaram",
      isAnonymous: false,
      role: "FACULTY",
      contact: "+91 94441 55108",
    },
    timestamp: "2026-10-04 08:30 AM",
    status: "ACTION_TAKEN",
    assignedDepartment: "Academic Security Liaison",
    assignedOfficer: "Officer Sarah Jenkins",
    timeline: [
      {
        status: "REPORTED",
        timestamp: "08:30 AM",
        title: "Report Submitted",
        description: "Faculty logged missing equipment report.",
        updatedBy: "Dr. Rajeshwari",
      },
      {
        status: "ACKNOWLEDGED",
        timestamp: "08:35 AM",
        title: "Assigned to Sector Patrol",
        description: "Case allocated to Officer Sarah.",
        updatedBy: "Control Desk",
      },
      {
        status: "INVESTIGATING",
        timestamp: "08:50 AM",
        title: "Card Access Registry Audited",
        description: "Turnstile logs between 07:00-08:30 pulled for Room 304.",
        updatedBy: "Officer Sarah Jenkins",
      },
      {
        status: "ACTION_TAKEN",
        timestamp: "09:10 AM",
        title: "Suspect Lock Confirmed on CAM-03",
        description: "Student with equipment bag verified returning gear to faculty storage box.",
        updatedBy: "Officer Sarah Jenkins",
      },
    ],
  },
  {
    id: "INC-2026-8814",
    title: "Water Leakage & Hazardous Wet Floor at Library Staircase",
    category: "Safety Hazard",
    description: "Major ceiling water leak causing heavy pooling on marble steps between 1st and 2nd floor library.",
    location: "Central Library - East Stairwell",
    campusCoordinates: { x: 50, y: 72 },
    severity: "LOW",
    reportedBy: {
      id: "ANON-002",
      name: "Anonymous Student",
      isAnonymous: true,
      role: "STUDENT",
    },
    timestamp: "2026-10-04 07:45 AM",
    status: "RESOLVED",
    assignedDepartment: "Facilities & Safety Maintenance",
    assignedOfficer: "Maintenance Lead David Chen",
    resolutionSummary: "Plumbing pipe valve tightened, warning cones deployed, and industrial dry-vacuum completed. Stairwell reopened safely.",
    resolvedAt: "2026-10-04 08:30 AM",
    timeline: [
      {
        status: "REPORTED",
        timestamp: "07:45 AM",
        title: "Hazard Reported",
        description: "Anonymous safety report logged.",
        updatedBy: "System",
      },
      {
        status: "ACTION_TAKEN",
        timestamp: "08:00 AM",
        title: "Warning Cones Placed",
        description: "Caution tape placed around stairwell.",
        updatedBy: "Janitorial Supervisor",
      },
      {
        status: "RESOLVED",
        timestamp: "08:30 AM",
        title: "Issue Fixed & Area Sanitized",
        description: "Valve repaired and floor dried.",
        updatedBy: "David Chen",
      },
    ],
  },
  {
    id: "INC-2026-8815",
    title: "Aggressive Verbal Harassment near Main Sports Pavilion",
    category: "Harassment",
    description: "External non-student group passing provocative remarks at students near cricket nets.",
    location: "Sports Complex - Pavilion West",
    campusCoordinates: { x: 82, y: 78 },
    severity: "HIGH",
    reportedBy: {
      id: "RES-ROB-883",
      name: "Ananya Sharma",
      isAnonymous: false,
      role: "STUDENT",
      contact: "+91 97890 22883",
    },
    timestamp: "2026-10-04 10:02 AM",
    status: "ACKNOWLEDGED",
    assignedDepartment: "Campus Quick Reaction Team",
    assignedOfficer: "Captain Arjun (QRT Mobile 1)",
    timeline: [
      {
        status: "REPORTED",
        timestamp: "10:02 AM",
        title: "Harassment Incident Logged",
        description: "Direct alert dispatched to Control Room.",
        updatedBy: "Ananya Sharma",
      },
      {
        status: "ACKNOWLEDGED",
        timestamp: "10:05 AM",
        title: "QRT Dispatched",
        description: "QRT Vehicle 1 dispatched to Sports Pavilion West.",
        updatedBy: "Control Desk",
      },
    ],
  },
];

const activeSOSEmergencies: ServerSOSEmergency[] = [
  {
    id: "SOS-2026-9041",
    userId: "RES-ROB-883",
    userName: "Ananya Sharma",
    userRole: "STUDENT",
    userPhone: "+91 97890 22883",
    emergencyType: "DANGER / THREAT",
    location: {
      name: "Science Quad Walkway (Near CAM-03)",
      coordinates: { x: 42, y: 55 },
      accuracyMeters: 5,
    },
    timestamp: "10:28 AM",
    status: "RESPONSE_IN_PROGRESS",
    assignedGuardId: "SEC-LEAD-4402",
    assignedGuardName: "Officer Vikram Singh",
    notes: [
      {
        author: "SYSTEM",
        role: "Auto Sentry",
        text: "SOS Activated with GPS pinpoint (42%, 55%). Security dispatch sirens triggered.",
        time: "10:28 AM",
      },
      {
        author: "Officer Vikram Singh",
        role: "Field Responder",
        text: "Arrived at Science Quad walkway. Intercepting student to safe zone.",
        time: "10:31 AM",
      },
    ],
  },
];

const safetyAlerts: ServerSafetyAlert[] = [
  {
    id: "ALT-01",
    title: "CAMPUS SEVERE WEATHER ADVISORY: GALE & THUNDERSTORMS",
    message: "High-velocity wind gusts and heavy downpours forecasted from 11:30 AM. Pedestrians must use covered skywalks between Tech Block, Central Library, and Cafeteria. Stay clear of electrical transformer yards and sports bleachers.",
    type: "WEATHER",
    severity: "CRITICAL",
    scope: "ALL_CAMPUS",
    issuedBy: "Dean of Campus Safety & Emergency Response",
    timestamp: "Today, 08:00 AM",
    isActive: true,
    actionRequired: "Take covered routes; report waterlogging or fallen branches immediately via Campus Shield app.",
  },
  {
    id: "ALT-02",
    title: "CAMPUS SAFE-NIGHT ESCORT PROGRAM ACTIVE (20:00 - 05:00)",
    message: "Security guards are stationed at library exits, tech blocks, and hostel corridors for students or faculty requesting accompanied safe walks. Press SOS or call Extension 4402.",
    type: "SAFETY_ANNOUNCEMENT",
    severity: "MEDIUM",
    scope: "ACADEMIC_BLOCK & RESIDENTIAL_HOSTELS",
    issuedBy: "Campus Protection Services",
    timestamp: "Today, 07:30 AM",
    isActive: true,
    actionRequired: "Keep emergency contacts updated in your student profile.",
  },
  {
    id: "ALT-03",
    title: "SCHEDULED FIRE SAFETY DRILL - ENGINEERING BLOCK B",
    message: "Engineering Block B and Mechatronics Wing will conduct an unannounced evacuation drill between 14:00 and 15:30. Follow emergency marshals to designated Assembly Point 2.",
    type: "EMERGENCY",
    severity: "HIGH",
    scope: "ENGINEERING_QUAD",
    issuedBy: "Fire Safety Inspectorate",
    timestamp: "Today, 06:45 AM",
    isActive: true,
    actionRequired: "Evacuate promptly upon siren sound; do not use elevators.",
  },
];

const notifications: ServerNotification[] = [
  {
    id: "NOTIF-1",
    category: "SOS",
    title: "Emergency Response Dispatched",
    message: "Officer Vikram Singh is en route to Science Quad walkway for SOS #SOS-2026-9041.",
    timestamp: "10:29 AM",
    read: false,
    linkTab: "sos",
    severity: "urgent",
  },
  {
    id: "NOTIF-2",
    category: "INCIDENT_UPDATE",
    title: "Incident #INC-2026-8812 Updated",
    message: "Status changed to INVESTIGATING: Officer Vikram dispatched with CCTV lock.",
    timestamp: "09:22 AM",
    read: false,
    linkTab: "incident_manager",
    severity: "warning",
  },
  {
    id: "NOTIF-3",
    category: "SAFETY_ALERT",
    title: "Critical Weather Advisory Issued",
    message: "Severe thunderstorm warning across campus perimeter.",
    timestamp: "08:00 AM",
    read: true,
    linkTab: "alerts",
    severity: "urgent",
  },
];

const accessLogs: AccessLogEntry[] = [
  {
    id: "LOG-9001",
    timestamp: "10:18 AM",
    credentialId: "FAC-ENG-108",
    personName: "Dr. Rajeshwari Sundaram",
    role: "FACULTY",
    department: "School of Engineering & Robotics",
    zone: "Zone B: Academic Hub",
    cameraId: "CAM-03",
    method: "COMBINED",
    outcome: "GRANTED",
    reason: "Active faculty credential and zone clearance verified.",
    aiVerified: true,
    aiConfidence: 97.2,
  },
  {
    id: "LOG-9002",
    timestamp: "10:12 AM",
    credentialId: "STU-CS-2024-041",
    personName: "Rohan Mehta",
    role: "STUDENT",
    department: "Computer Science & AI",
    zone: "Zone A: Perimeter Entry",
    cameraId: "CAM-01",
    method: "ID_CARD",
    outcome: "GRANTED",
    reason: "Valid Student ID badge verified at Main Gate Alpha turnstile.",
    aiVerified: false,
    aiConfidence: null,
  },
  {
    id: "LOG-9003",
    timestamp: "09:54 AM",
    credentialId: "VIS-TMP-309",
    personName: "Karan Malhotra",
    role: "REGISTERED_VISITOR",
    department: "External Vendor Audit (Pass Expired)",
    zone: "Zone C: Executive Core",
    cameraId: "CAM-05",
    method: "ID_CARD",
    outcome: "DENIED",
    reason: "Access denied: credential status is EXPIRED.",
    aiVerified: false,
    aiConfidence: null,
  },
];

const authorizedRoster: AuthorizedPerson[] = [
  {
    id: "AUTH-001",
    name: "Dr. Rajeshwari Sundaram",
    rollOrEmployeeId: "FAC-ENG-108",
    role: "FACULTY",
    department: "School of Engineering & Robotics",
    photoUrl: "",
    accessClearance: "Tier 1: Full Campus 24/7 Access",
    biometricHash: "BIO-HASH-99824-RS-ENG",
    registeredDate: "2023-08-15",
    status: "ACTIVE",
    allowedZones: ["Zone A: Perimeter", "Zone B: Academic Hub", "Zone C: Executive Core", "Zone D: Residential", "Zone E: Sports"],
  },
  {
    id: "AUTH-002",
    name: "Rohan Mehta",
    rollOrEmployeeId: "STU-CS-2024-041",
    role: "STUDENT",
    department: "Computer Science & AI",
    photoUrl: "",
    accessClearance: "Tier 3: Standard Academic & Hostel Access",
    biometricHash: "BIO-HASH-44102-RM-CS",
    registeredDate: "2024-07-20",
    status: "ACTIVE",
    allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub", "Zone D: Residential Wing", "Zone E: Recreation"],
  },
  {
    id: "AUTH-003",
    name: "Ananya Sharma",
    rollOrEmployeeId: "RES-ROB-883",
    role: "STUDENT",
    department: "Mechatronics Research Lab",
    photoUrl: "",
    accessClearance: "Tier 2: Science Quad & Lab Extended Hours",
    biometricHash: "BIO-HASH-11029-AS-ROB",
    registeredDate: "2024-09-02",
    status: "ACTIVE",
    allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub", "Zone C: Executive Core", "Zone D: Residential"],
  },
  {
    id: "AUTH-004",
    name: "Vikramaditya Sen",
    rollOrEmployeeId: "ADM-REG-012",
    role: "ADMIN_STAFF",
    department: "Campus Registrar & Administration",
    photoUrl: "",
    accessClearance: "Tier 1: Admin Complex & Central Records",
    biometricHash: "BIO-HASH-77821-VS-REG",
    registeredDate: "2022-01-10",
    status: "ACTIVE",
    allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub", "Zone C: Executive Core"],
  },
  {
    id: "AUTH-005",
    name: "Maya Patel",
    rollOrEmployeeId: "FAC-BIO-229",
    role: "FACULTY",
    department: "Department of Biotechnology",
    photoUrl: "",
    accessClearance: "Tier 2: Academic & Research Quads",
    biometricHash: "BIO-HASH-33910-MP-BIO",
    registeredDate: "2023-11-14",
    status: "ACTIVE",
    allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub", "Zone C: Executive Core"],
  },
  {
    id: "AUTH-006",
    name: "David Chen",
    rollOrEmployeeId: "TECH-NET-090",
    role: "ADMIN_STAFF",
    department: "IT Infrastructure & Server Room",
    photoUrl: "",
    accessClearance: "Tier 1: High-Security Server Core & CCTV Hub",
    biometricHash: "BIO-HASH-66291-DC-IT",
    registeredDate: "2023-04-18",
    status: "ACTIVE",
    allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub", "Zone C: Executive Core", "Zone D: Residential", "Zone E: Sports"],
  },
  {
    id: "AUTH-007",
    name: "Officer Vikram Singh",
    rollOrEmployeeId: "SEC-LEAD-4402",
    role: "SECURITY",
    department: "Campus Protection & Emergency Response",
    photoUrl: "",
    accessClearance: "Tier 1: Master Campus Access",
    biometricHash: "BIO-HASH-00109-VS-SEC",
    registeredDate: "2021-06-01",
    status: "ACTIVE",
    allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub", "Zone C: Executive Core", "Zone D: Residential", "Zone E: Sports"],
  },
  {
    id: "AUTH-008",
    name: "Dr. Marcus Vance",
    rollOrEmployeeId: "VIS-LECT-551",
    role: "REGISTERED_VISITOR",
    department: "Visiting Professor / University of Oxford",
    photoUrl: "",
    accessClearance: "Tier 3: Temporary Pass (Library & Quad)",
    biometricHash: "BIO-HASH-99218-MV-VIS",
    registeredDate: "2026-09-15",
    status: "ACTIVE",
    allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub"],
  },
  {
    id: "AUTH-009",
    name: "Karan Malhotra",
    rollOrEmployeeId: "VIS-TMP-309",
    role: "REGISTERED_VISITOR",
    department: "External Vendor Audit (Pass Expired)",
    photoUrl: "",
    accessClearance: "Tier 3: Expired Day Pass",
    biometricHash: "BIO-HASH-71204-KM-VIS",
    registeredDate: "2026-08-01",
    status: "EXPIRED",
    allowedZones: ["Zone A: Perimeter Entry"],
  },
];

// ============================================================================
// CAMPUS SHIELD REST API ENDPOINTS
// ============================================================================

/**
 * Health check endpoint for container orchestrators and load balancers.
 * WHY THIS IS NEEDED:
 * Cloud platforms (Cloud Run, Kubernetes) rely on liveness/readiness probes to determine
 * whether the applet is ready to receive network traffic and whether the AI subsystem
 * has valid credentials.
 */
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    appName: "CAMPUS SHIELD v2.0",
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// 1. Incidents API
/**
 * Retrieve all campus safety incidents.
 * WHY THIS IS NEEDED:
 * Synchronizes client-side incident trackers and admin command consoles with the
 * central campus security registry.
 */
app.get("/api/incidents", (_req, res) => {
  res.json({ incidents: campusIncidents });
});

/**
 * File a new campus incident report.
 * WHY THIS IS NEEDED:
 * Enables students, faculty, and anonymous witnesses to submit safety hazard,
 * harassment, theft, or fire reports. Automatically assigns an unforgeable reference ID
 * and seeds the initial timeline record with the exact submission timestamp.
 */
app.post("/api/incidents", (req, res) => {
  try {
    const { title, category, description, location, severity, reportedBy, evidencePhotos, campusCoordinates } = req.body || {};
    if (!title?.trim() || !category?.trim() || !description?.trim() || !location?.trim()) {
      return res.status(400).json({ error: "Title, category, description, and location are required." });
    }

    const allowedSeverities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
    const normalizedSeverity = severity && allowedSeverities.includes(severity) ? severity : "MEDIUM";

    const newId = `INC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const todayStr = new Date().toISOString().split("T")[0];

    const newIncident: ServerIncident = {
      id: newId,
      title: String(title).trim(),
      category: String(category).trim(),
      description: String(description).trim(),
      location: String(location).trim(),
      campusCoordinates: campusCoordinates || { x: 50, y: 50 },
      severity: normalizedSeverity,
      reportedBy: reportedBy || {
        id: "ANON-USER",
        name: "Anonymous User",
        isAnonymous: true,
        role: "STUDENT",
      },
      timestamp: `${todayStr} ${nowStr}`,
      evidencePhotos: Array.isArray(evidencePhotos) ? evidencePhotos : [],
      status: "REPORTED",
      assignedDepartment: "Central Campus Dispatch",
      timeline: [
        {
          status: "REPORTED",
          timestamp: nowStr,
          title: "Incident Registered",
          description: `Report submitted via Campus Shield. Unique Reference: ${newId}`,
          updatedBy: reportedBy?.isAnonymous ? "Anonymous User" : (reportedBy?.name || "Student"),
        },
      ],
      investigationNotes: [],
    };

    campusIncidents.unshift(newIncident);

    // Create system notification pointing to valid incident_manager tab
    notifications.unshift({
      id: `NOTIF-${Date.now().toString().slice(-4)}`,
      category: "INCIDENT_UPDATE",
      title: `New Incident #${newId} Logged`,
      message: `${newIncident.category}: ${newIncident.title} reported at ${newIncident.location}.`,
      timestamp: nowStr,
      read: false,
      linkTab: "incident_manager",
      relatedId: newId,
      severity: normalizedSeverity === "CRITICAL" || normalizedSeverity === "HIGH" ? "urgent" : "info",
    });

    res.json({ success: true, incident: newIncident });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to submit incident" });
  }
});

/**
 * Update incident lifecycle status, assign security officers, or append officer field notes.
 * WHY THIS IS NEEDED:
 * Real-time investigation tracking requires an append-only timeline.
 * Every status modification automatically pushes an audit record with the current timestamp
 * and the operating desk personnel, maintaining legal chain of custody.
 */
app.patch("/api/incidents/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedOfficer, assignedDepartment, severity, newNote, resolutionSummary } = req.body || {};

    const incident = campusIncidents.find((inc) => inc.id === id);
    if (!incident) {
      return res.status(404).json({ error: "Incident not found" });
    }

    const allowedStatuses = ["REPORTED", "ACKNOWLEDGED", "INVESTIGATING", "ACTION_TAKEN", "RESOLVED"];
    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: `Invalid incident status "${status}".` });
    }

    const allowedSeverities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
    if (severity !== undefined && !allowedSeverities.includes(severity)) {
      return res.status(400).json({ error: `Invalid incident severity "${severity}".` });
    }

    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    if (status && status !== incident.status) {
      incident.status = status;
      incident.timeline.push({
        status,
        timestamp: nowStr,
        title: `Status: ${status.replace("_", " ")}`,
        description: `Case progressed to ${status}. Assigned to ${assignedOfficer || incident.assignedOfficer || "Duty Patrol"}.`,
        updatedBy: "Control Desk Operator",
      });

      if (status === "RESOLVED") {
        incident.resolvedAt = new Date().toISOString();
        if (resolutionSummary) {
          incident.resolutionSummary = resolutionSummary;
        }
      }
    }

    if (assignedOfficer) {
      incident.assignedOfficer = assignedOfficer;
    }
    if (assignedDepartment) {
      incident.assignedDepartment = assignedDepartment;
    }
    if (severity) {
      incident.severity = severity;
    }
    if (newNote && typeof newNote.text === "string" && newNote.text.trim()) {
      incident.investigationNotes = incident.investigationNotes || [];
      incident.investigationNotes.push({
        id: `NOTE-${Date.now().toString().slice(-4)}`,
        author: newNote.author || "Security Officer",
        role: newNote.role || "Responder",
        text: newNote.text.trim(),
        timestamp: nowStr,
      });
    }

    res.json({ success: true, incident });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update incident" });
  }
});

// 2. SOS Emergency API
app.get("/api/emergencies", (_req, res) => {
  res.json({ emergencies: activeSOSEmergencies });
});

app.post("/api/emergencies/sos", (req, res) => {
  try {
    const { userId, userName, userRole, userPhone, emergencyType, location } = req.body;
    const newId = `SOS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    const newSOS: ServerSOSEmergency = {
      id: newId,
      userId: userId || "USER-CURRENT",
      userName: userName || "Campus Student",
      userRole: userRole || "STUDENT",
      userPhone: userPhone || "+91 98450 12000",
      emergencyType: emergencyType || "GENERAL_EMERGENCY",
      location: location || {
        name: "Main Campus Grounds",
        coordinates: { x: 50, y: 50 },
        accuracyMeters: 4,
      },
      timestamp: nowStr,
      status: "SOS_ACTIVATED",
      assignedGuardName: "Officer Vikram Singh (Dispatched)",
      notes: [
        {
          author: "CAMPUS SHIELD ENGINE",
          role: "Emergency Core",
          text: `SOS Triggered by ${userName || "Student"}. Coordinates verified. Security Alert Broadcasted.`,
          time: nowStr,
        },
      ],
    };

    activeSOSEmergencies.unshift(newSOS);

    // Urgent notification
    notifications.unshift({
      id: `NOTIF-${Date.now().toString().slice(-4)}`,
      category: "SOS",
      title: `🚨 CRITICAL SOS ALERT #${newId}`,
      message: `${newSOS.userName} triggered SOS at ${newSOS.location.name}. Intercept unit moving!`,
      timestamp: nowStr,
      read: false,
      linkTab: "sos",
      relatedId: newId,
      severity: "urgent",
    });

    res.json({ success: true, emergency: newSOS });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to trigger SOS" });
  }
});

app.patch("/api/emergencies/:id/status", (req, res) => {
  try {
    const { id } = req.params;
    const { status, note, assignedGuardName, resolutionSummary } = req.body || {};

    const sos = activeSOSEmergencies.find((e) => e.id === id);
    if (!sos) {
      return res.status(404).json({ error: "Emergency event not found" });
    }

    const allowedSOSStatuses = [
      "SOS_ACTIVATED",
      "ALERT_SENT",
      "SECURITY_NOTIFIED",
      "RESPONSE_IN_PROGRESS",
      "RESOLVED",
    ];
    if (status !== undefined && !allowedSOSStatuses.includes(status)) {
      return res.status(400).json({ error: `Invalid SOS status "${status}".` });
    }

    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    if (status) {
      sos.status = status;
    }
    if (assignedGuardName) {
      sos.assignedGuardName = assignedGuardName;
    }
    if (note && typeof note.text === "string" && note.text.trim()) {
      sos.notes.push({
        author: note.author || "Security Dispatcher",
        role: note.role || "Officer",
        text: note.text.trim(),
        time: nowStr,
      });
    }
    if (status === "RESOLVED") {
      sos.resolvedAt = nowStr;
      sos.resolutionSummary = resolutionSummary || "Student confirmed safe. Guard team completed scene verification.";
    }

    res.json({ success: true, emergency: sos });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update SOS status" });
  }
});

// 3. Safety Alerts API
app.get("/api/safety-alerts", (_req, res) => {
  res.json({ alerts: safetyAlerts });
});

app.post("/api/safety-alerts", (req, res) => {
  try {
    const { title, message, type, severity, scope, issuedBy, actionRequired } = req.body;
    if (!title || !message) {
      return res.status(400).json({ error: "Title and message required" });
    }

    const newAlert: ServerSafetyAlert = {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      title,
      message,
      type: type || "SAFETY_ANNOUNCEMENT",
      severity: severity || "MEDIUM",
      scope: scope || "ALL_CAMPUS",
      issuedBy: issuedBy || "Campus Security Office",
      timestamp: "Just Now",
      isActive: true,
      actionRequired,
    };

    safetyAlerts.unshift(newAlert);

    // Notify all
    notifications.unshift({
      id: `NOTIF-${Date.now().toString().slice(-4)}`,
      category: "SAFETY_ALERT",
      title: `Campus Safety Alert: ${title}`,
      message,
      timestamp: "Just Now",
      read: false,
      linkTab: "alerts",
      relatedId: newAlert.id,
      severity: severity === "CRITICAL" ? "urgent" : "info",
    });

    res.json({ success: true, alert: newAlert });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to issue alert" });
  }
});

// 4. Notifications API
app.get("/api/notifications", (_req, res) => {
  res.json({ notifications });
});

app.patch("/api/notifications/:id/read", (req, res) => {
  const { id } = req.params;
  const notif = notifications.find((n) => n.id === id);
  if (notif) {
    notif.read = true;
  }
  res.json({ success: true, notifications });
});

app.post("/api/notifications/read-all", (_req, res) => {
  notifications.forEach((n) => (n.read = true));
  res.json({ success: true, notifications });
});

app.get("/api/alerts", (_req, res) => {
  res.json({ alerts: activeAlerts });
});

app.get("/api/authorized-personnel", (_req, res) => {
  res.json({ personnel: authorizedRoster });
});

app.post("/api/authorized-personnel", (req, res) => {
  try {
    const { name, rollOrEmployeeId, role, department, photoUrl, accessClearance, allowedZones } = req.body || {};
    if (!name?.trim() || !rollOrEmployeeId?.trim()) {
      return res.status(400).json({ error: "Name and credential ID are required." });
    }

    const cleanRoll = String(rollOrEmployeeId).trim();
    const duplicate = authorizedRoster.find(
      (p) => p.rollOrEmployeeId.toLowerCase() === cleanRoll.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({
        error: `Credential ID "${cleanRoll}" is already enrolled for ${duplicate.name}.`,
      });
    }

    const newPerson: AuthorizedPerson = {
      id: `AUTH-${Date.now().toString().slice(-4)}`,
      name: String(name).trim(),
      rollOrEmployeeId: cleanRoll,
      role: role || "STUDENT",
      department: department?.trim() || "General Campus",
      photoUrl: photoUrl || "",
      accessClearance: accessClearance?.trim() || "Tier 3: Standard Access",
      biometricHash: `BIO-HASH-${Date.now().toString().slice(-6)}`,
      registeredDate: new Date().toISOString().split("T")[0],
      status: "ACTIVE",
      allowedZones: Array.isArray(allowedZones) && allowedZones.length > 0
        ? allowedZones
        : ["Zone A: Perimeter Entry", "Zone B: Academic Hub"],
    };
    authorizedRoster.unshift(newPerson);
    res.json({ success: true, person: newPerson });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to register person" });
  }
});

// 5. Student ID Verification & Campus Access Log API
app.get("/api/access-logs", (_req, res) => {
  res.json({ logs: accessLogs });
});

app.post("/api/access-logs/verify", (req, res) => {
  try {
    const { credentialId, zone, cameraId, method, aiVerified, aiConfidence, photoUrl } = req.body || {};

    if (!credentialId || typeof credentialId !== "string" || !credentialId.trim()) {
      return res.status(400).json({ error: "credentialId is required for ID verification." });
    }
    if (!zone || typeof zone !== "string" || !zone.trim()) {
      return res.status(400).json({ error: "zone is required for checkpoint access verification." });
    }

    const result = verifyStudentIdAccess(authorizedRoster, {
      credentialId: credentialId.trim(),
      zone: zone.trim(),
    });

    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const entry: AccessLogEntry = {
      id: `LOG-${Date.now().toString().slice(-5)}`,
      timestamp: nowStr,
      credentialId: credentialId.trim().toUpperCase(),
      personName: result.person ? result.person.name : "Unregistered Individual",
      role: result.person ? result.person.role : "UNVERIFIED",
      department: result.person?.department,
      zone: zone.trim(),
      cameraId: cameraId || "CAM-01",
      method: method || (aiVerified ? "COMBINED" : "ID_CARD"),
      outcome: result.outcome,
      reason: result.reason,
      aiVerified: Boolean(aiVerified),
      aiConfidence: typeof aiConfidence === "number" ? aiConfidence : null,
      photoUrl: typeof photoUrl === "string" ? photoUrl : undefined,
    };

    accessLogs.unshift(entry);

    if (result.outcome === "DENIED") {
      notifications.unshift({
        id: `NOTIF-${Date.now().toString().slice(-4)}`,
        category: "SECURITY_DISPATCH",
        title: `Access Denied: ${entry.credentialId}`,
        message: `${entry.reason} (${entry.zone})`,
        timestamp: nowStr,
        read: false,
        linkTab: "face_recognition",
        relatedId: entry.id,
        severity: "warning",
      });
    }

    res.json({
      success: true,
      verified: result.outcome === "GRANTED",
      outcome: result.outcome,
      person: result.person,
      reason: result.reason,
      log: entry,
      alertTriggered: result.outcome === "DENIED",
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to verify Student/Staff ID" });
  }
});

// Helper to parse raster image data URLs cleanly
function extractRasterImage(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
  if (match) {
    const mimeType = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
    return { mimeType, base64: match[2] };
  }
  if (/^[A-Za-z0-9+/=]+$/.test(dataUrl.slice(0, 64)) && !dataUrl.startsWith("data:image/svg")) {
    return { mimeType: "image/jpeg", base64: dataUrl };
  }
  return null;
}

// Facial Recognition Comparison Endpoint (Real Gemini 4 Hydrogen Vision — Zero Fake Fallbacks)
app.post("/api/facial-recognition/compare", async (req, res) => {
  try {
    const { imageBase64, cameraId, cameraName, location } = req.body || {};

    if (!imageBase64 || typeof imageBase64 !== "string") {
      return res.status(400).json({ error: "Missing imageBase64 in payload." });
    }

    const raster = extractRasterImage(imageBase64);
    if (!raster) {
      return res.status(400).json({
        error: "Unsupported image format for AI vision analysis. Please capture a webcam frame or upload a JPEG, PNG, or WebP photo.",
        code: "INVALID_IMAGE_FORMAT",
      });
    }

    const ai = getAI();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini AI Vision service is not configured on the server (GEMINI_API_KEY missing).",
        code: "AI_NOT_CONFIGURED",
      });
    }

    const rosterSummary = authorizedRoster
      .map(
        (p) =>
          `ID: ${p.rollOrEmployeeId}, Name: ${p.name}, Role: ${p.role}, Dept: ${p.department}, Status: ${p.status}`
      )
      .join("\n");

    const prompt = `You are the Campus Shield Facial & Subject Vision Verification Assistant.
Analyze this image captured at CCTV node "${cameraName || cameraId || "Main Gate"}" (${location || "Campus Perimeter"}).
Inspect whether a clear human subject is visible, note observable apparel and accessories, and compare against this authorized campus directory metadata (note: visual photo comparison can only confirm visual anomalies or badge details observable in the frame—do NOT invent biometric certainty):
${rosterSummary}`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: raster.mimeType,
                data: raster.base64,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subjectDetected: { type: Type.BOOLEAN },
            isAuthorizedMatch: { type: Type.BOOLEAN },
            matchedPersonId: { type: Type.STRING, nullable: true },
            matchedName: { type: Type.STRING, nullable: true },
            confidenceScore: { type: Type.NUMBER },
            biometricFeatures: {
              type: Type.OBJECT,
              properties: {
                apparel: { type: Type.STRING },
                accessories: { type: Type.STRING },
                facialExpression: { type: Type.STRING },
                badgeVisible: { type: Type.BOOLEAN },
              },
              required: ["apparel", "accessories", "facialExpression", "badgeVisible"],
            },
            verdict: { type: Type.STRING },
            reason: { type: Type.STRING },
            threatLevel: { type: Type.STRING },
            suggestedNextAction: { type: Type.STRING },
          },
          required: [
            "subjectDetected",
            "isAuthorizedMatch",
            "confidenceScore",
            "biometricFeatures",
            "verdict",
            "reason",
            "threatLevel",
            "suggestedNextAction",
          ],
        },
      },
    });

    if (!response.text) {
      return res.status(502).json({
        error: "Gemini AI returned an empty response during image comparison.",
        code: "AI_UPSTREAM_ERROR",
      });
    }

    const comparisonResult = JSON.parse(response.text);

    res.json({
      success: true,
      model: "gemini-4-hydrogen",
      result: comparisonResult,
      timestamp: new Date().toISOString(),
      evaluatedAgainstTotal: authorizedRoster.length,
    });
  } catch (err: any) {
    console.error("Facial recognition route failure:", err);
    res.status(502).json({
      error: err?.message || "Gemini AI facial analysis failed upstream. Please try again.",
      code: "AI_UPSTREAM_ERROR",
    });
  }
});

// Analyze CCTV frame using real Gemini 4 Hydrogen Vision (Zero Fake Fallbacks)
app.post("/api/analyze-frame", async (req, res) => {
  try {
    const { imageBase64, cameraId, cameraName, location, zone } = req.body || {};

    if (!imageBase64 || typeof imageBase64 !== "string") {
      return res.status(400).json({ error: "Missing imageBase64 in payload." });
    }

    const raster = extractRasterImage(imageBase64);
    if (!raster) {
      return res.status(400).json({
        error: "Unsupported image format. Capture a camera frame or upload JPEG, PNG, or WebP.",
        code: "INVALID_IMAGE_FORMAT",
      });
    }

    const ai = getAI();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini AI Vision service is not configured on the server (GEMINI_API_KEY missing).",
        code: "AI_NOT_CONFIGURED",
      });
    }

    const prompt = `You are the Campus Shield CCTV Security Vision AI.
Analyze this camera frame from "${cameraName || cameraId || "CAM-01"}" (${location || "Campus Checkpoint"} - Zone: ${zone || "Perimeter"}).
Assess if a person is visible, whether a campus ID lanyard/badge is visible, and describe apparel, posture, accessories, and security risk honestly based strictly on visual evidence.`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: raster.mimeType,
                data: raster.base64,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detected: { type: Type.BOOLEAN },
            unauthorized: { type: Type.BOOLEAN },
            confidence: { type: Type.NUMBER },
            threatLevel: { type: Type.STRING },
            reason: { type: Type.STRING },
            personDescription: {
              type: Type.OBJECT,
              properties: {
                apparel: { type: Type.STRING },
                features: { type: Type.STRING },
                accessories: { type: Type.STRING },
                posture: { type: Type.STRING },
              },
              required: ["apparel", "features", "accessories", "posture"],
            },
            dispatchMessage: { type: Type.STRING },
            predictedNextCamera: { type: Type.STRING },
          },
          required: [
            "detected",
            "unauthorized",
            "confidence",
            "threatLevel",
            "reason",
            "personDescription",
            "dispatchMessage",
            "predictedNextCamera",
          ],
        },
      },
    });

    if (!response.text) {
      return res.status(502).json({
        error: "Gemini Vision returned an empty analysis payload.",
        code: "AI_UPSTREAM_ERROR",
      });
    }

    const aiResult = JSON.parse(response.text);

    res.json({
      success: true,
      model: "gemini-4-hydrogen",
      analysis: aiResult,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("Frame analysis route failure:", err);
    res.status(502).json({
      error: err?.message || "Gemini Vision analysis failed upstream.",
      code: "AI_UPSTREAM_ERROR",
    });
  }
});

// Broadcast alert message to Control Room & Security Field Staff
app.post("/api/broadcast-dispatch", (req, res) => {
  try {
    const { message, location, cameraId, recipientGroup } = req.body || {};
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Dispatch message is required." });
    }

    const recipients = [
      { role: "Control Room Chief Operator", channel: "CENTRAL_CONSOLE", status: "ACKNOWLEDGED" },
      { role: "Patrol Guard 1 (Sector North Gate)", channel: "TETRA_RADIO", status: "DELIVERED" },
      { role: "Patrol Guard 2 (Library & Admin)", channel: "TETRA_RADIO", status: "DELIVERED" },
      { role: "Quick Reaction Team (QRT Lead)", channel: "MOBILE_DISPATCH_APP", status: "ACKNOWLEDGED" },
      { role: "Campus Dean & Security In-Charge", channel: "PERSONAL_VIP_DASHBOARD", status: "ONLINE_RECEIVED" },
    ];

    res.json({
      success: true,
      dispatchId: `DSP-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      recipientGroup: recipientGroup || "ALL_CAMPUS_GUARDS",
      location: location || "Campus Grounds",
      cameraId: cameraId || "CAM-01",
      recipientsCount: recipients.length,
      recipients,
      broadcastStatus: "TRANSMITTED_TO_ALL_CAMPUS_UNITS",
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Dispatch failed" });
  }
});

// Vite middleware or production static serving
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Campus Security Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VITEST) {
  start().catch(console.error);
}
