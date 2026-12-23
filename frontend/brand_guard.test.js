import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const ROOTS = ["app/assets", "app/views", "frontend"];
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

    expect(images).toEqual([]);
    expect(hits).toEqual([]);
  });
});
