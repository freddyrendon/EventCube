import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Footer from "./footer";

describe("Footer", () => {
  it("credits the project and links out safely", () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    const github = screen.getByRole("link", { name: "Source on GitHub" });
    expect(github.getAttribute("href")).toBe("https://github.com/freddyrendon/EventCube");
    expect(github.getAttribute("rel")).toContain("noopener");
    expect(screen.getByText(/portfolio project/i)).toBeTruthy();
  });
});
