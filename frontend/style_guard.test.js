import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";

const DIR = "app/assets/stylesheets";
const sheets = readdirSync(DIR).filter((f) => f.endsWith(".scss")).map((f) => [f, readFileSync(`${DIR}/${f}`, "utf8")]);
const token = (name) => readFileSync(`${DIR}/tokens.scss`, "utf8").match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))[1];

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

// Inputs whose focus ring is drawn on a wrapper instead; the wrapper rule must exist and draw one.
const RING_ON_WRAPPER = { ".hero-search input:focus": ".hero-search:focus-within" };

describe("style guard", () => {
  it("text colors meet WCAG AA on white", () => {
    ["text", "muted", "primary", "accent-text", "danger", "success"].forEach((name) =>
      expect(contrast(token(name), "#ffffff"), name).toBeGreaterThanOrEqual(4.5));
  });

  it("uses the decorative coral only for decoration, never as text color", () => {
    const hits = sheets.flatMap(([f, css]) => (css.match(/(?<![-\w])color:\s*var\(--accent\)/g) || []).map(() => f));
    expect(hits).toEqual([]);
  });

  it("never removes a focus outline without a replacement", () => {
    const bad = sheets.flatMap(([f, css]) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, sel, body]) => /:focus/.test(sel) && /outline:\s*none/.test(body) && !/box-shadow:(?!\s*none)/.test(body) && !/^\s*main:focus/.test(sel) && !RING_ON_WRAPPER[sel.trim()])
      .map(([, sel]) => `${f}: ${sel.trim()}`));
    expect(bad).toEqual([]);
  });

  it("draws the ring on the wrapper for inputs that hand their focus ring to it", () => {
    const all = sheets.map(([, css]) => css).join("\n");
    Object.values(RING_ON_WRAPPER).forEach((wrapper) => {
      const rule = all.match(new RegExp(`${wrapper.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`));
      expect(rule && /box-shadow:(?!\s*none)/.test(rule[1]), wrapper).toBe(true);
    });
  });
});
