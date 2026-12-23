import React from "react";
import { Link } from "react-router-dom";

// The EventCube mark: an isometric cube in the brand violet with a coral face.
export function CubeMark({ size = 28 }) {
  return (
    <svg className="cube-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path fill="var(--primary)" d="M16 2 29 9.5 16 17 3 9.5z" />
      <path fill="var(--accent)" d="M16 17v13L3 22.5v-13z" />
      <path fill="#3a24b8" d="M16 17v13l13-7.5v-13z" />
    </svg>
  );
}

export default function Logo({ inverse = false }) {
  return (
    <Link to="/" className={`logo${inverse ? " logo-inverse" : ""}`} aria-label="EventCube home">
      <CubeMark />
      <span className="logo-word">Event<strong>Cube</strong></span>
    </Link>
  );
}
