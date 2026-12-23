import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, extname } from "node:path";

const ROOTS = ["app/assets", "app/views", "frontend", "public"];
// sha256 of Eventbrite's "e" logo that shipped as logo.png and public/favicon.ico.
const FORBIDDEN_IMAGES = ["9aea3a603fff967e4873118b3a7e9da5c5c54afb12cbde6c3adbd6864686c1be"];
const TEXT = new Set([".js", ".jsx", ".scss", ".css", ".erb", ".svg", ".html"]);
const FORBIDDEN = [/eventbrite/i, /#d1410c/i, /#1e0a3c/i, /#f05537/i, /#f7682f/i, /#d9410b/i];

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === "builds" || name === "node_modules") return [];
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

describe("brand guard", () => {
  it("keeps Eventbrite's name, images and colors out of the app", () => {
    const all = ROOTS.flatMap(files).filter((f) => !f.endsWith("brand_guard.test.js"));
    const images = all.filter((f) => /eventbrite|ninaboesch/i.test(f));
    const hits = all.filter((f) => TEXT.has(extname(f)))
      .flatMap((f) => FORBIDDEN.filter((re) => re.test(readFileSync(f, "utf8"))).map((re) => `${f} ${re}`));

    const copied = all.filter((f) => /\.(png|ico|jpe?g|gif|webp)$/i.test(f))
      .filter((f) => FORBIDDEN_IMAGES.includes(createHash("sha256").update(readFileSync(f)).digest("hex")));

    expect(images).toEqual([]);
    expect(copied).toEqual([]);
    expect(hits).toEqual([]);
  });

  it("serves real (non-empty) app icons", () => {
    ["public/favicon.ico", "public/apple-touch-icon.png", "public/apple-touch-icon-precomposed.png"]
      .forEach((f) => expect(statSync(f).size, f).toBeGreaterThan(100));
  });
});
