import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { login, logout } from "../../actions/session";

export const DEMO_USER = { email: "demo@user.com", password: "demouser" };

export default function NavBar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.session.currentUser);
  const [search, setSearch] = useState("");

  const submitSearch = (e) => {
    e.preventDefault();
    const term = search.trim();
    navigate(term ? `/events?q=${encodeURIComponent(term)}` : "/events");
  };

  return (
    <div className="navBar">
      <Link to="/" className="logo">eventcube</Link>

      <form className="nav-form" role="search" onSubmit={submitSearch}>
        <input className="navbar-search" type="search" placeholder="Search Events" aria-label="Search events"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="nav-form-button" type="submit">Search</button>
      </form>

      {currentUser ? (
        <div className="nav-bar-links">
          <Link to="/events/new" className="create link-button">Create Event</Link>
          <Link to="/organizer" className="signup-login-link">Organize</Link>
          <Link to="/tickets" className="signup-login-link">Tickets</Link>
          <Link to="/saved" className="signup-login-link">Saved</Link>
          <div className="dropdown">
            <a className="signup-login-link dropbtn">{currentUser.email}</a>
            <div className="dropdown-content">
              <Link to="/events">Browse events</Link>
              <a onClick={() => dispatch(logout()).then(() => navigate("/"))}>Log Out</a>
            </div>
          </div>
        </div>
      ) : (
        <div className="nav-bar-links">
          <button type="button" className="create link-button" onClick={() => dispatch(login(DEMO_USER))}>
            Try the demo
          </button>
          <Link to="/login" className="signup-login-link">Log in</Link>
          <Link to="/signup" className="signup-login-link">Sign Up</Link>
        </div>
      )}
    </div>
  );
}
