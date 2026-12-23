import React from "react";
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import EventCover from "./event_cover";

describe("EventCover", () => {
  it("shows the event's own photo when it has one", () => {
    const { container } = render(<EventCover event={{ photoUrl: "https://example.com/a.jpg", category: { slug: "music" } }} className="x" />);

    expect(container.querySelector("img.x").getAttribute("src")).toBe("https://example.com/a.jpg");
  });

  it("otherwise shows a decorative cover for the event's category", () => {
    const { container } = render(<EventCover event={{ photoUrl: null, category: { slug: "food-drink", title: "Food & Drink" } }} className="x" />);

    const cover = container.querySelector(".x.event-cover");
    expect(cover.className).toContain("cover-food-drink");
    expect(cover.getAttribute("aria-hidden")).toBe("true");
    expect(cover.querySelector("svg")).toBeTruthy();
    expect(container.querySelector("img")).toBeNull();
  });

  it("falls back to a neutral cover without a category", () => {
    const { container } = render(<EventCover event={{ photoUrl: null }} className="x" />);

    expect(container.querySelector(".event-cover").className).toContain("cover-default");
  });
});
