import { describe, it, expect } from "vitest";
import {
  isValidStatusTransition,
  filterIncidents,
  getNextHandoffCamera,
  matchAuthorizedPerson,
  calculateIncidentMetrics,
  verifyStudentIdAccess,
  computeVerifiedAnalytics,
} from "../src/utils/securityCore";
import { CampusIncident, CCTVCamera, AuthorizedPerson, SOSEmergency } from "../src/types";

describe("Campus Shield - Incident Status Progression & Security Core", () => {
  describe("isValidStatusTransition()", () => {
    it("permits standard forward progression: REPORTED -> ACKNOWLEDGED", () => {
      expect(isValidStatusTransition("REPORTED", "ACKNOWLEDGED")).toBe(true);
    });

    it("permits urgent escalation: REPORTED -> INVESTIGATING", () => {
      expect(isValidStatusTransition("REPORTED", "INVESTIGATING")).toBe(true);
    });

    it("permits investigation to resolution: INVESTIGATING -> RESOLVED", () => {
      expect(isValidStatusTransition("INVESTIGATING", "RESOLVED")).toBe(true);
    });

    it("blocks illicit direct jump: REPORTED -> RESOLVED without review", () => {
      expect(isValidStatusTransition("REPORTED", "RESOLVED")).toBe(false);
    });

    it("blocks illegal status regression: RESOLVED -> REPORTED", () => {
      expect(isValidStatusTransition("RESOLVED", "REPORTED")).toBe(false);
    });

    it("permits reopening a resolved case into INVESTIGATING for new evidence", () => {
      expect(isValidStatusTransition("RESOLVED", "INVESTIGATING")).toBe(true);
    });

    it("permits identical self-transitions (idempotence)", () => {
      expect(isValidStatusTransition("INVESTIGATING", "INVESTIGATING")).toBe(true);
    });
  });

  describe("filterIncidents()", () => {
    const mockIncidents: CampusIncident[] = [
      {
        id: "INC-2026-101",
        title: "Perimeter breach near East Gate",
        category: "Suspicious Activity",
        description: "Person climbing fence",
        location: "East Boundary Gate",
        severity: "HIGH",
        reportedBy: { id: "U1", name: "Rohan Mehta", isAnonymous: false, role: "STUDENT" },
        timestamp: "09:00 AM",
        status: "INVESTIGATING",
        assignedDepartment: "Sector Bravo",
        timeline: [],
      },
      {
        id: "INC-2026-102",
        title: "Lost Lab Oscilloscope",
        category: "Theft",
        description: "Equipment missing from shelf",
        location: "Science Quadrangle",
        severity: "MEDIUM",
        reportedBy: { id: "U2", name: "Dr. Rajeshwari", isAnonymous: false, role: "STAFF" },
        timestamp: "09:30 AM",
        status: "RESOLVED",
        assignedDepartment: "Electronics Dept",
        timeline: [],
      },
      {
        id: "INC-2026-103",
        title: "Slippery wet steps",
        category: "Safety Hazard",
        description: "Water leaking from cooling pipe",
        location: "Central Library",
        severity: "LOW",
        reportedBy: { id: "U3", name: "Anonymous", isAnonymous: true, role: "STUDENT" },
        timestamp: "10:00 AM",
        status: "REPORTED",
        assignedDepartment: "Facilities",
        timeline: [],
      },
    ];

    it("returns all incidents when no filters or search queries are applied", () => {
      const result = filterIncidents(mockIncidents, {});
      expect(result).toHaveLength(3);
    });

    it("filters accurately by case ID (case-insensitive)", () => {
      const result = filterIncidents(mockIncidents, { searchQuery: "inc-2026-101" });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("INC-2026-101");
    });

    it("filters accurately by reporter name", () => {
      const result = filterIncidents(mockIncidents, { searchQuery: "rajeshwari" });
      expect(result).toHaveLength(1);
      expect(result[0].category).toBe("Theft");
    });

    it("filters by category alone", () => {
      const result = filterIncidents(mockIncidents, { category: "Safety Hazard" });
      expect(result).toHaveLength(1);
      expect(result[0].location).toBe("Central Library");
    });

    it("filters by severity and status simultaneously", () => {
      const result = filterIncidents(mockIncidents, {
        severity: "HIGH",
        status: "INVESTIGATING",
      });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("INC-2026-101");
    });

    it("returns an empty list when no incidents match the search criteria", () => {
      const result = filterIncidents(mockIncidents, { searchQuery: "NonExistentKeywordXYZ" });
      expect(result).toHaveLength(0);
    });
  });

  describe("getNextHandoffCamera() - Automated Tracking Handoff", () => {
    const mockCameras: CCTVCamera[] = [
      {
        id: "CAM-01",
        name: "Main Entrance",
        zone: "Zone A: Perimeter",
        locationDescription: "Campus Main Gate",
        status: "ONLINE",
        resolution: "4K UHD",
        ipAddress: "192.168.1.101",
        fps: 30,
        feedType: "simulated",
        sampleImage: "",
        connectedCameraIds: ["CAM-02", "CAM-05"],
        mapCoordinates: { x: 18, y: 48 },
      },
      {
        id: "CAM-02",
        name: "East Perimeter Wall",
        zone: "Zone A: Perimeter",
        locationDescription: "East Boundary Gate",
        status: "ONLINE",
        resolution: "1080p",
        ipAddress: "192.168.1.102",
        fps: 30,
        feedType: "simulated",
        sampleImage: "",
        connectedCameraIds: ["CAM-03", "CAM-01"],
        mapCoordinates: { x: 78, y: 35 },
      },
      {
        id: "CAM-03",
        name: "Science Quadrangle",
        zone: "Zone B: Academic",
        locationDescription: "Science Block",
        status: "ONLINE",
        resolution: "1080p",
        ipAddress: "192.168.1.103",
        fps: 30,
        feedType: "simulated",
        sampleImage: "",
        connectedCameraIds: ["CAM-04", "CAM-02"],
        mapCoordinates: { x: 42, y: 55 },
      },
    ];

    it("selects next connected camera along topological path", () => {
      const nextCam = getNextHandoffCamera(mockCameras[0], mockCameras, []);
      expect(["CAM-02", "CAM-05"]).toContain(nextCam.id);
    });

    it("avoids backtracking to the camera visited in previous step", () => {
      // Suspect moved CAM-01 -> CAM-02. From CAM-02, connected are CAM-03 and CAM-01.
      // System should avoid CAM-01 and choose CAM-03.
      const nextCam = getNextHandoffCamera(mockCameras[1], mockCameras, ["CAM-01"]);
      expect(nextCam.id).toBe("CAM-03");
    });
  });

  describe("matchAuthorizedPerson() - Biometric Identification", () => {
    const mockRoster: AuthorizedPerson[] = [
      {
        id: "AUTH-001",
        name: "Aarav Sharma",
        rollOrEmployeeId: "STU-CS-2024-001",
        role: "STUDENT",
        department: "Computer Science",
        accessClearance: "Tier 1: Standard",
        biometricHash: "BIO-101",
        registeredDate: "2024-01-01",
        status: "ACTIVE",
        allowedZones: ["Zone A", "Zone B"],
        photoUrl: "",
      },
      {
        id: "AUTH-002",
        name: "Dr. Rajeshwari Sundaram",
        rollOrEmployeeId: "FAC-ENG-108",
        role: "FACULTY",
        department: "Engineering",
        accessClearance: "Tier 1: Full",
        biometricHash: "BIO-102",
        registeredDate: "2023-01-01",
        status: "ACTIVE",
        allowedZones: ["Zone A", "Zone B", "Zone C"],
        photoUrl: "",
      },
    ];

    it("authenticates exact Student Roll Number with high confidence", () => {
      const match = matchAuthorizedPerson(mockRoster, "STU-CS-2024-001");
      expect(match.isAuthorized).toBe(true);
      expect(match.person?.name).toBe("Aarav Sharma");
      expect(match.confidenceScore).toBeGreaterThanOrEqual(0.95);
    });

    it("authenticates by person name query", () => {
      const match = matchAuthorizedPerson(mockRoster, "Rajeshwari");
      expect(match.isAuthorized).toBe(true);
      expect(match.person?.role).toBe("FACULTY");
    });

    it("flags unregistered individuals as unauthorized", () => {
      const match = matchAuthorizedPerson(mockRoster, "Unknown Intruder 99");
      expect(match.isAuthorized).toBe(false);
      expect(match.person).toBeUndefined();
      expect(match.confidenceScore).toBeLessThan(0.3);
    });

    it("handles empty or whitespace inputs gracefully", () => {
      const match = matchAuthorizedPerson(mockRoster, "   ");
      expect(match.isAuthorized).toBe(false);
      expect(match.confidenceScore).toBe(0);
    });
  });

  describe("calculateIncidentMetrics()", () => {
    const sampleIncidents: CampusIncident[] = [
      {
        id: "INC-1",
        title: "Test 1",
        category: "Theft",
        description: "",
        location: "",
        severity: "CRITICAL",
        reportedBy: { id: "1", name: "User", isAnonymous: false, role: "STUDENT" },
        timestamp: "",
        status: "RESOLVED",
        assignedDepartment: "",
        timeline: [],
      },
      {
        id: "INC-2",
        title: "Test 2",
        category: "Fire",
        description: "",
        location: "",
        severity: "HIGH",
        reportedBy: { id: "2", name: "User", isAnonymous: false, role: "STAFF" },
        timestamp: "",
        status: "INVESTIGATING",
        assignedDepartment: "",
        timeline: [],
      },
    ];

    const sampleEmergencies: SOSEmergency[] = [
      {
        id: "SOS-1",
        userId: "U1",
        userName: "Student",
        userRole: "STUDENT",
        userPhone: "123",
        emergencyType: "DANGER / THREAT",
        location: { name: "Quad", coordinates: { x: 50, y: 50 } },
        timestamp: "10:00 AM",
        status: "RESPONSE_IN_PROGRESS",
        notes: [],
      },
    ];

    it("calculates accurate operational totals and resolution rate", () => {
      const metrics = calculateIncidentMetrics(sampleIncidents, sampleEmergencies);
      expect(metrics.totalIncidents).toBe(2);
      expect(metrics.resolvedIncidents).toBe(1);
      expect(metrics.activeEmergencies).toBe(1);
      expect(metrics.highOrCriticalCount).toBe(2);
      expect(metrics.resolutionRatePercent).toBe(50);
    });

    it("handles zero incidents without division by zero errors", () => {
      const metrics = calculateIncidentMetrics([], []);
      expect(metrics.totalIncidents).toBe(0);
      expect(metrics.resolutionRatePercent).toBe(0);
    });
  });

  describe("verifyStudentIdAccess() - Student ID & Zone Clearance Verification", () => {
    const testRoster: AuthorizedPerson[] = [
      {
        id: "AUTH-001",
        name: "Rohan Mehta",
        rollOrEmployeeId: "STU-CS-2024-041",
        role: "STUDENT",
        department: "Computer Science & AI",
        accessClearance: "Tier 3: Standard Academic Access",
        biometricHash: "BIO-44102",
        registeredDate: "2024-07-20",
        status: "ACTIVE",
        allowedZones: ["Zone A: Perimeter Entry", "Zone B: Academic Hub"],
        photoUrl: "",
      },
      {
        id: "AUTH-009",
        name: "Karan Malhotra",
        rollOrEmployeeId: "VIS-TMP-309",
        role: "REGISTERED_VISITOR",
        department: "External Vendor Audit",
        accessClearance: "Tier 4: Expired Temporary Badge",
        biometricHash: "BIO-88120",
        registeredDate: "2025-11-12",
        status: "EXPIRED",
        allowedZones: ["Zone A: Perimeter Entry"],
        photoUrl: "",
      },
    ];

    it("grants access when active credential matches and target zone is permitted", () => {
      const verdict = verifyStudentIdAccess(testRoster, {
        credentialId: "STU-CS-2024-041",
        zone: "Zone A: Perimeter Entry",
      });
      expect(verdict.outcome).toBe("GRANTED");
      expect(verdict.person?.name).toBe("Rohan Mehta");
    });

    it("denies access when credential ID is unregistered", () => {
      const verdict = verifyStudentIdAccess(testRoster, {
        credentialId: "UNK-999",
        zone: "Zone A: Perimeter Entry",
      });
      expect(verdict.outcome).toBe("DENIED");
      expect(verdict.person).toBeUndefined();
    });

    it("denies access when badge status is EXPIRED", () => {
      const verdict = verifyStudentIdAccess(testRoster, {
        credentialId: "VIS-TMP-309",
        zone: "Zone A: Perimeter Entry",
      });
      expect(verdict.outcome).toBe("DENIED");
      expect(verdict.reason).toContain("EXPIRED");
    });

    it("denies access when active student enters an unauthorized executive zone", () => {
      const verdict = verifyStudentIdAccess(testRoster, {
        credentialId: "STU-CS-2024-041",
        zone: "Zone C: Executive Core",
      });
      expect(verdict.outcome).toBe("DENIED");
      expect(verdict.reason).toContain("Zone clearance denied");
    });

    it("rejects blank credential ID input safely", () => {
      const verdict = verifyStudentIdAccess(testRoster, {
        credentialId: "   ",
        zone: "Zone A: Perimeter Entry",
      });
      expect(verdict.outcome).toBe("DENIED");
      expect(verdict.reason).toContain("required");
    });
  });

  describe("computeVerifiedAnalytics() - Verified Timestamp Metrics", () => {
    it("computes exact average resolution minutes from real REPORTED -> RESOLVED timestamps", () => {
      const resolvedIncident: CampusIncident = {
        id: "INC-10",
        title: "Door Alarm",
        category: "Safety Hazard",
        description: "Alarm triggered",
        location: "Main Gate",
        severity: "LOW",
        reportedBy: { id: "1", name: "Guard", isAnonymous: false, role: "SECURITY" },
        timestamp: "09:00 AM",
        status: "RESOLVED",
        assignedDepartment: "Security",
        timeline: [
          {
            status: "REPORTED",
            timestamp: "09:00 AM",
            title: "Reported",
            description: "Created",
            updatedBy: "Guard",
          },
          {
            status: "RESOLVED",
            timestamp: "09:15 AM",
            title: "Resolved",
            description: "Cleared",
            updatedBy: "Admin",
          },
        ],
      };

      const analytics = computeVerifiedAnalytics([resolvedIncident], []);
      expect(analytics.avgResolutionMinutes).toBe(15);
      expect(analytics.measuredResolutionSampleSize).toBe(1);
    });

    it("returns null avgResolutionMinutes instead of fabricated constants when no resolved timestamps exist", () => {
      const analytics = computeVerifiedAnalytics([], []);
      expect(analytics.avgResolutionMinutes).toBeNull();
      expect(analytics.measuredResolutionSampleSize).toBe(0);
    });
  });
});
