import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { LevelPage } from "../../src/level/LevelPage";
import { FakeApiClient } from "../../src/shared/fake-api";

const sellerId = "seller-level-test";

test("renders the level name, segment, total EXP, and settlement note", async () => {
  const api = new FakeApiClient();
  api.levels.set(sellerId, {
    level: 2,
    name: "成长",
    segment: 3,
    totalExp: 300,
    toNextLevel: 700,
  });

  render(<LevelPage api={api} sellerId={sellerId} />);

  expect(await screen.findByRole("heading", { name: "成长" })).toBeInTheDocument();
  expect(screen.getByText("第 3 段")).toBeInTheDocument();
  expect(screen.getByText("300 EXP")).toBeInTheDocument();
  expect(screen.getByText("完成订单后,经验会在结算后到账")).toBeInTheDocument();
});

test("progress width is totalExp / (totalExp + toNextLevel)", async () => {
  const api = new FakeApiClient();
  api.levels.set(sellerId, {
    level: 1,
    name: "新手",
    segment: 2,
    totalExp: 300,
    toNextLevel: 700,
  });

  render(<LevelPage api={api} sellerId={sellerId} />);

  const progress = await screen.findByRole("progressbar", { name: "等级进度" });
  expect(progress).toHaveStyle({ width: "30%" });
});

test("refresh calls getLevel again and updates the EXP", async () => {
  const api = new FakeApiClient();
  api.levels.set(sellerId, {
    level: 1,
    name: "新手",
    segment: 1,
    totalExp: 100,
    toNextLevel: 400,
  });
  const getLevel = vi.spyOn(api, "getLevel");
  const user = userEvent.setup();
  render(<LevelPage api={api} sellerId={sellerId} />);
  expect(await screen.findByText("100 EXP")).toBeInTheDocument();

  api.levels.set(sellerId, {
    level: 2,
    name: "成长",
    segment: 2,
    totalExp: 250,
    toNextLevel: 250,
  });
  await user.click(screen.getByRole("button", { name: "刷新等级" }));

  await waitFor(() => expect(getLevel).toHaveBeenCalledTimes(2));
  expect(await screen.findByText("250 EXP")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "成长" })).toBeInTheDocument();
  expect(screen.getByRole("progressbar", { name: "等级进度" })).toHaveStyle({
    width: "50%",
  });
});
