import { describe, it, expect } from "vitest";
import { photoProblem } from "./photo";

const file = (type, bytes) => ({ type, size: bytes });

describe("photoProblem", () => {
  it("accepts JPEG, PNG, WebP and GIF up to 5 MB", () => {
    ["image/jpeg", "image/png", "image/webp", "image/gif"].forEach((type) => expect(photoProblem(file(type, 5 * 1024 * 1024))).toBeNull());
  });

  it("explains what's wrong with other files", () => {
    expect(photoProblem(file("application/pdf", 100))).toBe("Photo must be a JPEG, PNG, WebP or GIF image");
    expect(photoProblem(file("image/png", 5 * 1024 * 1024 + 1))).toBe("Photo must be 5 MB or smaller");
  });
});
