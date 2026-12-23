import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { login, logout } from "../../actions/session";
import Logo from "../brand/logo";

export const DEMO_USER = { email: "demo@user.com", password: "demouser" };

export default function NavBar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useSelector((state) => state.session.currentUser);
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  // Close menus on navigation and on Escape.
  useEffect(() => { setMenuOpen(false); setAccountOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") { setMenuOpen(false); setAccountOpen(false); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const term = search.trim();
    navigate(term ? `/events?q=${encodeURIComponent(term)}` : "/events");
  };

  return (
    <header className="site-header">
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="site-header-inner">
        <Logo />

        <form className="header-search" role="search" aria-label="Site search" onSubmit={submitSearch}>
          <input type="search" placeholder="Search events" aria-label="Search events"
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit" className="visually-hidden">Search</button>
        </form>

        <button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="site-menu"
          onClick={() => setMenuOpen(!menuOpen)}>
          Menu
        </button>

        <nav id="site-menu" className={`site-menu${menuOpen ? " open" : ""}`} aria-label="Main">
          <NavLink to="/events" end className="nav-link">Browse</NavLink>
          {currentUser ? (
            <>
              <NavLink to="/organizer" className="nav-link">Organize</NavLink>
              <NavLink to="/tickets" className="nav-link">Tickets</NavLink>
              <NavLink to="/saved" className="nav-link">Saved</NavLink>
              <Link to="/events/new" className="button button-primary">Create event</Link>
              <div className="account">
                <button type="button" className="account-button" aria-expanded={accountOpen}
                  onClick={() => setAccountOpen(!accountOpen)}>
                  {currentUser.email}
                </button>
                {accountOpen && (
                  <div className="account-menu">
                    <button type="button" onClick={() => dispatch(logout()).then(() => navigate("/"))}>Log out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Log in</Link>
              <Link to="/signup" className="nav-link">Sign up</Link>
              <button type="button" className="button button-primary" onClick={() => dispatch(login(DEMO_USER))}>
                Try the demo
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
