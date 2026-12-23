import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrowsePage from "../events/event_index";
import { CATEGORIES } from "../../util/categories";

const CITIES = ["New York", "Brooklyn", "Chicago", "Austin", "Los Angeles", "Seattle", "Miami"];
const DATES = [["Today", "today"], ["This weekend", "weekend"], ["Next 7 days", "week"], ["This month", "month"]];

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
          <div className="hero-pills" role="group" aria-label="When">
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
