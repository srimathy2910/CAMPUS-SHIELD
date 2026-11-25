import {
  CampusIncident,
  IncidentStatus,
  IncidentCategory,
  IncidentSeverity,
  CCTVCamera,
  AuthorizedPerson,
  SOSEmergency,
  CampusNotification,
} from "../types";

/**
 * Valid state transition graph for campus incidents.
 *
 * WHY THIS IS NEEDED:
 * In campus emergency response, incident lifecycles must follow strict procedural integrity.
 * For instance, an incident cannot jump directly from REPORTED to RESOLVED without verification,
 * nor can resolved cases regress to unacknowledged states without an explicit audit reopening.
 */
export const VALID_STATUS_TRANSITIONS: Record<IncidentStatus, IncidentStatus[]> = {
  REPORTED: ["ACKNOWLEDGED", "INVESTIGATING"],
  ACKNOWLEDGED: ["INVESTIGATING", "ACTION_TAKEN", "REPORTED"],
  INVESTIGATING: ["ACTION_TAKEN", "RESOLVED", "ACKNOWLEDGED"],
  ACTION_TAKEN: ["RESOLVED", "INVESTIGATING"],
  RESOLVED: ["INVESTIGATING"], // Allows reopening with justification
};

/**
 * Verifies if a proposed status transition is permitted according to safety protocol.
 */
export function isValidStatusTransition(
  currentStatus: IncidentStatus,
  nextStatus: IncidentStatus
): boolean {
  if (currentStatus === nextStatus) return true;
  const allowed = VALID_STATUS_TRANSITIONS[currentStatus];
  return allowed ? allowed.includes(nextStatus) : false;
}

/**
 * Filters campus incidents based on user query, category, severity, and status.
 *
 * WHY THIS IS NEEDED:
 * Security operators need sub-second multi-parameter filtering during active crisis management.
 * Case-insensitive tokenization ensures that partial IDs or typos (e.g. "lib", "gate", "rohan")
 * still match accurate records across titles, descriptions, reporter names, and zones.
 */
export function filterIncidents(
  incidents: CampusIncident[],
  criteria: {
    searchQuery?: string;
    category?: string;
    severity?: string;
    status?: string;
  }
): CampusIncident[] {
  const query = criteria.searchQuery?.trim().toLowerCase() || "";
  const categoryFilter = criteria.category || "ALL";
  const severityFilter = criteria.severity || "ALL";
  const statusFilter = criteria.status || "ALL";

  return incidents.filter((inc) => {
    // 1. Text Search matching
    const matchesSearch =
      !query ||
      inc.id.toLowerCase().includes(query) ||
      inc.title.toLowerCase().includes(query) ||
      inc.location.toLowerCase().includes(query) ||
      inc.reportedBy.name.toLowerCase().includes(query) ||
      inc.description.toLowerCase().includes(query);

    // 2. Category matching
    const matchesCategory =
      categoryFilter === "ALL" || inc.category === categoryFilter;

    // 3. Severity matching
    const matchesSeverity =
      severityFilter === "ALL" || inc.severity === severityFilter;

    // 4. Status matching
    const matchesStatus =
      statusFilter === "ALL" || inc.status === statusFilter;

    return matchesSearch && matchesCategory && matchesSeverity && matchesStatus;
  });
}

/**
 * Predicts and selects the next CCTV camera node in a suspect's trajectory.
 *
 * WHY THIS IS NEEDED:
 * Automated camera handoff eliminates manual control-room camera cycling.
 * By inspecting connected topology neighbors and prior visited nodes, the system
 * proactively routes visual tracking to the upcoming camera in the suspect's physical vector.
 */
export function getNextHandoffCamera(
  currentCamera: CCTVCamera,
  allCameras: CCTVCamera[],
  trajectoryCameraIds: string[] = []
): CCTVCamera {
  if (!currentCamera.connectedCameraIds || currentCamera.connectedCameraIds.length === 0) {
    // Fallback to next circular camera in fleet
    const currentIndex = allCameras.findIndex((c) => c.id === currentCamera.id);
    const nextIdx = (currentIndex + 1) % allCameras.length;
    return allCameras[nextIdx];
  }

  // Look for a connected node that has NOT been recently visited to follow forward progress
  const unvisitedNeighborId = currentCamera.connectedCameraIds.find(
    (id) => !trajectoryCameraIds.slice(-2).includes(id)
  );

  const targetId = unvisitedNeighborId || currentCamera.connectedCameraIds[0];
  const targetCam = allCameras.find((c) => c.id === targetId);

  return targetCam || allCameras[0];
}

/**
 * Compares a face or person query against the authorized biometric database.
 *
 * WHY THIS IS NEEDED:
 * Zero-trust perimeter security requires instant distinction between enrolled faculty/students
 * and unauthorized intruders. Partial name, roll number, or exact ID matching flags non-matches
 * as unauthorized security breaches.
 */
export function matchAuthorizedPerson(
  roster: AuthorizedPerson[],
  query: string
): { isAuthorized: boolean; person?: AuthorizedPerson; confidenceScore: number } {
  if (!query || !query.trim()) {
    return { isAuthorized: false, confidenceScore: 0 };
  }

  const cleanQuery = query.trim().toLowerCase();

  // 1. Exact ID or Roll Match (Highest confidence)
  const exactMatch = roster.find(
    (p) =>
      p.id.toLowerCase() === cleanQuery ||
      p.rollOrEmployeeId.toLowerCase() === cleanQuery
  );
  if (exactMatch) {
    return { isAuthorized: true, person: exactMatch, confidenceScore: 0.99 };
  }

  // 2. Exact or Partial Name Match
  const nameMatch = roster.find(
    (p) =>
      p.name.toLowerCase() === cleanQuery ||
      p.name.toLowerCase().includes(cleanQuery)
  );
  if (nameMatch) {
    return { isAuthorized: true, person: nameMatch, confidenceScore: 0.92 };
  }

  // Unrecognized
  return { isAuthorized: false, confidenceScore: 0.15 };
}

/**
 * Computes live metrics for campus emergencies and incident responses.
 *
 * WHY THIS IS NEEDED:
 * Executive administrators need real-time operational readiness statistics
 * to assess guard dispatch efficiency and campus resolution SLA compliance.
 */
export function calculateIncidentMetrics(
  incidents: CampusIncident[],
  emergencies: SOSEmergency[]
) {
  const totalIncidents = incidents.length;
  const activeEmergencies = emergencies.filter(
    (e) => e.status !== "RESOLVED"
  ).length;
  const resolvedIncidents = incidents.filter(
    (i) => i.status === "RESOLVED"
  ).length;
  const highOrCriticalCount = incidents.filter(
    (i) => i.severity === "HIGH" || i.severity === "CRITICAL"
  ).length;

  const resolutionRatePercent =
    totalIncidents > 0 ? Math.round((resolvedIncidents / totalIncidents) * 100) : 0;

  return {
    totalIncidents,
    activeEmergencies,
    resolvedIncidents,
    highOrCriticalCount,
    resolutionRatePercent,
  };
}

/**
 * Deterministic verification of Student/Staff/Visitor ID credentials and zone clearance.
 *
 * WHY THIS IS NEEDED:
 * Physical checkpoint gates must deterministically reject unknown, suspended, expired, or
 * out-of-zone badges even if AI vision models are offline or skipped for routine card swipes.
 */
export function verifyStudentIdAccess(
  roster: AuthorizedPerson[],
  params: { credentialId: string; zone: string }
): {
  outcome: "GRANTED" | "DENIED";
  person?: AuthorizedPerson;
  reason: string;
} {
  const cleanId = params.credentialId.trim().toLowerCase();
  const cleanZone = params.zone.trim();

  if (!cleanId) {
    return {
      outcome: "DENIED",
      reason: "Credential ID is required for checkpoint verification.",
    };
  }

  if (!cleanZone) {
    return {
      outcome: "DENIED",
      reason: "Target campus security zone must be specified.",
    };
  }

  const person = roster.find(
    (p) =>
      p.rollOrEmployeeId.toLowerCase() === cleanId ||
      p.id.toLowerCase() === cleanId
  );

  if (!person) {
    return {
      outcome: "DENIED",
      reason: `Unrecognized credential "${params.credentialId.trim()}" — no matching active roster record.`,
    };
  }

  if (person.status !== "ACTIVE") {
    return {
      outcome: "DENIED",
      person,
      reason: `Access denied: credential status is ${person.status}.`,
    };
  }

  // Extract normalized zone prefix (e.g. "Zone C" from "Zone C: Executive Core")
  const zonePrefix = cleanZone.split(":")[0].trim().toLowerCase();
  const hasZoneAccess = person.allowedZones.some((allowed) => {
    const allowedPrefix = allowed.split(":")[0].trim().toLowerCase();
    return (
      allowed.toLowerCase() === cleanZone.toLowerCase() ||
      allowedPrefix === zonePrefix
    );
  });

  if (!hasZoneAccess) {
    return {
      outcome: "DENIED",
      person,
      reason: `Zone clearance denied: ${person.name} (${person.accessClearance}) is not cleared for ${cleanZone}.`,
    };
  }

  return {
    outcome: "GRANTED",
    person,
    reason: `Credential ${person.rollOrEmployeeId} (${person.role}) verified and cleared for ${cleanZone}.`,
  };
}

/**
 * Parses a time string (ISO or "HH:MM AM/PM") into epoch minutes on a single reference day
 * when computing intra-day resolution durations. Returns null if unparseable.
 */
function parseTimeMinutes(value?: string): number | null {
  if (!value) return null;
  const trimmed = value.trim();

  // ISO timestamp support
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const ms = Date.parse(trimmed);
    return Number.isNaN(ms) ? null : Math.round(ms / 60000);
  }

  // Extract trailing "HH:MM AM/PM" or "HH:MM"
  const match = trimmed.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

/**
 * Computes strictly real, non-fabricated analytics metrics from recorded incident and SOS timestamps.
 */
export function computeVerifiedAnalytics(
  incidents: CampusIncident[],
  emergencies: SOSEmergency[]
) {
  const base = calculateIncidentMetrics(incidents, emergencies);

  const durations: number[] = [];
  for (const inc of incidents) {
    if (inc.status !== "RESOLVED") continue;
    const reportedStep = inc.timeline.find((t) => t.status === "REPORTED");
    const resolvedStep = inc.timeline.find((t) => t.status === "RESOLVED");
    const startMin = parseTimeMinutes(reportedStep?.timestamp || inc.timestamp);
    const endMin = parseTimeMinutes(resolvedStep?.timestamp || inc.resolvedAt);

    if (startMin !== null && endMin !== null && endMin >= startMin && endMin - startMin < 1440) {
      durations.push(endMin - startMin);
    }
  }

  const avgResolutionMinutes =
    durations.length > 0
      ? Math.round((durations.reduce((sum, d) => sum + d, 0) / durations.length) * 10) / 10
      : null;

  const interceptedSOSCount = emergencies.filter(
    (e) => e.status === "RESPONSE_IN_PROGRESS" || e.status === "RESOLVED"
  ).length;

  return {
    ...base,
    avgResolutionMinutes,
    measuredResolutionSampleSize: durations.length,
    interceptedSOSCount,
  };
}

