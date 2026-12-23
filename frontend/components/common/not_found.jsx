import React from "react";
import { Link } from "react-router-dom";
import { CubeMark } from "../brand/logo";

export default function NotFound() {
  return (
    <div className="not-found">
      <CubeMark size={48} />
      <h1>We couldn't find that page</h1>
      <p>The link may be old, or the page may have moved.</p>
      <p><Link to="/" className="button button-primary">Go to the home page</Link> <Link to="/events" className="button button-secondary">Browse events</Link></p>
    </div>
  );
}
