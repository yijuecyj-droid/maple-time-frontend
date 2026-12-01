import { FakeApiClient } from "../../src/shared/fake-api";
import { ApiError } from "../../src/shared/api";

test("fake client supports the core loop deterministically", async () => {
  const api = new FakeApiClient();
  const seller = await api.createUser({ displayName: "Keith" });
  const buyer = await api.createUser({ displayName: "Mira" });
  const listing = await api.createListing({
    sellerId: seller.id, title: "Logo 咨询", category: "design", priceGmv: 80,
  });
  const order = await api.placeOrder({ listingId: listing.id, buyerId: buyer.id });
  expect(order.gmv).toBe(80);
  const done = await api.completeOrder(order.id);
  expect(done.status).toBe("completed");
  const rated = await api.rateOrder(order.id, 5);
  expect(rated.rating).toBe(5);
});

test("fake client rejects buying your own listing", async () => {
  const api = new FakeApiClient();
  const u = await api.createUser({ displayName: "Solo" });
  const l = await api.createListing({
    sellerId: u.id, title: "X", category: "other", priceGmv: 10,
  });
  await expect(api.placeOrder({ listingId: l.id, buyerId: u.id })).rejects.toThrow(ApiError);
});
