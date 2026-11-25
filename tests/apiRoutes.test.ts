import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { app } from "../server";

let server: http.Server;
let baseUrl: string;
const originalGeminiKey = process.env.GEMINI_API_KEY;

beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

afterEach(() => {
  if (originalGeminiKey !== undefined) {
    process.env.GEMINI_API_KEY = originalGeminiKey;
  } else {
    delete process.env.GEMINI_API_KEY;
  }
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

describe("Campus Shield - Express REST API Validation & Persistence", () => {
  it("GET /api/health returns service status and timestamp", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.timestamp).toBeTruthy();
  });

  describe("Incidents API (/api/incidents)", () => {
    it("rejects incomplete incident submission with HTTP 400", async () => {
      const res = await fetch(`${baseUrl}/api/incidents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Incomplete Incident" }),
      });
      expect(res.status).toBe(400);
    });

    it("creates and retrieves a valid campus incident, then blocks illegal status transition with 400", async () => {
      const createRes = await fetch(`${baseUrl}/api/incidents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Damaged Stairwell Railing",
          category: "Safety Hazard",
          description: "Loose handrail observed on 2nd floor stairwell.",
          location: "Academic Block B",
          severity: "MEDIUM",
          reportedBy: {
            id: "STU-CS-2024-041",
            name: "Rohan Mehta",
            isAnonymous: false,
            role: "STUDENT",
          },
        }),
      });
      expect(createRes.status).toBe(200);
      const created = await createRes.json();
      expect(created.incident.id).toMatch(/^INC-/);
      expect(created.incident.status).toBe("REPORTED");

      // Invalid status value must return 400
      const invalidPatch = await fetch(
        `${baseUrl}/api/incidents/${created.incident.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "BOGUS_STATUS" }),
        }
      );
      expect(invalidPatch.status).toBe(400);

      // Valid transition REPORTED -> ACKNOWLEDGED succeeds
      const validPatch = await fetch(
        `${baseUrl}/api/incidents/${created.incident.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: "ACKNOWLEDGED",
            assignedDepartment: "Facilities Maintenance",
          }),
        }
      );
      expect(validPatch.status).toBe(200);
      const patched = await validPatch.json();
      expect(patched.incident.status).toBe("ACKNOWLEDGED");
    });

    it("returns 404 when patching a non-existent incident ID", async () => {
      const res = await fetch(`${baseUrl}/api/incidents/INC-UNKNOWN-0000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ACKNOWLEDGED" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("SOS Emergency API (/api/emergencies)", () => {
    it("creates a real SOS event and enforces valid status lifecycle", async () => {
      const sosRes = await fetch(`${baseUrl}/api/emergencies/sos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "STU-CS-2024-041",
          userName: "Rohan Mehta",
          userRole: "STUDENT",
          emergencyType: "MEDICAL",
          location: {
            name: "Central Library Steps",
            coordinates: { x: 50, y: 72 },
          },
        }),
      });
      expect(sosRes.status).toBe(200);
      const sosData = await sosRes.json();
      expect(sosData.emergency.id).toMatch(/^SOS-/);
      expect(sosData.emergency.status).toBe("SOS_ACTIVATED");

      const badStatus = await fetch(
        `${baseUrl}/api/emergencies/${sosData.emergency.id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "INVALID_STATE" }),
        }
      );
      expect(badStatus.status).toBe(400);

      const goodStatus = await fetch(
        `${baseUrl}/api/emergencies/${sosData.emergency.id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: "SECURITY_NOTIFIED",
            assignedGuardName: "Officer Vikram Singh",
          }),
        }
      );
      expect(goodStatus.status).toBe(200);
      const updated = await goodStatus.json();
      expect(updated.emergency.status).toBe("SECURITY_NOTIFIED");
    });
  });

  describe("Student ID Verification & Campus Access Log (/api/access-logs)", () => {
    it("rejects verification request missing credentialId or zone with 400", async () => {
      const res = await fetch(`${baseUrl}/api/access-logs/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credentialId: "" }),
      });
      expect(res.status).toBe(400);
    });

    it("grants active student in authorized Zone A and records audit log entry", async () => {
      const res = await fetch(`${baseUrl}/api/access-logs/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialId: "STU-CS-2024-041",
          zone: "Zone A: Perimeter Entry",
          cameraId: "CAM-01",
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.outcome).toBe("GRANTED");
      expect(data.verified).toBe(true);
      expect(data.log.personName).toBe("Rohan Mehta");

      const logsRes = await fetch(`${baseUrl}/api/access-logs`);
      expect(logsRes.status).toBe(200);
      const logsData = await logsRes.json();
      expect(
        logsData.logs.some((l: any) => l.id === data.log.id)
      ).toBe(true);
    });

    it("denies expired visitor badge VIS-TMP-309 and out-of-zone student access", async () => {
      const expiredRes = await fetch(`${baseUrl}/api/access-logs/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialId: "VIS-TMP-309",
          zone: "Zone A: Perimeter Entry",
          cameraId: "CAM-01",
        }),
      });
      expect(expiredRes.status).toBe(200);
      const expiredData = await expiredRes.json();
      expect(expiredData.outcome).toBe("DENIED");
      expect(expiredData.reason).toContain("EXPIRED");

      const zoneDeniedRes = await fetch(`${baseUrl}/api/access-logs/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialId: "STU-CS-2024-041",
          zone: "Zone C: Executive Core",
          cameraId: "CAM-05",
        }),
      });
      expect(zoneDeniedRes.status).toBe(200);
      const zoneData = await zoneDeniedRes.json();
      expect(zoneData.outcome).toBe("DENIED");
      expect(zoneData.reason).toContain("Zone clearance denied");
    });

    it("prevents duplicate roll ID registration with HTTP 409", async () => {
      const dupRes = await fetch(`${baseUrl}/api/authorized-personnel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Duplicate Student",
          rollOrEmployeeId: "STU-CS-2024-041",
          role: "STUDENT",
          department: "CS",
        }),
      });
      expect(dupRes.status).toBe(409);
    });
  });

  describe("Gemini Vision Honest Error Guard (/api/facial-recognition/compare & /api/analyze-frame)", () => {
    it("rejects SVG/non-raster images with HTTP 400 INVALID_IMAGE_FORMAT", async () => {
      const res = await fetch(`${baseUrl}/api/facial-recognition/compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=",
          cameraId: "CAM-01",
        }),
      });
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.code).toBe("INVALID_IMAGE_FORMAT");
    });

    it("returns HTTP 503 AI_NOT_CONFIGURED instead of fake AI output when GEMINI_API_KEY is unset", async () => {
      delete process.env.GEMINI_API_KEY;
      const tinyPng =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      const compareRes = await fetch(`${baseUrl}/api/facial-recognition/compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: tinyPng,
          cameraId: "CAM-01",
        }),
      });
      expect(compareRes.status).toBe(503);
      const compareBody = await compareRes.json();
      expect(compareBody.code).toBe("AI_NOT_CONFIGURED");

      const frameRes = await fetch(`${baseUrl}/api/analyze-frame`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: tinyPng,
          cameraId: "CAM-01",
        }),
      });
      expect(frameRes.status).toBe(503);
      const frameBody = await frameRes.json();
      expect(frameBody.code).toBe("AI_NOT_CONFIGURED");
    });
  });
});
