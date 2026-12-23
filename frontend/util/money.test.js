import { describe, it, expect } from "vitest";
import { formatPrice } from "./money";

describe("formatPrice", () => {
  it("shows dollars, and Free for zero", () => {
    expect(formatPrice(2500)).toBe("$25.00");
    expect(formatPrice(1999)).toBe("$19.99");
    expect(formatPrice(0)).toBe("Free");
  });
});
