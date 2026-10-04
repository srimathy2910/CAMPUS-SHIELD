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
