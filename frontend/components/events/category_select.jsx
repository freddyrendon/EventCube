import React, { useEffect, useState } from "react";
import { fetchCategories } from "../../util/category_util";

// Category picker for the event forms. `value` and onChange use the id as a string.
export default function CategorySelect({ value, onChange, className = "form-input", id }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((list) => active && setCategories(list))
      .catch(() => active && setCategories([]));
    return () => { active = false; };
  }, []);

  return (
    <select id={id} className={className} value={value ?? ""} onChange={(e) => onChange(e.currentTarget.value)} required>
      <option value="">Choose a category</option>
      {categories.map((category) => (
        <option key={category.id} value={String(category.id)}>{category.title}</option>
      ))}
    </select>
  );
}
