import { resolveApiBase } from "../../src/shared/config";

test("uses the configured API base URL", () => {
  expect(resolveApiBase("https://api.mapletime.example")).toBe(
    "https://api.mapletime.example",
  );
});

test("requires VITE_API_BASE instead of falling back to a hard-coded host", () => {
  expect(() => resolveApiBase(undefined)).toThrow("VITE_API_BASE is required");
  expect(() => resolveApiBase("  ")).toThrow("VITE_API_BASE is required");
});

test("strips a trailing slash so paths never become //users", () => {
  expect(resolveApiBase("https://maple-time-api.onrender.com/")).toBe(
    "https://maple-time-api.onrender.com",
  );
});
