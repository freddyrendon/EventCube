import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMusic, FiHeart, FiBriefcase, FiUsers } from "react-icons/fi";
import { FaTheaterMasks } from "react-icons/fa";
import { MdTravelExplore } from "react-icons/md";
import { GiRetroController, GiMartini, GiRunningShoe, GiMoon } from "react-icons/gi";
import BrowsePage from "../events/event_index";

const CITIES = ["New York", "Brooklyn", "Chicago", "Austin", "Los Angeles", "Seattle", "Miami"];
const DATES = [["Today", "today"], ["This weekend", "weekend"], ["Next 7 days", "week"], ["This month", "month"]];
// Matches the seeded categories (db/seeds/demo_events.yml).
const CATEGORIES = [
  ["Music", "music", FiMusic], ["Nightlife", "nightlife", GiMoon],
  ["Performing & Visual Arts", "performing-visual-arts", FaTheaterMasks], ["Food & Drink", "food-drink", GiMartini],
  ["Sports & Fitness", "sports-fitness", GiRunningShoe], ["Travel & Outdoor", "travel-outdoor", MdTravelExplore],
  ["Health", "health", FiHeart], ["Hobbies", "hobbies", GiRetroController],
  ["Business", "business", FiBriefcase], ["Community", "community", FiUsers],
];

export default function Home() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  const search = (e) => {
    e.preventDefault();
    const q = term.trim();
    navigate(q ? `/events?q=${encodeURIComponent(q)}` : "/events");
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-inner">
          <h1>Find something worth leaving the house for</h1>
          <p className="hero-lede">Concerts, food walks, workshops and meetups in seven cities. Save what you like, grab tickets, or host your own.</p>
          <form className="hero-search" role="search" aria-label="Find events" onSubmit={search}>
            <input type="search" aria-label="What are you looking for?" placeholder="Try “jazz”, “tacos” or “yoga”"
              value={term} onChange={(e) => setTerm(e.target.value)} />
            <button type="submit" className="button button-primary">Find events</button>
          </form>
          <div className="hero-pills" aria-label="When">
            {DATES.map(([label, value]) => <Link key={value} className="pill pill-inverse" to={`/events?date=${value}`}>{label}</Link>)}
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-cities">
        <h2 id="home-cities">Popular cities</h2>
        <div className="pill-row">
          {CITIES.map((city) => <Link key={city} className="pill" to={`/events?city=${encodeURIComponent(city)}`}>{city}</Link>)}
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-categories">
        <h2 id="home-categories">Browse by category</h2>
        <ul className="category-grid">
          {CATEGORIES.map(([name, slug, Icon]) => (
            <li key={slug}>
              <Link to={`/events?category=${slug}`} className="category-tile">
                <Icon aria-hidden="true" focusable="false" />
                <span>{name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="home-upcoming">
        <div className="section-head">
          <h2 id="home-upcoming">Coming up</h2>
          <Link to="/events">See all events</Link>
        </div>
        <BrowsePage embedded />
      </section>
    </div>
  );
}
