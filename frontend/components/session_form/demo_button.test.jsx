import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import configureStore from "../../store/store";
import * as SessionUtil from "../../util/session";
import SignupFormContainer from "./signup_contain";
import LoginFormContainer from "./login_form_container";
import { expireSession } from "../../actions/session";

vi.mock("../../util/session", () => ({
  logIn: vi.fn(() => Promise.resolve({ id: 1, email: "demo@user.com" })),
  signUp: vi.fn(() => Promise.resolve({ id: 2, email: "x@y.z" })),
  logOut: vi.fn(() => Promise.resolve({})),
}));
vi.mock("../../util/like_util", () => ({ fetchLikes: vi.fn(() => Promise.resolve({})) }));

describe("Try the demo on the sign up page", () => {
  it("logs into the demo account instead of trying to create it", () => {
    render(<Provider store={configureStore()}><MemoryRouter><SignupFormContainer /></MemoryRouter></Provider>);

    fireEvent.click(screen.getByRole("button", { name: "Try the demo" }));

    expect(SessionUtil.logIn).toHaveBeenCalledWith({ email: "demo@user.com", password: "demouser" });
    expect(SessionUtil.signUp).not.toHaveBeenCalled();
  });

  it("clears the session-ended notice once the log in page has shown it", () => {
    const store = configureStore();
    store.dispatch(expireSession());
    const { unmount } = render(<Provider store={store}><MemoryRouter><LoginFormContainer /></MemoryRouter></Provider>);
    expect(screen.getByText("Your session ended. Please log in again.")).toBeTruthy();
    unmount();
    expect(store.getState().session.expired).toBeFalsy();
  });
});
