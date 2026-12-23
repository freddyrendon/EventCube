import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import FormErrors from "./form_errors";

describe("FormErrors", () => {
  it("lists the server's messages", () => {
    render(<FormErrors errors={["End time must be after the start"]} />);

    expect(screen.getByRole("alert").textContent).toContain("End time must be after the start");
  });

  it("shows a general message instead of crashing on an unexpected error body", () => {
    render(<FormErrors errors={{ status: 500, error: "Internal Server Error" }} />);

    expect(screen.getByRole("alert").textContent).toBe("Something went wrong. Please try again.");
  });

  it("shows nothing when there are no errors", () => {
    const { container } = render(<FormErrors errors={[]} />);

    expect(container.textContent).toBe("");
  });
});
