import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Logo from "./logo";

describe("Logo", () => {
  it("links home with an accessible name", () => {
    render(<MemoryRouter><Logo /></MemoryRouter>);

    expect(screen.getByRole("link", { name: "EventCube home" }).getAttribute("href")).toBe("/");
  });
});
