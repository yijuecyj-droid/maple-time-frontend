/**
 * Deterministic in-memory ApiClient for tests and local prototyping.
 * Mirrors backend behaviour closely enough for UI development.
 */
import {
  ApiClient,
  ApiError,
  Category,
  LevelInfo,
  Listing,
  Order,
  Role,
  User,
} from "./api";

let seq = 0;
const nid = (p: string) => `${p}_fake_${(seq++).toString(36)}`;

export class FakeApiClient implements ApiClient {
  users = new Map<string, User>();
  listings = new Map<string, Listing>();
  orders = new Map<string, Order>();
  levels = new Map<string, LevelInfo>();
  now = 1_700_000_000_000;

  async createUser(input: { displayName: string; role?: Role }): Promise<User> {
    const name = input.displayName?.trim() ?? "";
    if (name.length < 1 || name.length > 40) throw new ApiError(400, "displayName invalid");
    const u: User = {
      id: nid("u"),
      displayName: name,
      role: input.role ?? "both",
      kycVerified: false,
      createdAt: this.now,
    };
    this.users.set(u.id, u);
    return u;
  }

  async getUser(id: string): Promise<User> {
    const u = this.users.get(id);
    if (!u) throw new ApiError(404, "user not found");
    return u;
  }

  async createListing(input: {
    sellerId: string;
    title: string;
    category: Category;
    priceGmv: number;
  }): Promise<Listing> {
    if (!this.users.has(input.sellerId)) throw new ApiError(404, "seller not found");
    if (!input.title || input.title.length > 80) throw new ApiError(400, "title invalid");
    if (input.priceGmv <= 0) throw new ApiError(400, "price must be > 0");
    const l: Listing = {
      id: nid("l"),
      sellerId: input.sellerId,
      title: input.title,
      category: input.category,
      priceGmv: input.priceGmv,
      active: true,
      createdAt: this.now,
    };
    this.listings.set(l.id, l);
    return l;
  }

  async getListing(id: string): Promise<Listing> {
    const l = this.listings.get(id);
    if (!l) throw new ApiError(404, "listing not found");
    return l;
  }

  async listSellerListings(sellerId: string): Promise<Listing[]> {
    return [...this.listings.values()].filter((l) => l.sellerId === sellerId);
  }

  async listListings(): Promise<Listing[]> {
    return [...this.listings.values()]
      .filter((l) => l.active)
      .reverse();
  }

  async placeOrder(input: { listingId: string; buyerId: string }): Promise<Order> {
    const l = await this.getListing(input.listingId);
    if (!l.active) throw new ApiError(400, "listing inactive");
    if (!this.users.has(input.buyerId)) throw new ApiError(404, "buyer not found");
    if (input.buyerId === l.sellerId) throw new ApiError(400, "cannot buy own listing");
    const repeat = [...this.orders.values()].some(
      (o) => o.buyerId === input.buyerId && o.sellerId === l.sellerId && o.status === "completed"
    );
    const o: Order = {
      id: nid("o"),
      listingId: l.id,
      sellerId: l.sellerId,
      buyerId: input.buyerId,
      gmv: l.priceGmv,
      status: "created",
      isRepeatBuyer: repeat,
      createdAt: this.now,
    };
    this.orders.set(o.id, o);
    return o;
  }

  async completeOrder(orderId: string): Promise<Order> {
    const o = this.orders.get(orderId);
    if (!o) throw new ApiError(404, "order not found");
    if (o.status !== "created") throw new ApiError(400, "invalid transition");
    o.status = "completed";
    o.completedAt = this.now;
    return o;
  }

  async rateOrder(orderId: string, rating: number): Promise<Order> {
    const o = this.orders.get(orderId);
    if (!o) throw new ApiError(404, "order not found");
    if (o.status !== "completed") throw new ApiError(400, "not completed");
    if (rating < 1 || rating > 5) throw new ApiError(400, "rating 1..5");
    o.rating = rating;
    return o;
  }

  async getLevel(userId: string): Promise<LevelInfo> {
    return (
      this.levels.get(userId) ?? {
        level: 0,
        name: "新手",
        segment: 1,
        totalExp: 0,
        toNextLevel: 500,
      }
    );
  }
}
