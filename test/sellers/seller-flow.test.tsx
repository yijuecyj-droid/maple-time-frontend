import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { App } from "../../src/app/App";
import { FakeApiClient } from "../../src/shared/fake-api";

async function openVillageAndCreateSeller(api: FakeApiClient) {
  const user = userEvent.setup();
  render(<App api={api} />);

  await user.click(screen.getByRole("button", { name: "卖" }));
  await user.type(screen.getByRole("textbox", { name: "你的名字" }), "小枫");
  await user.click(screen.getByRole("button", { name: "开村" }));

  return user;
}

test("submitting a name creates the seller and shows their village", async () => {
  const api = new FakeApiClient();
  const createUser = vi.spyOn(api, "createUser");

  await openVillageAndCreateSeller(api);

  expect(createUser).toHaveBeenCalledWith({ displayName: "小枫", role: "seller" });
  expect(await screen.findByRole("heading", { name: "小枫的村庄" })).toBeInTheDocument();
});

test("publishing calls the API and adds the listing to 我的摊位", async () => {
  const api = new FakeApiClient();
  const createListing = vi.spyOn(api, "createListing");
  const user = await openVillageAndCreateSeller(api);
  const seller = [...api.users.values()][0];

  await user.type(await screen.findByRole("textbox", { name: "摊位名称" }), "帮你设计海报");
  await user.selectOptions(screen.getByRole("combobox", { name: "分类" }), "design");
  await user.type(screen.getByRole("spinbutton", { name: "价格" }), "88");
  await user.click(screen.getByRole("button", { name: "发布摊位" }));

  expect(createListing).toHaveBeenCalledWith({
    sellerId: seller.id,
    title: "帮你设计海报",
    category: "design",
    priceGmv: 88,
  });
  const listings = await screen.findByRole("region", { name: "我的摊位" });
  expect(within(listings).getByText("帮你设计海报")).toBeInTheDocument();
});

test.each(["0", "-1"])(
  "price %s shows an inline error and never calls createListing",
  async (price) => {
    const api = new FakeApiClient();
    const createListing = vi.spyOn(api, "createListing");
    const user = await openVillageAndCreateSeller(api);

    await user.type(await screen.findByRole("textbox", { name: "摊位名称" }), "陪你散步");
    await user.type(screen.getByRole("spinbutton", { name: "价格" }), price);
    await user.click(screen.getByRole("button", { name: "发布摊位" }));

    expect(screen.getByRole("alert")).toHaveTextContent("价格必须大于 0");
    expect(createListing).not.toHaveBeenCalled();
  },
);
