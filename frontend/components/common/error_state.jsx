import React from "react";

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <p>{message}</p>
      {onRetry && <button type="button" className="button button-secondary" onClick={onRetry}>Try again</button>}
    </div>
  );
}
