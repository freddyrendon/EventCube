import React from "react";
import { Link } from "react-router-dom";
import { CubeMark } from "../components/brand/logo";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p className="site-footer-brand"><CubeMark size={20} /> EventCube</p>
        <p>A portfolio project by Freddy Rendon. Events, tickets and payments are demo data.</p>
        <nav aria-label="Footer" className="site-footer-links">
          <Link to="/events">Browse events</Link>
          <a href="https://github.com/freddyrendon/EventCube" target="_blank" rel="noopener noreferrer">Source on GitHub</a>
          <a href="https://www.linkedin.com/in/freddy-rendon-3302a9234/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}
