# CAMPUS SHIELD — Campus Safety & Emergency Management System

CAMPUS SHIELD is an integrated campus safety and incident response platform featuring real-time automated CCTV tracking, facial recognition access verification, an emergency SOS alert network, incident lifecycle tracking, interactive safety mapping, and role-based incident command.

---

## 1. Unit Testing

CAMPUS SHIELD utilizes **Vitest** as its core automated unit testing framework. Vitest provides high-speed, native TypeScript execution compatible with the project's Vite and Node.js runtime.

### Test Execution Commands

To execute all unit test suites:
```bash
npm test
```
Or run directly via the Vitest runner:
```bash
npx vitest run
```

To run tests with code coverage analysis:
```bash
npx vitest run --coverage
```

To run tests in interactive watch mode during development:
```bash
npx vitest
```

---

## 2. Test Cases & Coverage

The test suite consists of **23 automated tests across 2 test files**, covering security operations, state machines, algorithmic camera handoffs, biometric matching, and fault tolerance.

### Suite 1: Security Core & Incident Lifecycle (`tests/securityCore.test.ts`)

| Test Category | Test Case Description | Verified Behavior |
| :--- | :--- | :--- |
| **Status Progression** | `permits standard forward progression: REPORTED -> ACKNOWLEDGED` | Confirms valid procedural flow from intake to initial review. |
| **Status Progression** | `permits urgent escalation: REPORTED -> INVESTIGATING` | Allows high-priority alerts to jump straight to field patrol. |
| **Status Progression** | `permits investigation to resolution: INVESTIGATING -> RESOLVED` | Validates conclusion of investigated cases. |
| **Status Progression** | `blocks illicit direct jump: REPORTED -> RESOLVED without review` | Prevents unreviewed closure of distress reports. |
| **Status Progression** | `blocks illegal status regression: RESOLVED -> REPORTED` | Prohibits reopening resolved cases to unacknowledged states. |
| **Status Progression** | `permits reopening a resolved case into INVESTIGATING` | Allows cases to be reopened when new evidence surfaces. |
| **Status Progression** | `permits identical self-transitions (idempotence)` | Ensures repeated status updates do not corrupt state. |
| **Incident Filtering** | `returns all incidents when no filters or search queries are applied` | Validates base query behavior. |
| **Incident Filtering** | `filters accurately by case ID (case-insensitive)` | Matches cases regardless of casing (e.g. `inc-2026-101`). |
| **Incident Filtering** | `filters accurately by reporter name` | Tokenizes and searches across reporter user profiles. |
| **Incident Filtering** | `filters by category alone` | Isolates specific incident types (Theft, Safety Hazard, etc.). |
| **Incident Filtering** | `filters by severity and status simultaneously` | Verifies multi-condition boolean filtering. |
| **Incident Filtering** | `returns an empty list when no incidents match` | Confirms edge case handling for invalid queries. |
| **Camera Tracking Handoff** | `selects next connected camera along topological path` | Traverses adjacency list graph (`connectedCameraIds`). |
| **Camera Tracking Handoff** | `avoids backtracking to camera visited in previous step` | Ensures forward pursuit across connected campus nodes. |
| **Biometric Authentication** | `authenticates exact Student Roll Number with high confidence` | Returns authorized status with score $\ge 0.95$. |
| **Biometric Authentication** | `authenticates by person name query` | Performs normalized lookup against authorized database. |
| **Biometric Authentication** | `flags unregistered individuals as unauthorized` | Rejects unknown subjects with low confidence ($< 0.30$). |
| **Biometric Authentication** | `handles empty or whitespace inputs gracefully` | Edge case safety check returning zero confidence. |
| **Operational Metrics** | `calculates accurate operational totals and resolution rate` | Validates counting logic and resolution percentage formula. |
| **Operational Metrics** | `handles zero incidents without division by zero errors` | Edge case verification with empty arrays. |

### Suite 2: Error Boundary & Fault Isolation (`tests/errorBoundary.test.ts`)

| Test Category | Test Case Description | Verified Behavior |
| :--- | :--- | :--- |
| **Fault Isolation** | `generates a masked audit error ID on intercepted error` | Asserts `hasError: true` and verifies `ERR-SEC-...` code format. |
| **Fault Isolation** | `produces unique diagnostic error IDs across distinct failures` | Ensures each crash generates an isolated reference code for audit trails. |

---

## 3. Error Boundaries & Error Handling

### Purpose & Architecture
In campus safety operations, a rendering failure in an individual visualization (such as a WebGL map canvas or CCTV video decoder) must **never** crash the entire application or disable critical emergency response tools (e.g. the SOS dispatch console).

### Component Implementation (`src/components/ErrorBoundary.tsx`)
The `ErrorBoundary` component wraps child components in a React class boundary catching rendering errors in any lifecycle method or child component tree:
- **Diagnostic Reference Masking**: When an unhandled error occurs, `ErrorBoundary.getDerivedStateFromError()` dynamically generates an immutable audit reference ID (format: `ERR-SEC-[TIMESTAMP]-[RANDOM]`).
- **No Raw Stack Trace Leaks**: Raw JavaScript stack traces, memory addresses, or API keys are scrubbed and logged only to the administrative console, protecting against sensitive info leakage.
- **Graceful Fallback UI**: Displays a clean, styled alert card indicating the specific subsystem offline (e.g. *CAMPUS SAFETY MAP Subsystem Offline*).
- **Self-Healing Recovery Options**: Provides a **Retry Component** button (which resets internal component error state) and a **Reload Safe Console** button (which gracefully returns the user to the operational dashboard).

### Protected Sections
- **Main Viewport (`src/App.tsx`)**: Wraps all primary sub-views with section-specific fault isolation (`ErrorBoundary sectionName={activeTab}`).
- Subsystems protected include: Dashboard, Emergency SOS Hub, Incident Reporter, Incident Command, Safety Map, Safety Alerts, Analytics, and Facial Recognition Hub.

---

## 4. API Documentation

All server endpoints are implemented in `server.ts` running Express.js on port 3000.

### 1. System Health Check
- **HTTP Method**: `GET`
- **Route**: `/api/health`
- **Purpose**: Liveness/readiness probe for monitoring server status and AI integration health.
- **Authentication**: None (Public)
- **Success Response (200)**:
  ```json
  {
    "status": "ok",
    "appName": "CAMPUS SHIELD v2.0",
    "hasGeminiKey": true,
    "timestamp": "2026-10-04T17:30:00.000Z"
  }
  ```

---

### 2. Get All Incidents
- **HTTP Method**: `GET`
- **Route**: `/api/incidents`
- **Purpose**: Retrieves all campus incident records and their complete investigation timelines.
- **Authentication**: None (Internal application session)
- **Success Response (200)**:
  ```json
  {
    "incidents": [
      {
        "id": "INC-2026-8812",
        "title": "Suspicious Loitering Near East Boundary Gate",
        "category": "Suspicious Activity",
        "location": "East Boundary Gate / Robotics Workshop",
        "severity": "HIGH",
        "status": "INVESTIGATING",
        "timeline": [...]
      }
    ]
  }
  ```

---

### 3. File a New Incident Report
- **HTTP Method**: `POST`
- **Route**: `/api/incidents`
- **Purpose**: Creates a new incident report, generates a unique Incident ID, and logs the initial timeline step.
- **Authentication**: Role: `STUDENT`, `STAFF`, `SECURITY`, or `ADMIN` (Supports anonymous reporting)
- **Request Body**:
  ```json
  {
    "title": "Unattended Backpack in Library Foyer",
    "category": "Suspicious Activity",
    "description": "Black knapsack left unattended near study carrels for 40 minutes.",
    "location": "Central Library - 1st Floor",
    "severity": "MEDIUM",
    "isAnonymous": false,
    "reportedBy": {
      "id": "STU-CS-2024-041",
      "name": "Rohan Mehta",
      "isAnonymous": false,
      "role": "STUDENT"
    },
    "evidencePhotos": [],
    "campusCoordinates": { "x": 50, "y": 72 }
  }
  ```
- **Success Response (200)**:
  ```json
  {
    "success": true,
    "incident": {
      "id": "INC-2026-4921",
      "status": "REPORTED",
      "timestamp": "2026-10-04 10:45 AM",
      ...
    }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: `{ "error": "Title, category, description, and location are required." }`
  - `500 Internal Server Error`: `{ "error": "Failed to submit incident" }`

---

### 4. Update Incident Status & Allocation
- **HTTP Method**: `PATCH`
- **Route**: `/api/incidents/:id`
- **Purpose**: Advances incident status (Reported $\rightarrow$ Acknowledged $\rightarrow$ Investigating $\rightarrow$ Resolved), allocates security guards, and adds investigation notes.
- **Authentication**: Role: `SECURITY` or `ADMIN`
- **Request Parameters**: `id` (string, required) — e.g. `INC-2026-8812`
- **Request Body**:
  ```json
  {
    "status": "RESOLVED",
    "assignedOfficer": "Officer Vikram Singh",
    "assignedDepartment": "Sector Bravo Patrol Team",
    "severity": "LOW",
    "resolutionSummary": "Area swept, individual verified as student research assistant.",
    "newNote": {
      "author": "Officer Vikram Singh",
      "role": "Patrol Officer",
      "text": "ID verified against campus biometric database."
    }
  }
  ```
- **Success Response (200)**:
  ```json
  {
    "success": true,
    "incident": {
      "id": "INC-2026-8812",
      "status": "RESOLVED",
      "resolvedAt": "2026-10-04T17:35:00.000Z",
      ...
    }
  }
  ```
- **Error Responses**:
  - `404 Not Found`: `{ "error": "Incident not found" }`
  - `500 Internal Server Error`: `{ "error": "Failed to update incident" }`

---

### 5. Get Active SOS Emergencies
- **HTTP Method**: `GET`
- **Route**: `/api/emergencies`
- **Purpose**: Lists all active and historical SOS events across campus.
- **Success Response (200)**:
  ```json
  {
    "emergencies": [...]
  }
  ```

---

### 6. Trigger Instant Emergency SOS
- **HTTP Method**: `POST`
- **Route**: `/api/emergencies/sos`
- **Purpose**: Instantly creates a critical SOS event, captures geolocation coordinates, and broadcasts emergency alerts to the security control room.
- **Request Body**:
  ```json
  {
    "userId": "STU-CS-2024-041",
    "userName": "Rohan Mehta",
    "userRole": "STUDENT",
    "userPhone": "+91 98450 12041",
    "emergencyType": "DANGER / THREAT",
    "location": {
      "name": "Sports Arena Pavilion",
      "coordinates": { "x": 82, "y": 78 },
      "accuracyMeters": 3.5
    }
  }
  ```
- **Success Response (200)**:
  ```json
  {
    "success": true,
    "emergency": {
      "id": "SOS-2026-9041",
      "status": "SOS_ACTIVATED",
      "timestamp": "10:52:10 AM"
    }
  }
  ```

---

### 7. Update SOS Emergency Lifecycle Status
- **HTTP Method**: `PATCH`
- **Route**: `/api/emergencies/:id/status`
- **Purpose**: Updates SOS progression: `SOS_ACTIVATED` $\rightarrow$ `ALERT_SENT` $\rightarrow$ `SECURITY_NOTIFIED` $\rightarrow$ `RESPONSE_IN_PROGRESS` $\rightarrow$ `RESOLVED`.
- **Request Body**:
  ```json
  {
    "status": "RESPONSE_IN_PROGRESS",
    "assignedGuardName": "Officer Vikram Singh",
    "note": {
      "author": "Officer Vikram",
      "role": "Responder",
      "text": "Interception team on-scene at Pavilion."
    }
  }
  ```
- **Success Response (200)**: `{ "success": true, "emergency": { ... } }`
- **Error Response**: `404 Not Found` if SOS ID does not exist.

---

### 8. Campus Safety Alerts
- **GET `/api/safety-alerts`**: Lists all active campus safety announcements.
- **POST `/api/safety-alerts`**:
  - **Body**: `{ title, message, type, severity, scope, issuedBy, actionRequired }`
  - **Purpose**: Issues campus-wide advisory broadcasts (Emergency, Weather, Maintenance, Campus Closure).

---

### 9. Notification Center
- **GET `/api/notifications`**: Retrieves all notification records.
- **PATCH `/api/notifications/:id/read`**: Marks a single notification as read.
- **POST `/api/notifications/read-all`**: Marks all active notifications as read.

---

### 10. Biometric Identity Roster & Facial Recognition Comparison
- **GET `/api/authorized-personnel`**: Returns the list of registered campus individuals.
- **POST `/api/authorized-personnel`**: Enrolls a new authorized person with biometric hash and access tiers.
- **POST `/api/facial-recognition/compare`**:
  - **Body**:
    ```json
    {
      "imageBase64": "data:image/jpeg;base64,...",
      "cameraId": "CAM-01",
      "cameraName": "Main Gate CCTV",
      "location": "North Perimeter Entry"
    }
    ```
  - **Purpose**: Compares camera frame against the authorized roster using Gemini AI or heuristic matching. Returns `isAuthorized`, `personDetails`, `confidenceScore`, and flags unauthorized intrusions for security dispatch.

---

## 5. Database Schema

The database models are strongly typed in `src/types.ts` and mirrored in the backend storage in `server.ts`.

### 1. `CampusIncident`
Primary record for reported safety hazards, security breaches, and disciplinary cases.

| Field Name | Data Type | Requirement | Description / Constraints |
| :--- | :--- | :--- | :--- |
| `id` | `string` | **Primary Key** | Unique identifier (e.g. `INC-2026-8812`). |
| `title` | `string` | Required | Short summary of the incident. |
| `category` | `IncidentCategory` | Required | Enum: `Harassment`, `Theft`, `Medical Emergency`, `Fire`, `Accident`, `Suspicious Activity`, `Safety Hazard`, `Other`. |
| `description` | `string` | Required | Detailed explanation of the occurrence. |
| `location` | `string` | Required | Human-readable campus zone or room. |
| `campusCoordinates` | `{ x: number, y: number }` | Optional | Coordinate position on the 2D campus safety map grid ($0 \dots 100$). |
| `severity` | `IncidentSeverity` | Required | Enum: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`. |
| `reportedBy` | `object` | Required | Contains `id`, `name`, `isAnonymous` (boolean), `role`, and optional `contact`. |
| `timestamp` | `string` | Required | Date and time the report was logged. |
| `evidencePhotos` | `string[]` | Optional | Array of base64 image strings or URLs submitted as evidence. |
| `status` | `IncidentStatus` | Required | Lifecycle state: `REPORTED`, `ACKNOWLEDGED`, `INVESTIGATING`, `ACTION_TAKEN`, `RESOLVED`. |
| `assignedDepartment` | `string` | Required | Department handling the case (e.g. `Sector Bravo Patrol`). |
| `assignedOfficer` | `string` | Optional | Name of the responding security officer. |
| `timeline` | `IncidentTimelineStep[]` | Required | Chronological transition history (relationship to Timeline steps). |
| `investigationNotes` | `Array<{ id, author, role, text, timestamp }>` | Optional | Running log of officer field notes. |
| `resolvedAt` | `string` | Optional | Timestamp when case was closed. |
| `resolutionSummary` | `string` | Optional | Official concluding statement filed by the administrator. |

---

### 2. `IncidentTimelineStep`
Represents an immutable status transition record within an incident lifecycle.

| Field Name | Data Type | Requirement | Description |
| :--- | :--- | :--- | :--- |
| `status` | `IncidentStatus` | Required | The state transitioned to. |
| `timestamp` | `string` | Required | Exact recorded transition timestamp (e.g. `09:18 AM`). |
| `title` | `string` | Required | Short summary of transition action. |
| `description` | `string` | Required | Contextual details of what was verified or dispatched. |
| `updatedBy` | `string` | Required | Actor who authorized transition (Reporter, Officer, or Admin). |

---

### 3. `SOSEmergency`
Real-time distress event generated when a user triggers the emergency button.

| Field Name | Data Type | Requirement | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | **Primary Key** | Unique SOS identifier (e.g. `SOS-2026-9041`). |
| `userId` | `string` | Required | Reference to the user who activated SOS. |
| `userName` | `string` | Required | Display name of the user in distress. |
| `userRole` | `string` | Required | User role (`STUDENT`, `STAFF`, etc.). |
| `userPhone` | `string` | Required | Emergency callback phone number. |
| `emergencyType` | `string` | Required | Enum: `DANGER / THREAT`, `MEDICAL`, `ACCIDENT`, `HARASSMENT`, `GENERAL_EMERGENCY`. |
| `location` | `object` | Required | Contains `name`, `coordinates: { x, y }`, and `accuracyMeters`. |
| `timestamp` | `string` | Required | Activation timestamp. |
| `status` | `SOSStatus` | Required | Enum: `SOS_ACTIVATED`, `ALERT_SENT`, `SECURITY_NOTIFIED`, `RESPONSE_IN_PROGRESS`, `RESOLVED`. |
| `assignedGuardName` | `string` | Optional | Designated intercept officer name. |
| `notes` | `Array<{ author, role, text, time }>` | Required | Log of dispatcher and responder comments. |
| `resolvedAt` | `string` | Optional | Resolution timestamp. |
| `resolutionSummary` | `string` | Optional | Confirmation of safety verification. |

---

### 4. `AuthorizedPerson`
Roster of authorized campus students, faculty, and personnel for biometric matching.

| Field Name | Data Type | Requirement | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | **Primary Key** | Enrolled record ID (e.g. `AUTH-001`). |
| `name` | `string` | Required | Full legal name. |
| `rollOrEmployeeId` | `string` | Required | Student Roll Number or Staff Employee ID. |
| `role` | `string` | Required | `STUDENT`, `FACULTY`, `ADMIN_STAFF`, `SECURITY`, or `REGISTERED_VISITOR`. |
| `department` | `string` | Required | Academic or operational department. |
| `accessLevel` | `string` | Required | Clearance tier (`LEVEL_1` through `LEVEL_3`). |
| `photoUrl` | `string` | Required | Registered biometric facial template card. |
| `isAuthorized` | `boolean` | Required | Authorization flag (default: `true`). |
| `biometricHash` | `string` | Optional | Cryptographic reference hash of biometric landmarks. |
| `allowedZones` | `string[]` | Optional | Permitted campus security sectors. |

---

### 5. `SafetyAlert`
Campus-wide emergency alerts and broadcast advisories.

| Field Name | Data Type | Requirement | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | **Primary Key** | Broadcast ID (e.g. `ALT-9102`). |
| `title` | `string` | Required | Alert headline. |
| `message` | `string` | Required | Advisory message body. |
| `type` | `string` | Required | Enum: `EMERGENCY_LOCKDOWN`, `SAFETY_ANNOUNCEMENT`, `WEATHER_WARNING`, `MAINTENANCE`, `CAMPUS_CLOSURE`. |
| `severity` | `IncidentSeverity` | Required | Enum: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`. |
| `scope` | `string` | Required | Enum: `ALL_CAMPUS`, `HOSTELS`, `ACADEMIC_BLOCK`, `SPORTS_COMPLEX`. |
| `issuedBy` | `string` | Required | Office issuing the advisory. |
| `timestamp` | `string` | Required | Broadcast issue time. |
| `isActive` | `boolean` | Required | Flag indicating whether alert is actively displayed in banner. |
| `actionRequired` | `string` | Optional | Specific instructions for students/faculty. |

---

### 6. `CampusNotification`
In-app alert notification item for the notification center.

| Field Name | Data Type | Requirement | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | **Primary Key** | Notification ID (`NOTIF-4412`). |
| `category` | `string` | Required | `INCIDENT_UPDATE`, `SOS`, `SAFETY_ALERT`, or `SYSTEM`. |
| `title` | `string` | Required | Short title. |
| `message` | `string` | Required | Summary message. |
| `timestamp` | `string` | Required | Relative or formatted time. |
| `read` | `boolean` | Required | Read/unread state flag. |
| `linkTab` | `string` | Optional | Navigation target tab when clicked. |
| `relatedId` | `string` | Optional | Linked incident or SOS event ID. |
| `severity` | `string` | Optional | `urgent` (red badge) or `info` (blue badge). |

---

### 7. `UserProfile`
User session persona and settings.

| Field Name | Data Type | Requirement | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | **Primary Key** | User ID. |
| `name` | `string` | Required | Full name. |
| `rollOrEmployeeId` | `string` | Required | Roll number or badge number. |
| `role` | `UserRole` | Required | Role-Based Access Control: `STUDENT`, `STAFF`, `SECURITY`, `ADMIN`. |
| `department` | `string` | Required | Department or academic school. |
| `email` | `string` | Required | University email address. |
| `phone` | `string` | Required | Direct phone contact. |
| `emergencyContact` | `object` | Required | `{ name, relation, phone }`. |
| `notificationPreferences` | `object` | Required | Boolean flags: `{ email, sms, push, urgentOnly }`. |

---

## 6. Relevant Code Documentation

### Key Architectural Modules

1. **Automated Multi-Camera Tracking Handoff (`src/utils/securityCore.ts` & `src/components/CameraHandoffTracker.tsx`)**
   - The campus CCTV topology is structured as an undirected graph where each camera node maintains a `connectedCameraIds` adjacency list.
   - When an unauthorized individual is detected, the handoff engine calculates their movement direction and trajectory history, automatically transferring visual lock to the next connected node along their physical corridor without manual camera flipping.

2. **Vertical Incident Status Transition Timeline (`src/components/VerticalIncidentTimeline.tsx`)**
   - Implements strict procedural state transitions: $\text{Reported} \rightarrow \text{Acknowledged} \rightarrow \text{Investigating} \rightarrow \text{Resolved}$.
   - Every status modification captures the exact timestamp, logging officer/user, and contextual reason, producing an immutable vertical audit trail for legal compliance and transparent tracking.

3. **Audio Alarm Subsystem (`src/services/audioAlarm.ts`)**
   - Implements synthesized Web Audio API sound generation for campus alarms, field radio chirps, and intruder alert sirens without relying on external media assets.
   - Respects user mute controls and background tab constraints.

4. **Role-Based Access Control (RBAC)**
   - **Student / Staff**: Can trigger SOS, report incidents with optional anonymity, view active alerts, and track their personal filed cases.
   - **Security**: Accesses the Central Incident Command console, receives instant intrusion alerts with suspect photos, acknowledges SOS events, and deploys intercept units.
   - **Admin**: Configures campus-wide safety alerts, manages incident assignments, analyzes safety trends, and records formal case resolutions.
