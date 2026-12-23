import React, { useEffect, useState } from "react";
import { CubeMark } from "../brand/logo";
import { DEMO_USER } from "../nav_bar/nav_bar";

// Log in and sign up share this form; containers pass formType, errors and processForm.
export default function SessionForm({ formType, information, errors = [], processForm, onDemo, removeErrors, navLink, sessionExpired }) {
  const [values, setValues] = useState(information);
  const signingUp = formType === "Sign up";

  useEffect(() => () => removeErrors && removeErrors(), []);

  const field = (name, label, type = "text", autoComplete) => (
    <div className="auth-field">
      <label htmlFor={`auth-${name}`}>{label}</label>
      <input id={`auth-${name}`} type={type} autoComplete={autoComplete} value={values[name]}
        onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
    </div>
  );

  const submit = (e) => {
    e.preventDefault();
    const { email, password, first_name, last_name } = values;
    processForm(signingUp ? { first_name, last_name, email, password } : { email, password });
  };

  return (
    <div className="auth-page">
      <aside className="auth-panel" aria-hidden="true">
        <CubeMark size={56} />
        <p className="auth-panel-title">Your next night out is in here somewhere.</p>
        <p>Browse events, save favorites, get tickets, and see how your own events are selling.</p>
      </aside>

      <div className="auth-card">
        <h1>{formType}</h1>
        {sessionExpired && !signingUp && <p className="auth-notice" role="status">Your session ended. Please log in again.</p>}
        {errors.length > 0 && (
          <ul className="form-errors" role="alert">{errors.map((error) => <li key={error}>{error}</li>)}</ul>
        )}

        <form onSubmit={submit} noValidate>
          {signingUp && (
            <div className="auth-row">
              {field("first_name", "First name", "text", "given-name")}
              {field("last_name", "Last name", "text", "family-name")}
            </div>
          )}
          {field("email", "Email", "email", "email")}
          {field("password", "Password", "password", signingUp ? "new-password" : "current-password")}
          <button type="submit" className="button button-primary auth-submit">{formType}</button>
        </form>

        <div className="auth-divider"><span>or</span></div>
        <button type="button" className="button button-secondary auth-submit" onClick={() => (onDemo ? onDemo() : processForm(DEMO_USER))}>
          Try the demo
        </button>
        <p className="auth-switch">{signingUp ? "Already have an account? " : "New to EventCube? "}{navLink}</p>
      </div>
    </div>
  );
}
