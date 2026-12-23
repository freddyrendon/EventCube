import { describe, it, expect } from "vitest";
import { formatEventDate, formatEventTime, formatEventRange, defaultTimeZone } from "./event_time";

// The viewer is in Tokyo; times must still show in the event's own zone.
process.env.TZ = "Asia/Tokyo";

const start = "2027-01-17T00:00:00Z"; // Sat Jan 16, 7:00 PM in New York
const end = "2027-01-17T03:00:00Z"; // 10:00 PM in New York

describe("event time formatting", () => {
  it("formats the date in the event's zone", () => {
    expect(formatEventDate(start, "America/New_York")).toBe("Sat, Jan 16");
  });

  it("formats the time with the zone abbreviation", () => {
    expect(formatEventTime(start, "America/New_York")).toBe("7:00 PM EST");
    expect(formatEventTime(start, "America/Chicago")).toBe("6:00 PM CST");
  });

  it("formats a same-day range compactly", () => {
    expect(formatEventRange(start, end, "America/New_York")).toBe("Sat, Jan 16 · 7:00 – 10:00 PM EST");
  });

  it("formats a range crossing midnight with both dates", () => {
    expect(formatEventRange(start, "2027-01-17T07:00:00Z", "America/New_York")).toBe(
      "Sat, Jan 16, 7:00 PM – Sun, Jan 17, 2:00 AM EST"
    );
  });

  it("keeps AM/PM on both ends when they differ", () => {
    expect(formatEventRange("2027-01-16T16:00:00Z", "2027-01-16T19:00:00Z", "America/New_York")).toBe(
      "Sat, Jan 16 · 11:00 AM – 2:00 PM EST"
    );
  });
});

describe("defaultTimeZone", () => {
  it("uses the browser's zone when it's one we offer", () => {
    expect(defaultTimeZone("America/Chicago")).toBe("America/Chicago");
  });

  it("falls back to New York otherwise", () => {
    expect(defaultTimeZone("Asia/Tokyo")).toBe("America/New_York");
  });
});
