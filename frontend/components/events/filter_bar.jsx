import React, { useEffect, useState } from "react";
import { fetchCategories } from "../../util/category_util";

export const DATE_OPTIONS = [
  ["", "Any date"], ["today", "Today"], ["tomorrow", "Tomorrow"],
  ["weekend", "This weekend"], ["week", "Next 7 days"], ["month", "This month"],
];

// filters: { q, category, city, date }; onChange(key, value) sets one filter.
export default function FilterBar({ filters, cities, onChange, onClear }) {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState(filters.q || "");

  useEffect(() => { fetchCategories().then(setCategories).catch(() => setCategories([])); }, []);
  useEffect(() => { setSearch(filters.q || ""); }, [filters.q]);

  const active = ["q", "category", "city", "date"].some((key) => filters[key]);
  // Keep a city chosen from a shared link visible even if it has no upcoming events.
  const cityOptions = filters.city && !cities.includes(filters.city) ? [...cities, filters.city] : cities;

  return (
    <div className="filter-bar">
      <form className="filter-search" role="search" aria-label="Filter events" onSubmit={(e) => { e.preventDefault(); onChange("q", search.trim()); }}>
        <input type="search" aria-label="Search" placeholder="Search events, venues, cities"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </form>

      <label className="filter-field">
        <span>Category</span>
        <select value={filters.category || ""} onChange={(e) => onChange("category", e.target.value)}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category.id} value={category.slug}>{category.title}</option>)}
        </select>
      </label>

      <label className="filter-field">
        <span>Date</span>
        <select value={filters.date || ""} onChange={(e) => onChange("date", e.target.value)}>
          {DATE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>

      <label className="filter-field">
        <span>City</span>
        <select value={filters.city || ""} onChange={(e) => onChange("city", e.target.value)}>
          <option value="">All cities</option>
          {cityOptions.map((city) => <option key={city} value={city}>{city}</option>)}
        </select>
      </label>

      {active && <button type="button" className="filter-clear" onClick={onClear}>Clear filters</button>}
    </div>
  );
}
