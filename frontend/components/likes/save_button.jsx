import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart as solidHeart } from "@fortawesome/free-solid-svg-icons";
import { faHeart as regularHeart } from "@fortawesome/free-regular-svg-icons";
import { createLike, deleteLike } from "../../actions/like_action";
import { expireSession } from "../../actions/session";

// Heart toggle for one event. Likes are loaded once per visit (see eventcube.jsx and the
// session actions), so this only reads the store.
export default function SaveButton({ eventId, onLoginRequired }) {
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.session.currentUser?.id);
  const like = useSelector((state) =>
    Object.values(state.entities.likes).find((l) => l.event_id === eventId && l.user_id === userId)
  );

  const handleClick = (e) => {
    e.stopPropagation();
    if (!userId) {
      onLoginRequired?.();
      return;
    }
    const request = like ? dispatch(deleteLike(like.id)) : dispatch(createLike({ event_id: eventId }));
    request.catch((err) => {
      // An expired session means logging in again; other failures leave the heart unchanged.
      if (err?.status === 401) {
        dispatch(expireSession());
        onLoginRequired?.();
      }
    });
  };

  return (
    <button type="button" className="button-icon like-button" onClick={handleClick}
      aria-pressed={like ? "true" : "false"} aria-label={like ? "Unsave event" : "Save event"}>
      {like
        ? <FontAwesomeIcon icon={solidHeart} style={{ color: "var(--accent-text)" }} />
        : <FontAwesomeIcon icon={regularHeart} style={{ color: "#6f7287" }} />}
    </button>
  );
}
