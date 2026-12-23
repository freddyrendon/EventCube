import React, { useEffect, useRef, useState } from "react";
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
  const menuButton = useRef(null);
  const accountButton = useRef(null);
  const account = useRef(null);
  const closeMenus = () => { setMenuOpen(false); setAccountOpen(false); };

  // Close menus on navigation and when someone logs in or out.
  useEffect(closeMenus, [location.pathname, location.search, currentUser?.id]);

  // Escape closes the open menu and puts focus back on the button that opened it.
  useEffect(() => {
    if (!menuOpen && !accountOpen) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      const opener = accountOpen ? accountButton.current : menuButton.current;
      closeMenus();
      opener?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, accountOpen]);

  // A click anywhere outside the account menu closes it.
  useEffect(() => {
    if (!accountOpen) return undefined;
    const onDown = (e) => { if (!account.current?.contains(e.target)) setAccountOpen(false); };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [accountOpen]);

  // Any link or button in the phone menu closes it, even one that doesn't change the page.
  const closeOnUse = (e) => { if (e.target.closest("a") || (e.target.closest("button") && !e.target.closest(".account-button"))) setMenuOpen(false); };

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

        <button type="button" ref={menuButton} className="menu-toggle" aria-expanded={menuOpen} aria-controls="site-menu"
          onClick={() => setMenuOpen(!menuOpen)}>
          Menu
        </button>

        <nav id="site-menu" className={`site-menu${menuOpen ? " open" : ""}`} aria-label="Main" onClick={closeOnUse}>
          <NavLink to="/events" end className="nav-link">Browse</NavLink>
          {currentUser ? (
            <>
              <NavLink to="/organizer" className="nav-link">Organize</NavLink>
              <NavLink to="/tickets" className="nav-link">Tickets</NavLink>
              <NavLink to="/saved" className="nav-link">Saved</NavLink>
              <Link to="/events/new" className="button button-primary">Create event</Link>
              <div className="account" ref={account}>
                <button type="button" ref={accountButton} className="account-button" aria-expanded={accountOpen}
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
