import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { App } from "../../src/app/App";
import { FakeApiClient } from "../../src/shared/fake-api";

async function seedTwoSellers(api: FakeApiClient) {
  const a = await api.createUser({ displayName: "张姐", role: "seller" });
  const b = await api.createUser({ displayName: "王老师", role: "seller" });
  await api.createListing({ sellerId: a.id, title: "品牌咨询", category: "consulting", priceGmv: 200 });
  await api.createListing({ sellerId: b.id, title: "物理辅导", category: "education", priceGmv: 80 });
  return { a, b };
}

test("a visitor sees every seller's stalls, not only their own", async () => {
  const api = new FakeApiClient();
  await seedTwoSellers(api);

  render(<App api={api} />);

  const town = await screen.findByLabelText("小镇摊位");
  expect(await within(town).findByText("品牌咨询")).toBeInTheDocument();
  expect(within(town).getByText("物理辅导")).toBeInTheDocument();
});

test("a pure buyer (no village) can book — the buyer account is created on first booking", async () => {
  const api = new FakeApiClient();
  await seedTwoSellers(api);
  const createUser = vi.spyOn(api, "createUser");
  const placeOrder = vi.spyOn(api, "placeOrder");
  const user = userEvent.setup();

  render(<App api={api} />);
  await screen.findByText("品牌咨询");
  expect(createUser).not.toHaveBeenCalled(); // no junk accounts for mere browsing

  await user.click(screen.getAllByRole("button", { name: "预约" })[0]);

  expect(createUser).toHaveBeenCalledWith({ displayName: "枫叶游客", role: "buyer" });
  expect(placeOrder).toHaveBeenCalledTimes(1);
  expect(await screen.findByText("已下单")).toBeInTheDocument();
});

test("a seller's own stall is marked and cannot be booked by themself", async () => {
  const api = new FakeApiClient();
  const user = userEvent.setup();
  render(<App api={api} />);

  await user.click(screen.getByRole("button", { name: "卖" }));
  await user.type(screen.getByRole("textbox", { name: "你的名字" }), "小枫");
  await user.click(screen.getByRole("button", { name: "开村" }));
  await user.type(await screen.findByRole("textbox", { name: "摊位名称" }), "陪你散步");
  await user.type(screen.getByRole("spinbutton", { name: "价格" }), "30");
  await user.click(screen.getByRole("button", { name: "发布摊位" }));
  await screen.findByRole("region", { name: "我的摊位" });

  await user.click(screen.getByRole("button", { name: "买" }));
  expect(await screen.findByText("这是你的摊位")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "预约" })).toBeNull();
});
