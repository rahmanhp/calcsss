import { describe, expect, it } from "vitest";
import { getGateState } from "../wait-for-staging.js";

describe("getGateState", () => {
  it("is missing when staging has no CI run", () => {
    expect(getGateState(undefined)).toBe("missing");
  });

  it("is pending while the run is queued or in progress", () => {
    expect(getGateState({ status: "queued", conclusion: null })).toBe("pending");
    expect(getGateState({ status: "in_progress", conclusion: null })).toBe("pending");
  });

  it("passes only on success", () => {
    expect(getGateState({ status: "completed", conclusion: "success" })).toBe("passed");
    for (const conclusion of ["failure", "cancelled", "timed_out", "skipped", "startup_failure"]) {
      expect(getGateState({ status: "completed", conclusion })).toBe("failed");
    }
  });
});
