export type ThreatLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface CCTVCamera {
  id: string;
  name: string;
  zone: string;
  locationDescription: string;
  status: "ONLINE" | "RECORDING" | "ALERT_LOCK" | "OFFLINE";
  ipAddress: string;
  fps: number;
  resolution: string;
  connectedCameraIds: string[]; // Adjacent cameras for handoff
  mapCoordinates: { x: number; y: number }; // percentage for campus map
  feedType: "simulated" | "webcam" | "static";
  sampleImage: string;
}

export interface SuspectProfile {
  id: string;
  codeName: string;
  apparel: string;
  physicalFeatures: string;
  accessories: string;
  posture: string;
  threatLevel: ThreatLevel;
  unauthorizedReason: string;
  photoUrl: string;
  firstDetectedTime: string;
  firstCameraId: string;
  currentCameraId: string;
  status: "TRACKING_ACTIVE" | "APPREHENDED" | "CONTAINED" | "SEARCHING";
  // Facial recognition comparison details
  faceRecognitionStatus?: "UNRECOGNIZED" | "NO_MATCH_FOUND" | "SUSPICIOUS_ANOMALY";
  facialMatchConfidence?: number;
}

export interface TrajectoryStep {
  stepNumber: number;
  cameraId: string;
  cameraName: string;
  location: string;
  timestamp: string;
  snapshotUrl: string;
  status: "PAST" | "CURRENT_LOCK" | "PREDICTED_NEXT";
  dwellTimeSeconds?: number;
  direction?: string;
  headingDegrees?: number;
  campusCoordinates?: { x: number; y: number };
}

export interface DispatchMessage {
  id: string;
  timestamp: string;
  targetId: string;
  sender: string; // e.g. "CCTV Automated Engine" or "Chief Officer"
  recipientGroup: string; // "All Security Guards" or "Sector 2 Patrol"
  channel: "RADIO_BROADCAST" | "SMS_ALERT" | "CONTROL_ROOM_CONSOLE" | "PERSONAL_DASHBOARD";
  location: string;
  cameraId: string;
  cameraName: string;
  content: string;
  photoUrl?: string;
  deliveredToCount: number;
  status: "TRANSMITTED" | "ACKNOWLEDGED" | "RESOLVED";
  replies?: Array<{
    author: string;
    role: string;
    text: string;
    time: string;
  }>;
}

export interface SecurityStaff {
  id: string;
  name: string;
  badgeNumber: string;
  role: string;
  sector: string;
  assignedCameraZone: string;
  status: "ON_PATROL" | "INTERCEPTING" | "AT_CONTROL_ROOM" | "DISPATCHED";
  batteryPercent: number;
  radioFrequency: string;
}

export interface AuthorizedPerson {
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

export interface FaceRecognitionScanResult {
  id: string;
  timestamp: string;
  cameraId: string;
  cameraName: string;
  location: string;
  photoUrl: string;
  status: "AUTHORIZED_MATCH" | "UNRECOGNIZED_PERSON";
  matchedPerson?: AuthorizedPerson;
  confidenceScore: number; // 0 - 100%
  topCandidateMatches: Array<{
    personId: string;
    name: string;
    role: string;
    score: number;
  }>;
  facialLandmarksCount: number;
  alertTriggered: boolean;
  notes: string;
}

export interface TrackingTelemetry {
  isAutoTrackingActive: boolean;
  autoSwitchCountdownSec: number;
  currentCoordinates: { x: number; y: number };
  headingDegrees: number;
  velocityMps: number;
  distanceTraversedMeters: number;
  proximityToCriticalPoints: Array<{
    name: string;
    distanceMeters: number;
    risk: "LOW" | "ELEVATED" | "CRITICAL";
  }>;
  isTransitioningCamera: boolean;
}

export interface IntrusionIncident {
  id: string;
  target: SuspectProfile;
  originCamera: CCTVCamera;
  currentCamera: CCTVCamera;
  trajectory: TrajectoryStep[];
  dispatches: DispatchMessage[];
  timestamp: string;
  isAcknowledgedByPersonalDashboard: boolean;
  isLockdownActive: boolean;
  telemetry?: TrackingTelemetry;
}

// ==========================================
// CAMPUS SHIELD V2 EXTENDED SAFETY MODELS
// ==========================================

export type UserRole = "STUDENT" | "STAFF" | "SECURITY" | "ADMIN";

export interface UserProfile {
  id: string;
  name: string;
  rollOrEmployeeId: string;
  role: UserRole;
  department: string;
  email: string;
  phone: string;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  avatarUrl?: string;
  notificationPreferences: {
    email: boolean;
    sms: boolean;
    push: boolean;
    urgentOnly: boolean;
  };
}

export type SOSStatus =
  | "SOS_ACTIVATED"
  | "ALERT_SENT"
  | "SECURITY_NOTIFIED"
  | "RESPONSE_IN_PROGRESS"
  | "RESOLVED";

export interface SOSEmergency {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  userPhone: string;
  emergencyType: "DANGER / THREAT" | "MEDICAL" | "ACCIDENT" | "HARASSMENT" | "GENERAL_EMERGENCY";
  location: {
    name: string;
    coordinates: { x: number; y: number };
    accuracyMeters?: number;
  };
  timestamp: string;
  status: SOSStatus;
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

export type IncidentCategory =
  | "Harassment"
  | "Theft"
  | "Medical Emergency"
  | "Fire"
  | "Accident"
  | "Suspicious Activity"
  | "Safety Hazard"
  | "Other";

export type IncidentSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type IncidentStatus =
  | "REPORTED"
  | "ACKNOWLEDGED"
  | "INVESTIGATING"
  | "ACTION_TAKEN"
  | "RESOLVED";

export interface IncidentTimelineStep {
  status: IncidentStatus;
  timestamp: string;
  title: string;
  description: string;
  updatedBy: string;
}

export interface CampusIncident {
  id: string;
  title: string;
  category: IncidentCategory;
  description: string;
  location: string;
  campusCoordinates?: { x: number; y: number };
  severity: IncidentSeverity;
  reportedBy: {
    id: string;
    name: string;
    isAnonymous: boolean;
    role: string;
    contact?: string;
  };
  timestamp: string;
  evidencePhotos?: string[];
  status: IncidentStatus;
  assignedDepartment: string;
  assignedOfficer?: string;
  timeline: IncidentTimelineStep[];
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

export type SafetyAlertType =
  | "EMERGENCY"
  | "SAFETY_ANNOUNCEMENT"
  | "MAINTENANCE"
  | "WEATHER"
  | "CAMPUS_CLOSURE";

export interface SafetyAlert {
  id: string;
  title: string;
  message: string;
  type: SafetyAlertType;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  scope: string;
  issuedBy: string;
  timestamp: string;
  isActive: boolean;
  actionRequired?: string;
}

export interface SafetyMapFeature {
  id: string;
  type:
    | "SECURITY_OFFICE"
    | "MEDICAL_CENTER"
    | "FIRE_POINT"
    | "SAFE_ZONE"
    | "EMERGENCY_PHONE"
    | "CCTV_TOWER";
  name: string;
  location: string;
  coordinates: { x: number; y: number };
  details: string;
  contactNumber?: string;
}

export interface CampusNotification {
  id: string;
  category: "SOS" | "INCIDENT_UPDATE" | "SAFETY_ALERT" | "SECURITY_DISPATCH" | "SYSTEM";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkTab?: string;
  relatedId?: string;
  severity?: "info" | "warning" | "urgent";
}

export type AccessMethod = "ID_CARD" | "AI_VISION" | "COMBINED";
export type AccessOutcome = "GRANTED" | "DENIED";

export interface AccessLogEntry {
  id: string;
  timestamp: string;
  credentialId: string;
  personName: string;
  role: string;
  department?: string;
  zone: string;
  cameraId: string;
  method: AccessMethod;
  outcome: AccessOutcome;
  reason: string;
  aiVerified?: boolean;
  aiConfidence?: number | null;
  photoUrl?: string;
}

export interface IDVerificationResult {
  verified: boolean;
  outcome: AccessOutcome;
  person?: AuthorizedPerson;
  reason: string;
  log: AccessLogEntry;
  alertTriggered?: boolean;
}


