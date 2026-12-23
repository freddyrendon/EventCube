import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import CategorySelect from "./category_select";

const { fetchCategories } = vi.hoisted(() => ({ fetchCategories: vi.fn() }));
vi.mock("../../util/category_util", () => ({ fetchCategories }));

beforeEach(() => {
  fetchCategories.mockResolvedValue([
    { id: 6, title: "Business", slug: "business" },
    { id: 1, title: "Music", slug: "music" },
  ]);
});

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

  it("still renders the placeholder when categories fail to load", async () => {
    fetchCategories.mockRejectedValueOnce({ status: 500, responseJSON: null });

    render(<CategorySelect value="" onChange={() => {}} />);
    await Promise.resolve();

    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Choose a category"]);
  });
});
