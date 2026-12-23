import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Loading from "./loading";
import ErrorState from "./error_state";
import NotFound from "./not_found";

describe("shared page states", () => {
  it("announces loading politely", () => {
    render(<Loading label="Loading events" />);

    expect(screen.getByRole("status").textContent).toContain("Loading events");
  });

  it("shows an error with a retry", () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Events couldn't be loaded." onRetry={onRetry} />);

    expect(screen.getByRole("alert").textContent).toContain("Events couldn't be loaded.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("offers a way home from a missing page", () => {
    render(<MemoryRouter><NotFound /></MemoryRouter>);

    expect(screen.getByRole("heading", { name: "We couldn't find that page" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go to the home page" }).getAttribute("href")).toBe("/");
  });
});
