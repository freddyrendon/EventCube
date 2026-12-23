import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import CategorySelect from "./category_select";

vi.mock("../../util/category_util", () => ({
  fetchCategories: () =>
    Promise.resolve([
      { id: 6, title: "Business", slug: "business" },
      { id: 1, title: "Music", slug: "music" },
    ]),
}));

describe("CategorySelect", () => {
  it("lists categories from the API after a placeholder", async () => {
    render(<CategorySelect value="" onChange={() => {}} />);

    await screen.findByRole("option", { name: "Music" });
    const options = screen.getAllByRole("option").map((o) => [o.value, o.textContent]);
    expect(options).toEqual([
      ["", "Choose a category"],
      ["6", "Business"],
      ["1", "Music"],
    ]);
  });

  it("reports the chosen category id", async () => {
    const onChange = vi.fn();
    render(<CategorySelect value="" onChange={onChange} />);
    await screen.findByRole("option", { name: "Music" });

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "1" } });

    expect(onChange).toHaveBeenCalledWith("1");
  });
});
