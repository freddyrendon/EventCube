import React from "react";

// Server validation messages shown at the top of the event forms.
export default function FormErrors({ errors }) {
  if (!errors || errors.length === 0) return null;
  return (
    <ul className="form-errors" role="alert">
      {errors.map((message) => <li key={message}>{message}</li>)}
    </ul>
  );
}
