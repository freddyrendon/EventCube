import React from "react";

// A polite "loading" announcement with a spinner; the label is read by screen readers.
export default function Loading({ label = "Loading" }) {
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </div>
  );
}
