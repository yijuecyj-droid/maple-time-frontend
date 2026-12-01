import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { OrderFlow } from "../../src/market/OrderFlow";
import { FakeApiClient } from "../../src/shared/fake-api";

async function setupOrderFlow() {
  const api = new FakeApiClient();
  const seller = await api.createUser({ displayName: "小枫", role: "seller" });
  const buyer = await api.createUser({ displayName: "小叶", role: "buyer" });
  const listing = await api.createListing({
    sellerId: seller.id,
    title: "陪你散步",
    category: "companionship",
    priceGmv: 30,
  });
  const user = userEvent.setup();

  render(<OrderFlow api={api} listing={listing} buyerId={buyer.id} />);
  return { api, buyer, listing, user };
}

test("预约 calls placeOrder and shows 已下单", async () => {
  const { api, buyer, listing, user } = await setupOrderFlow();
  const placeOrder = vi.spyOn(api, "placeOrder");

  await user.click(screen.getByRole("button", { name: "预约" }));

  expect(placeOrder).toHaveBeenCalledWith({
    listingId: listing.id,
    buyerId: buyer.id,
  });
  expect(await screen.findByText("已下单")).toBeInTheDocument();
});

test("完成 calls completeOrder and reveals rating stars", async () => {
  const { api, user } = await setupOrderFlow();
  const completeOrder = vi.spyOn(api, "completeOrder");

  await user.click(screen.getByRole("button", { name: "预约" }));
  await user.click(await screen.findByRole("button", { name: "完成" }));
  const order = [...api.orders.values()][0];

  expect(completeOrder).toHaveBeenCalledWith(order.id);
  expect(await screen.findByText("已完成")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "1 星" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "5 星" })).toBeInTheDocument();
});

test("choosing 5 stars calls rateOrder and shows thanks", async () => {
  const { api, user } = await setupOrderFlow();
  const rateOrder = vi.spyOn(api, "rateOrder");

  await user.click(screen.getByRole("button", { name: "预约" }));
  await user.click(await screen.findByRole("button", { name: "完成" }));
  const order = [...api.orders.values()][0];
  await user.click(await screen.findByRole("button", { name: "5 星" }));

  expect(rateOrder).toHaveBeenCalledWith(order.id, 5);
  expect(await screen.findByText("谢谢你的评价！")).toBeInTheDocument();
});
