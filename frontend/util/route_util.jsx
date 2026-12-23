import React from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";

const useLoggedIn = () => useSelector((state) => Boolean(state.session?.currentUser?.id));

// Only follow in-app paths after login, never another site ("//evil.com", "https://...").
export function safeRedirectPath(from) {
  const external = typeof from !== "string" || !from.startsWith("/") || from.startsWith("//") || from.startsWith("/\\");
  return external ? "/" : from;
}

// Pages that need an account. Visitors go to login and come back here afterwards.
export function RequireAuth({ children }) {
  const loggedIn = useLoggedIn();
  const location = useLocation();
  if (loggedIn) return children;
  return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
}

// Login and signup. Once logged in (including right after submitting the form),
// send the user back to where they were headed.
export function GuestOnly({ children }) {
  const loggedIn = useLoggedIn();
  const location = useLocation();
  if (!loggedIn) return children;
  return <Navigate to={safeRedirectPath(location.state?.from)} replace />;
}

// Gives older components the router props they were written against
// (match.params, history.push, location) on top of React Router 7 hooks.
export function withRouterProps(Component) {
  return function WithRouterProps(props) {
    const params = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    return <Component {...props} match={{ params }} history={{ push: navigate, replace: (to) => navigate(to, { replace: true }) }} location={location} />;
  };
}
