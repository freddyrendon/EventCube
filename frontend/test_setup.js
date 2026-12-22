// Shared setup for Vitest component tests.
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// jsdom doesn't implement scrolling; several components scroll to top on mount.
window.scrollTo = vi.fn();

afterEach(cleanup);
