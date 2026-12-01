import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../../src/app/App";
import { FakeApiClient } from "../../src/shared/fake-api";
import { memorySession, SESSION_KEYS } from "../../src/shared/session";

test("the seller's village survives a page refresh", async () => {
  const api = new FakeApiClient();
  const session = memorySession();
  const user = userEvent.setup();

  const first = render(<App api={api} session={session} />);
  await user.click(screen.getByRole("button", { name: "卖" }));
  await user.type(screen.getByRole("textbox", { name: "你的名字" }), "小枫");
  await user.click(screen.getByRole("button", { name: "开村" }));
  await screen.findByRole("heading", { name: "小枫的村庄" });
  expect(session.get(SESSION_KEYS.seller)).toBeTruthy();

  first.unmount(); // "refresh"
  render(<App api={api} session={session} />);
  await user.click(screen.getByRole("button", { name: "卖" }));
  expect(await screen.findByRole("heading", { name: "小枫的村庄" })).toBeInTheDocument();
});

test("a stale stored id (account gone) is cleared instead of breaking the app", async () => {
  const api = new FakeApiClient();
  const session = memorySession({ [SESSION_KEYS.seller]: "u_missing" });
  const user = userEvent.setup();

  render(<App api={api} session={session} />);
  await user.click(screen.getByRole("button", { name: "卖" }));

  expect(await screen.findByRole("textbox", { name: "你的名字" })).toBeInTheDocument();
  await vi.waitFor(() => expect(session.get(SESSION_KEYS.seller)).toBeNull());
});
