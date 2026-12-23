import React from "react";
import { Routes, Route } from "react-router-dom";
import SignupFormContainer from "./session_form/signup_contain";
import LoginFormContainer from "./session_form/login_form_container";
import { RequireAuth, GuestOnly } from "../util/route_util";
import NavBar from "./nav_bar/nav_bar";
import Footer from "../footer/footer";
import NotFound from "./common/not_found";
import BrowsePage from "./events/event_index";
import EventShow from "./events/events_show_container";
import CreateEventFormContainer from "./events/create_form_event_container";
import EditEventFormContainer from "./events/edit_form_event_container";
import SavedEvents from "./likes/saved_events";
import MyTickets from "./tickets/my_tickets";
import Dashboard from "./organizer/dashboard";
import EventDashboard from "./organizer/event_dashboard";
import Home from "./homepage/home";

// Browsing is public; saving, creating and editing need an account.
const App = () => (
  <div className="main-content">
    <NavBar />
    <main id="main" tabIndex={-1}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/events" element={<BrowsePage />} />
      <Route path="/events/new" element={<RequireAuth><CreateEventFormContainer /></RequireAuth>} />
      <Route path="/events/:eventId" element={<EventShow />} />
      <Route path="/events/:eventId/edit" element={<RequireAuth><EditEventFormContainer /></RequireAuth>} />
      <Route path="/saved" element={<RequireAuth><SavedEvents /></RequireAuth>} />
      <Route path="/tickets" element={<RequireAuth><MyTickets /></RequireAuth>} />
      <Route path="/organizer" element={<RequireAuth><Dashboard /></RequireAuth>} />
      <Route path="/organizer/events/:eventId" element={<RequireAuth><EventDashboard /></RequireAuth>} />
      <Route path="/login" element={<GuestOnly><LoginFormContainer /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><SignupFormContainer /></GuestOnly>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    </main>
    <Footer />
  </div>
);

export default App;
