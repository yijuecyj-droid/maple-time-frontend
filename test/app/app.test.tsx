import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../../src/app/App";

test("renders the MapleTime brand and mode toggle", () => {
  render(<App />);

  expect(
    screen.getByRole("heading", { name: "MapleTime" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "卖" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "买" })).toBeInTheDocument();
});

test("defaults to buy mode and shows Town content", () => {
  render(<App />);

  expect(screen.getByRole("heading", { name: "逛逛" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "买" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.queryByRole("heading", { name: "我的村庄" })).toBeNull();
});

test("switches from buy to sell mode and back", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "卖" }));
  expect(
    screen.getByRole("heading", { name: "我的村庄" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "卖" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await user.click(screen.getByRole("button", { name: "买" }));
  expect(screen.getByRole("heading", { name: "逛逛" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "我的村庄" })).toBeNull();
});
