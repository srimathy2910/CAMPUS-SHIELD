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

