import { describe, it, expect } from "vitest";
import { ErrorBoundary } from "../src/components/ErrorBoundary";

describe("Campus Shield - ErrorBoundary Subsystem", () => {
  it("generates a masked audit error ID and sets hasError to true on intercepted error", () => {
    const mockError = new Error("Simulated WebGL Context Loss in CCTV Canvas");
    const derivedState = ErrorBoundary.getDerivedStateFromError(mockError);

    expect(derivedState.hasError).toBe(true);
    expect(derivedState.errorId).toBeDefined();
    expect(derivedState.errorId).toMatch(/^ERR-SEC-[A-Z0-9]+-\d{4}$/);
  });

  it("produces unique diagnostic error IDs across distinct failure occurrences", () => {
    const error1 = new Error("Camera frame render failure");
    const error2 = new Error("WebSocket drop");

    const state1 = ErrorBoundary.getDerivedStateFromError(error1);
    const state2 = ErrorBoundary.getDerivedStateFromError(error2);

    expect(state1.errorId).not.toBe(state2.errorId);
  });
});
