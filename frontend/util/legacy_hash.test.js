import { describe, it, expect } from "vitest";
import { legacyHashPath } from "./legacy_hash";

describe("legacyHashPath", () => {
  it("turns old /#/ links into real paths", () => {
    expect(legacyHashPath("#/events/5")).toBe("/events/5");
    expect(legacyHashPath("#/events?search=jazz")).toBe("/events?search=jazz");
    expect(legacyHashPath("#/events/Editform/5")).toBe("/events/5/edit");
    expect(legacyHashPath("#/events/form")).toBe("/events/new");
  });

  it("ignores ordinary anchors and empty hashes", () => {
    expect(legacyHashPath("")).toBeNull();
    expect(legacyHashPath("#/")).toBeNull();
    expect(legacyHashPath("#about")).toBeNull();
  });

  it("ignores hashes that would point at another site", () => {
    expect(legacyHashPath("#//evil.com")).toBeNull();
    expect(legacyHashPath("#/\\evil.com")).toBeNull();
  });
});
