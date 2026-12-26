import { expect, it } from "vitest";
import { disposableOrigin } from "../disposable";

const dispatch = {
  NODE_ENV: "test",
  GITHUB_EVENT_NAME: "workflow_dispatch",
  GITHUB_REPOSITORY: "joshuasknott/BetWFriends",
  GITHUB_REF: "refs/heads/main",
  DISPOSABLE_CONVEX_NAME: "demo-only-123",
  CONFIRMED_DISPOSABLE_NAME: "demo-only-123",
} as const;

it("uses the confirmed deployment independently of ambient Convex settings", () => {
  expect(disposableOrigin({ ...dispatch, NEXT_PUBLIC_CONVEX_URL: "https://example.invalid" }))
    .toBe("https://demo-only-123.convex.cloud");
});

it.each([
  { GITHUB_EVENT_NAME: "pull_request" },
  { GITHUB_REF: "refs/heads/feature" },
  { GITHUB_REPOSITORY: "fork/BetWFriends" },
  { DISPOSABLE_CONVEX_NAME: "" },
  { CONFIRMED_DISPOSABLE_NAME: "other-123" },
  { DISPOSABLE_CONVEX_NAME: "https://example.invalid", CONFIRMED_DISPOSABLE_NAME: "https://example.invalid" },
])("rejects unsafe integration settings %o", (override) => {
  expect(() => disposableOrigin({ ...dispatch, ...override })).toThrow(/dispatch/);
});
