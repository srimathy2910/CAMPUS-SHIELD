import {
  CCTVCamera,
  SecurityStaff,
  IntrusionIncident,
  AuthorizedPerson,
  CampusIncident,
  SOSEmergency,
  SafetyAlert,
  SafetyMapFeature,
  UserProfile,
  UserRole,
  CampusNotification,
  AccessLogEntry,
} from "../types";

// Helper to generate authorized personnel biometric photo cards
export function generateAuthorizedAvatar(name: string, role: string, department: string, color: string): string {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

  return `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
      <defs>
        <linearGradient id="grad-${name.replace(/\s+/g, "")}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="${color}"/>
        </linearGradient>
        <pattern id="dotpattern" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#334155" opacity="0.3"/>
        </pattern>
      </defs>
      <rect width="300" height="300" fill="url(#grad-${name.replace(/\s+/g, "")})"/>
      <rect width="300" height="300" fill="url(#dotpattern)"/>
      
      <!-- Biometric Mesh Grid Lines -->
      <circle cx="150" cy="120" r="65" fill="#1e293b" stroke="${color}" stroke-width="2.5" stroke-dasharray="6,3"/>
      
      <!-- Facial Landmark dots -->
      <circle cx="132" cy="110" r="3.5" fill="#38bdf8"/>
      <circle cx="168" cy="110" r="3.5" fill="#38bdf8"/>
      <circle cx="150" cy="126" r="2.5" fill="#38bdf8"/>
      <path d="M 136 142 Q 150 152 164 142" fill="none" stroke="#38bdf8" stroke-width="2"/>
      
      <!-- Initials Overlay -->
      <text x="150" y="132" fill="#ffffff" font-size="34" font-family="system-ui, sans-serif" font-weight="bold" text-anchor="middle" opacity="0.85">${initials}</text>
      
      <!-- ID Badge Overlay Bar -->
      <rect x="0" y="220" width="300" height="80" fill="#020617" opacity="0.95"/>
      <line x1="0" y1="220" x2="300" y2="220" stroke="${color}" stroke-width="2"/>
      <text x="150" y="246" fill="#ffffff" font-size="14" font-family="system-ui, sans-serif" font-weight="bold" text-anchor="middle">${name}</text>
      <text x="150" y="266" fill="#94a3b8" font-size="11" font-family="monospace" text-anchor="middle">${role} • ${department}</text>
      <text x="150" y="284" fill="#10b981" font-size="9" font-family="monospace" text-anchor="middle">BIOMETRIC REGISTERED ✓</text>
    </svg>
  `)}`;
}

// Initial Database of Authorized College Individuals
export const initialAuthorizedPersonnel: AuthorizedPerson[] = [
  {
    id: "AUTH-001",
    name: "Dr. Rajeshwari Sundaram",
    rollOrEmployeeId: "FAC-ENG-108",
    role: "FACULTY",
    department: "School of Engineering & Robotics",
    photoUrl: generateAuthorizedAvatar("Dr. Rajeshwari Sundaram", "Dean & Professor", "Engineering", "#0284c7"),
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
    photoUrl: generateAuthorizedAvatar("Rohan Mehta", "Final Year Student", "CS & AI", "#4f46e5"),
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
    photoUrl: generateAuthorizedAvatar("Ananya Sharma", "Research Scholar", "Mechatronics", "#7c3aed"),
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
    photoUrl: generateAuthorizedAvatar("Vikramaditya Sen", "Chief Registrar", "Administration", "#059669"),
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
    photoUrl: generateAuthorizedAvatar("Maya Patel", "Associate Professor", "Biotechnology", "#0d9488"),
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
    photoUrl: generateAuthorizedAvatar("David Chen", "Lead Systems Architect", "IT Infra", "#d97706"),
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
    photoUrl: generateAuthorizedAvatar("Officer Vikram Singh", "Sector 1 Lead", "Campus Security", "#e11d48"),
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
    photoUrl: generateAuthorizedAvatar("Dr. Marcus Vance", "Guest Lecturer", "Visiting Scholar", "#2563eb"),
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
    photoUrl: generateAuthorizedAvatar("Karan Malhotra", "Vendor Visitor", "External Pass", "#64748b"),
    accessClearance: "Tier 3: Expired Day Pass",
    biometricHash: "BIO-HASH-71204-KM-VIS",
    registeredDate: "2026-08-01",
    status: "EXPIRED",
    allowedZones: ["Zone A: Perimeter Entry"],
  },
];

// High-fidelity CCTV synthetic snapshots generator for realistic surveillance rendering
export function generateCCTVFrame(cameraCode: string, zoneName: string, intruderActive: boolean, intruderVariant: number = 1): string {
  const time = new Date().toLocaleTimeString();
  const alertColor = intruderActive ? "#ef4444" : "#10b981";
  const intruderBox = intruderActive
    ? `<rect x="180" y="90" width="120" height="210" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="4,2"/>
       <rect x="180" y="70" width="130" height="20" fill="#ef4444"/>
       <text x="184" y="84" fill="#ffffff" font-size="10" font-family="monospace" font-weight="bold">TARGET: UNAUTHORIZED</text>
       <circle cx="240" cy="130" r="28" fill="#334155" stroke="#ef4444" stroke-width="2"/>
       <!-- Hooded intruder silhouette -->
       <path d="M 215 135 C 215 105, 265 105, 265 135 C 265 160, 215 160, 215 135 Z" fill="#1e293b"/>
       <!-- Torso & dark jacket -->
       <path d="M 205 165 L 275 165 L 290 280 L 190 280 Z" fill="#0f172a"/>
       <!-- Backpack strap -->
       <line x1="220" y1="165" x2="235" y2="240" stroke="#f59e0b" stroke-width="3"/>
       <!-- Motion tracking crosshairs -->
       <line x1="240" y1="60" x2="240" y2="310" stroke="#ef4444" stroke-width="0.8" stroke-opacity="0.6"/>
       <line x1="160" y1="190" x2="320" y2="190" stroke="#ef4444" stroke-width="0.8" stroke-opacity="0.6"/>`
    : `<text x="240" y="160" fill="#64748b" font-size="14" font-family="monospace" text-anchor="middle">NO ANOMALIES DETECTED</text>
       <circle cx="240" cy="180" r="4" fill="#10b981"/>`;

  const bgTone = intruderVariant % 2 === 0 ? "#090d16" : "#0c1322";

  return `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
      <defs>
        <linearGradient id="scanline" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.2"/>
          <stop offset="50%" stop-color="#ffffff" stop-opacity="0.05"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.2"/>
        </linearGradient>
      </defs>
      <!-- Background / Campus architecture shadow -->
      <rect width="480" height="320" fill="${bgTone}"/>
      <!-- Architectural silhouettes (corridor, gates, pillars) -->
      <path d="M 0 320 L 120 180 L 360 180 L 480 320 Z" fill="#141e33" opacity="0.7"/>
      <line x1="120" y1="180" x2="0" y2="80" stroke="#1e293b" stroke-width="2"/>
      <line x1="360" y1="180" x2="480" y2="80" stroke="#1e293b" stroke-width="2"/>
      <rect x="140" y="120" width="40" height="60" fill="#1e293b" opacity="0.6"/>
      <rect x="300" y="120" width="40" height="60" fill="#1e293b" opacity="0.6"/>

      <!-- Perspective grid lines -->
      <line x1="240" y1="180" x2="240" y2="320" stroke="#1e293b" stroke-width="1" stroke-dasharray="8,8"/>
      <line x1="240" y1="180" x2="80" y2="320" stroke="#1e293b" stroke-width="1" stroke-dasharray="8,8"/>
      <line x1="240" y1="180" x2="400" y2="320" stroke="#1e293b" stroke-width="1" stroke-dasharray="8,8"/>

      <!-- Intruder element or empty zone -->
      ${intruderBox}

      <!-- Scanlines overlay -->
      <rect width="480" height="320" fill="url(#scanline)"/>

      <!-- CCTV HUD Overlay -->
      <rect x="0" y="0" width="480" height="32" fill="#020617" opacity="0.85"/>
      <circle cx="20" cy="16" r="5" fill="${alertColor}"/>
      <text x="32" y="20" fill="#ffffff" font-size="12" font-family="monospace" font-weight="bold">${cameraCode} - ${zoneName.toUpperCase()}</text>
      <text x="360" y="20" fill="${alertColor}" font-size="11" font-family="monospace" font-weight="bold">${intruderActive ? "AI LOCK: INTRUSION" : "REC ● LIVE"}</text>

      <!-- Bottom HUD -->
      <rect x="0" y="292" width="480" height="28" fill="#020617" opacity="0.85"/>
      <text x="12" y="310" fill="#94a3b8" font-size="11" font-family="monospace">FPS: 30.0 | RES: 4K (3840x2160) | LATENCY: 12ms</text>
      <text x="350" y="310" fill="#94a3b8" font-size="11" font-family="monospace">${time} UTC</text>
    </svg>
  `)}`;
}

// College CCTV Camera Mesh
export const initialCameras: CCTVCamera[] = [
  {
    id: "CAM-01",
    name: "Main Gate Alpha Checkpoint",
    zone: "Zone A: Perimeter Entry",
    locationDescription: "Primary campus vehicle & pedestrian barrier (East Ave)",
    status: "ALERT_LOCK",
    ipAddress: "10.20.1.101",
    fps: 30,
    resolution: "4K UHD 60fps",
    connectedCameraIds: ["CAM-02", "CAM-03"],
    mapCoordinates: { x: 18, y: 76 },
    feedType: "simulated",
    sampleImage: generateCCTVFrame("CAM-01", "Main Gate Alpha", true, 1),
  },
  {
    id: "CAM-02",
    name: "North Perimeter Fence & Boundary Wall",
    zone: "Zone A: Outer Boundary",
    locationDescription: "North sports field tree line boundary fence",
    status: "ONLINE",
    ipAddress: "10.20.1.102",
    fps: 30,
    resolution: "4K UHD NightVision",
    connectedCameraIds: ["CAM-01", "CAM-06", "CAM-07"],
    mapCoordinates: { x: 14, y: 28 },
    feedType: "simulated",
    sampleImage: generateCCTVFrame("CAM-02", "North Perimeter Fence", false, 2),
  },
  {
    id: "CAM-03",
    name: "Science & Engineering Quadrangle",
    zone: "Zone B: Academic Hub",
    locationDescription: "Central lawn corridor connecting Hall 1 & Lab Complex",
    status: "ONLINE",
    ipAddress: "10.20.2.103",
    fps: 30,
    resolution: "4K UHD Pan-Tilt",
    connectedCameraIds: ["CAM-01", "CAM-04", "CAM-05"],
    mapCoordinates: { x: 42, y: 55 },
    feedType: "simulated",
    sampleImage: generateCCTVFrame("CAM-03", "Science Quadrangle", false, 3),
  },
  {
    id: "CAM-04",
    name: "Central Library East Arcade",
    zone: "Zone B: Study & Archives",
    locationDescription: "Ground floor atrium and digital repository entrance",
    status: "ONLINE",
    ipAddress: "10.20.2.104",
    fps: 30,
    resolution: "4K UHD AI-Optic",
    connectedCameraIds: ["CAM-03", "CAM-05"],
    mapCoordinates: { x: 62, y: 40 },
    feedType: "simulated",
    sampleImage: generateCCTVFrame("CAM-04", "Central Library East", false, 4),
  },
  {
    id: "CAM-05",
    name: "Administrative Building & Dean's Foyer",
    zone: "Zone C: Executive Core",
    locationDescription: "Main vestibule leading to records vault and council chamber",
    status: "ONLINE",
    ipAddress: "10.20.3.105",
    fps: 30,
    resolution: "4K Biometric Scanner",
    connectedCameraIds: ["CAM-03", "CAM-04", "CAM-06"],
    mapCoordinates: { x: 78, y: 65 },
    feedType: "simulated",
    sampleImage: generateCCTVFrame("CAM-05", "Administrative Complex", false, 5),
  },
  {
    id: "CAM-06",
    name: "Student Hostels South Avenue",
    zone: "Zone D: Residential Wing",
    locationDescription: "Pedestrian walkway between Blocks A, B, and C dining hall",
    status: "ONLINE",
    ipAddress: "10.20.4.106",
    fps: 30,
    resolution: "4K Infrared NightVision",
    connectedCameraIds: ["CAM-02", "CAM-05", "CAM-07"],
    mapCoordinates: { x: 50, y: 88 },
    feedType: "simulated",
    sampleImage: generateCCTVFrame("CAM-06", "Hostels South Avenue", false, 6),
  },
  {
    id: "CAM-07",
    name: "Sports Complex & Indoor Stadium",
    zone: "Zone E: Recreation Grounds",
    locationDescription: "Gymnasium pavilion & rear access emergency road",
    status: "ONLINE",
    ipAddress: "10.20.5.107",
    fps: 30,
    resolution: "4K PTZ Long-Range",
    connectedCameraIds: ["CAM-02", "CAM-06"],
    mapCoordinates: { x: 82, y: 22 },
    feedType: "simulated",
    sampleImage: generateCCTVFrame("CAM-07", "Sports Complex", false, 7),
  },
];

// Active Security Staff on duty
export const initialSecurityStaff: SecurityStaff[] = [
  {
    id: "SEC-01",
    name: "Officer Vikram Singh",
    badgeNumber: "BADGE-4402",
    role: "Sector 1 Lead (Main Gate & Quad)",
    sector: "Sector 1 (Alpha)",
    assignedCameraZone: "CAM-01 / CAM-03",
    status: "DISPATCHED",
    batteryPercent: 92,
    radioFrequency: "CH-1 (142.85 MHz)",
  },
  {
    id: "SEC-02",
    name: "Officer Sarah Jenkins",
    badgeNumber: "BADGE-3819",
    role: "Central Library & Admin Patrol",
    sector: "Sector 2 (Bravo)",
    assignedCameraZone: "CAM-04 / CAM-05",
    status: "ON_PATROL",
    batteryPercent: 88,
    radioFrequency: "CH-1 (142.85 MHz)",
  },
  {
    id: "SEC-03",
    name: "Captain Arjun Verma",
    badgeNumber: "BADGE-1004",
    role: "Quick Reaction Team (QRT Mobile 1)",
    sector: "All Sectors (Emergency Response)",
    assignedCameraZone: "CAMPUS ROVER",
    status: "INTERCEPTING",
    batteryPercent: 96,
    radioFrequency: "CH-2 Tactical (144.10 MHz)",
  },
  {
    id: "SEC-04",
    name: "Officer Priya Nair",
    badgeNumber: "BADGE-5221",
    role: "Control Room Chief Operator",
    sector: "Central Security Command Hub",
    assignedCameraZone: "ALL CAMERAS",
    status: "AT_CONTROL_ROOM",
    batteryPercent: 100,
    radioFrequency: "BASE STATION",
  },
];

// Default Initial Intrusion Incident
export const initialIncident: IntrusionIncident = {
  id: "INC-2026-0918-01",
  timestamp: "10:14:02 AM",
  target: {
    id: "UNK-TARGET-0918",
    codeName: "UNIDENTIFIED TRESPASSER #01",
    apparel: "Black hooded windbreaker, dark tactical trousers, grey high-top footwear",
    physicalFeatures: "Approx 5'10\", athletic build, face partially covered by baseball cap",
    accessories: "Carrying a black compact shoulder pack; holding mobile device",
    posture: "Brisk pace, actively scanning away from security post",
    threatLevel: "HIGH",
    unauthorizedReason: "Perimeter breach at Main Gate Alpha: Facial recognition search failed against authorized student/faculty database (12.4% match confidence). No college accreditation badge.",
    photoUrl: generateCCTVFrame("CAM-01", "Main Gate Alpha", true, 1),
    firstDetectedTime: "10:14:02 AM",
    firstCameraId: "CAM-01",
    currentCameraId: "CAM-01",
    status: "TRACKING_ACTIVE",
    faceRecognitionStatus: "UNRECOGNIZED",
    facialMatchConfidence: 12.4,
  },
  originCamera: initialCameras[0],
  currentCamera: initialCameras[0],
  trajectory: [
    {
      stepNumber: 1,
      cameraId: "CAM-01",
      cameraName: "Main Gate Alpha Checkpoint",
      location: "Primary campus vehicle & pedestrian barrier (East Ave)",
      timestamp: "10:14:02 AM",
      snapshotUrl: generateCCTVFrame("CAM-01", "Main Gate Alpha", true, 1),
      status: "CURRENT_LOCK",
      dwellTimeSeconds: 45,
      direction: "Heading North-East towards Science Quadrangle",
      headingDegrees: 48,
      campusCoordinates: { x: 18, y: 76 },
    },
  ],
  dispatches: [
    {
      id: "DSP-101",
      timestamp: "10:14:05 AM",
      targetId: "UNK-TARGET-0918",
      sender: "AI-CCTV AUTOPILOT ENGINE",
      recipientGroup: "Personal VIP Dashboard & Central Control Room",
      channel: "PERSONAL_DASHBOARD",
      location: "Main Gate Alpha Checkpoint (Zone A)",
      cameraId: "CAM-01",
      cameraName: "Main Gate Alpha Checkpoint",
      content: "HIGH ALERT: Unrecognized face detected at Main Gate barrier! Biometric check yielded NO match in authorized college database. Automated camera tracking initiated to follow suspect across campus.",
      photoUrl: generateCCTVFrame("CAM-01", "Main Gate Alpha", true, 1),
      deliveredToCount: 5,
      status: "TRANSMITTED",
      replies: [
        {
          author: "Officer Priya (Control Room)",
          role: "Operator",
          text: "Acknowledged. Facial recognition confirmed zero roster match. Automated tracking armed for upcoming Cam 03 Science Quad.",
          time: "10:14:15 AM",
        },
        {
          author: "Officer Vikram (Sector 1)",
          role: "Guard",
          text: "En route to Main Gate East walkway with suspect photo on mobile console.",
          time: "10:14:28 AM",
        },
      ],
    },
  ],
  isAcknowledgedByPersonalDashboard: false,
  isLockdownActive: false,
  telemetry: {
    isAutoTrackingActive: true,
    autoSwitchCountdownSec: 8,
    currentCoordinates: { x: 18, y: 76 },
    headingDegrees: 48,
    velocityMps: 1.4,
    distanceTraversedMeters: 38,
    proximityToCriticalPoints: [
      { name: "Science Lab Robotics Hall", distanceMeters: 65, risk: "ELEVATED" },
      { name: "Central Server Room & Records", distanceMeters: 140, risk: "CRITICAL" },
      { name: "Student Dining Complex", distanceMeters: 210, risk: "LOW" },
    ],
    isTransitioningCamera: false,
  },
};

// ==========================================
// CAMPUS SHIELD V2 SEEDED DATASETS
// ==========================================

export const initialUserProfiles: Record<UserRole, UserProfile> = {
  STUDENT: {
    id: "STU-CS-2024-041",
    name: "Rohan Mehta",
    rollOrEmployeeId: "24B-CS-041",
    role: "STUDENT",
    department: "Computer Science & AI Engineering",
    email: "rohan.mehta@campus.edu",
    phone: "+91 98450 12041",
    emergencyContact: {
      name: "Suresh Mehta (Father)",
      relation: "Parent",
      phone: "+91 98450 99881",
    },
    avatarUrl: generateAuthorizedAvatar("Rohan Mehta", "Student", "CS", "#4f46e5"),
    notificationPreferences: {
      email: true,
      sms: true,
      push: true,
      urgentOnly: false,
    },
  },
  STAFF: {
    id: "FAC-ENG-108",
    name: "Dr. Rajeshwari Sundaram",
    rollOrEmployeeId: "FAC-ENG-108",
    role: "STAFF",
    department: "School of Engineering & Robotics",
    email: "rajeshwari.s@campus.edu",
    phone: "+91 94441 55108",
    emergencyContact: {
      name: "Dr. K. Sundaram",
      relation: "Spouse",
      phone: "+91 94441 99000",
    },
    avatarUrl: generateAuthorizedAvatar("Dr. Rajeshwari", "Faculty", "Eng", "#0284c7"),
    notificationPreferences: {
      email: true,
      sms: true,
      push: true,
      urgentOnly: false,
    },
  },
  SECURITY: {
    id: "SEC-LEAD-4402",
    name: "Officer Vikram Singh",
    rollOrEmployeeId: "SEC-4402",
    role: "SECURITY",
    department: "Campus Protection & Emergency Response",
    email: "vikram.singh@security.campus.edu",
    phone: "+91 98880 44402",
    emergencyContact: {
      name: "Security Base Control HQ",
      relation: "HQ",
      phone: "Ext 4400",
    },
    avatarUrl: generateAuthorizedAvatar("Officer Vikram", "Security", "Patrol", "#e11d48"),
    notificationPreferences: {
      email: true,
      sms: true,
      push: true,
      urgentOnly: false,
    },
  },
  ADMIN: {
    id: "ADM-REG-012",
    name: "Dean Vikramaditya Sen",
    rollOrEmployeeId: "ADM-012",
    role: "ADMIN",
    department: "Campus Safety & Executive Administration",
    email: "dean.safety@campus.edu",
    phone: "+91 99000 12012",
    emergencyContact: {
      name: "City Police Liaison Office",
      relation: "Gov Liaison",
      phone: "112 / 100",
    },
    avatarUrl: generateAuthorizedAvatar("Dean Vikramaditya", "Admin", "Executive", "#059669"),
    notificationPreferences: {
      email: true,
      sms: true,
      push: true,
      urgentOnly: false,
    },
  },
};

export const initialCampusIncidents: CampusIncident[] = [
  {
    id: "INC-2026-8812",
    title: "Suspicious Loitering Near East Boundary Gate",
    category: "Suspicious Activity",
    description: "Unidentified individual in dark hooded pullover observed loitering near the perimeter wall observing student departures for over 25 minutes.",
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
    assignedOfficer: "Officer Vikram Singh",
    timeline: [
      {
        status: "REPORTED",
        timestamp: "09:15 AM",
        title: "Report Submitted",
        description: "Student report submitted with East Gate coordinates.",
        updatedBy: "Rohan Mehta",
      },
      {
        status: "ACKNOWLEDGED",
        timestamp: "09:18 AM",
        title: "Control Desk Acknowledged",
        description: "Operator verified report against CAM-02 perimeter sensor feed.",
        updatedBy: "Desk Sergeant Priya",
      },
      {
        status: "INVESTIGATING",
        timestamp: "09:22 AM",
        title: "Patrol Dispatched On-Scene",
        description: "Officer Vikram deployed with portable biometric scanner.",
        updatedBy: "Officer Vikram Singh",
      },
    ],
    investigationNotes: [
      {
        id: "NOTE-1",
        author: "Officer Vikram Singh",
        role: "Patrol Officer",
        text: "Checking perimeter tree line. Camera CAM-02 flagged visual anomaly. Area under sweep.",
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
        title: "Report Logged",
        description: "Department head reported missing laboratory items.",
        updatedBy: "Dr. Rajeshwari",
      },
      {
        status: "ACKNOWLEDGED",
        timestamp: "08:35 AM",
        title: "Assigned to Sector Patrol",
        description: "Officer Sarah allocated to audit room 304 RFID card access.",
        updatedBy: "Control Desk",
      },
      {
        status: "INVESTIGATING",
        timestamp: "08:50 AM",
        title: "Access Log Extracted",
        description: "7 keycard swipes logged during the morning window.",
        updatedBy: "Officer Sarah",
      },
      {
        status: "ACTION_TAKEN",
        timestamp: "09:10 AM",
        title: "Equipment Traced & Recovered",
        description: "Hardware was checked out by research assistant for calibration; returned to designated locker.",
        updatedBy: "Officer Sarah",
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
    assignedOfficer: "David Chen (IT & Facilities)",
    resolutionSummary: "Plumbing pipe valve tightened, warning cones deployed, and industrial dry-vacuum completed. Stairwell reopened safely.",
    resolvedAt: "2026-10-04 08:30 AM",
    timeline: [
      {
        status: "REPORTED",
        timestamp: "07:45 AM",
        title: "Hazard Reported",
        description: "Anonymous safety report logged.",
        updatedBy: "Anonymous Student",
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

export const initialSOSEmergencies: SOSEmergency[] = [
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
        author: "CAMPUS SHIELD CORE",
        role: "Auto Sentry",
        text: "SOS Activated with GPS pinpoint (42%, 55%). Security dispatch sirens triggered.",
        time: "10:28 AM",
      },
      {
        author: "Officer Vikram Singh",
        role: "Field Responder",
        text: "Arrived at Science Quad walkway. In visual contact with student. Escorting to safety zone.",
        time: "10:31 AM",
      },
    ],
  },
];

export const initialSafetyAlerts: SafetyAlert[] = [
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
  {
    id: "ALT-04",
    title: "BIOMETRIC TURNSTILE SENSOR MAINTENANCE - GATE 3",
    message: "Pedestrian Gate 3 turnstiles are undergoing routine optical sensor calibration. Use Gate 1 or Gate 2 RFID readers.",
    type: "MAINTENANCE",
    severity: "LOW",
    scope: "GATE_3",
    issuedBy: "IT Infrastructure Team",
    timestamp: "Today, 06:00 AM",
    isActive: true,
    actionRequired: "Carry physical student badge for manual checkpoint verification.",
  },
];

export const initialSafetyMapFeatures: SafetyMapFeature[] = [
  {
    id: "MAP-SEC-01",
    type: "SECURITY_OFFICE",
    name: "Central Security Command HQ",
    location: "Main Gate Alpha - Building A1",
    coordinates: { x: 20, y: 72 },
    details: "24/7 Dispatch Desk, CCTV Control Wall, Radio Base Station",
    contactNumber: "Ext. 4400 / +91 98880 44400",
  },
  {
    id: "MAP-MED-01",
    type: "MEDICAL_CENTER",
    name: "Campus Health & Urgent Care Center",
    location: "Student Services Wing, Ground Floor",
    coordinates: { x: 48, y: 40 },
    details: "Doctors on duty, First-Aid triage, 24/7 dedicated campus ambulance",
    contactNumber: "Ext. 1108 / +91 98880 44108",
  },
  {
    id: "MAP-SAFE-01",
    type: "SAFE_ZONE",
    name: "Designated Safe Assembly Zone Alpha",
    location: "Central Academic Lawn (Open Field)",
    coordinates: { x: 45, y: 65 },
    details: "Earthquake & Fire primary evacuation grounds; high-illumination floodlights",
  },
  {
    id: "MAP-SAFE-02",
    type: "SAFE_ZONE",
    name: "Designated Safe Assembly Zone Bravo",
    location: "Sports Arena Pavilion Field",
    coordinates: { x: 85, y: 82 },
    details: "Secondary evacuation assembly; emergency water distribution point",
  },
  {
    id: "MAP-FIRE-01",
    type: "FIRE_POINT",
    name: "Fire Response Station & Hydrant Hub",
    location: "Engineering Utility Yard B",
    coordinates: { x: 65, y: 22 },
    details: "Industrial chemical extinguishers, automated sprinkler master valves",
    contactNumber: "Emergency Fire Direct: 101",
  },
  {
    id: "MAP-PHONE-01",
    type: "EMERGENCY_PHONE",
    name: "Blue Light Emergency Pole #1",
    location: "North Perimeter Pathway (Near CAM-02)",
    coordinates: { x: 30, y: 35 },
    details: "One-touch direct speakerphone to Security Control Room with strobe beacon",
  },
  {
    id: "MAP-PHONE-02",
    type: "EMERGENCY_PHONE",
    name: "Blue Light Emergency Pole #2",
    location: "Hostel Quadrangle Walkway",
    coordinates: { x: 75, y: 60 },
    details: "Solar-powered emergency call box with high-gain microphone & CCTV lock",
  },
];

export const initialNotifications: CampusNotification[] = [
  {
    id: "NOTIF-1",
    category: "SOS",
    title: "Emergency Response Dispatched",
    message: "Officer Vikram Singh is en route to Science Quad walkway for SOS #SOS-2026-9041.",
    timestamp: "10:29 AM",
    read: false,
    linkTab: "sos",
    relatedId: "SOS-2026-9041",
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
    relatedId: "INC-2026-8812",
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
    relatedId: "ALT-01",
    severity: "urgent",
  },
];

export const initialAccessLogs: AccessLogEntry[] = [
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
