import { CCTVCamera, SecurityStaff, IntrusionIncident, AuthorizedPerson } from "../types";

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
    photoUrl: generateAuthorizedAvatar("Dr. Marcus Vance", "Guest Lecturer", "Visiting Scholar", "#64748b"),
    accessClearance: "Tier 3: Temporary Pass (Library & Quad)",
    biometricHash: "BIO-HASH-99218-MV-VIS",
    registeredDate: "2026-09-15",
    status: "ACTIVE",
    allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub"],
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
