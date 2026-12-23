import React from "react";
import { categoryIcon, isKnownCategory } from "../../util/categories";

// The event's uploaded photo, or an original cover for its category (gradient + icon).
export default function EventCover({ event, className = "", loading }) {
  if (event.photoUrl) return <img className={className} src={event.photoUrl} alt="" loading={loading} />;

  const slug = event.category?.slug;
  const Icon = categoryIcon(slug);
  return (
    <div className={`${className} event-cover cover-${isKnownCategory(slug) ? slug : "default"}`} aria-hidden="true">
      <Icon className="event-cover-icon" focusable="false" />
    </div>
  );
}
