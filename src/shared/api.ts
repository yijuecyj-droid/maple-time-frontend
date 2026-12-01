/**
 * The frontend's contract with the backend (see docs/API.md).
 * Components NEVER call fetch directly — always through ApiClient.
 * Phase 1 implements HttpApiClient; tests use FakeApiClient.
 */

export type Role = "buyer" | "seller" | "both";
export type Category =
  | "design"
  | "education"
  | "companionship"
  | "home"
  | "consulting"
  | "other";
export type OrderStatus = "created" | "completed" | "cancelled_by_seller" | "refunded";

export interface User {
  id: string;
  displayName: string;
  role: Role;
  kycVerified: boolean;
  createdAt: number;
}

export interface Listing {
  id: string;
  sellerId: string;
  title: string;
  category: Category;
  priceGmv: number;
  active: boolean;
  createdAt: number;
}

export interface Order {
  id: string;
  listingId: string;
  sellerId: string;
  buyerId: string;
  gmv: number;
  status: OrderStatus;
  rating?: number;
  isRepeatBuyer: boolean;
  createdAt: number;
  completedAt?: number;
}

export interface LevelInfo {
  level: number;
  name: string;
  segment: number;
  totalExp: number;
  toNextLevel: number;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiClient {
  createUser(input: { displayName: string; role?: Role }): Promise<User>;
  getUser(id: string): Promise<User>;
  createListing(input: {
    sellerId: string;
    title: string;
    category: Category;
    priceGmv: number;
  }): Promise<Listing>;
  getListing(id: string): Promise<Listing>;
  listSellerListings(sellerId: string): Promise<Listing[]>;
  /** Marketplace feed: active listings from every seller, newest first. */
  listListings(): Promise<Listing[]>;
  placeOrder(input: { listingId: string; buyerId: string }): Promise<Order>;
  completeOrder(orderId: string): Promise<Order>;
  rateOrder(orderId: string, rating: number): Promise<Order>;
  getLevel(userId: string): Promise<LevelInfo>;
}

function errorMessage(payload: unknown, status: number): string {
  if (
    payload !== null &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }
  return `Request failed with status ${status}`;
}

export class HttpApiClient implements ApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  createUser(input: { displayName: string; role?: Role }): Promise<User> {
    return this.post("/users", input);
  }

  getUser(id: string): Promise<User> {
    return this.get(`/users/${encodeURIComponent(id)}`);
  }

  createListing(input: {
    sellerId: string;
    title: string;
    category: Category;
    priceGmv: number;
  }): Promise<Listing> {
    return this.post("/listings", input);
  }

  getListing(id: string): Promise<Listing> {
    return this.get(`/listings/${encodeURIComponent(id)}`);
  }

  listSellerListings(sellerId: string): Promise<Listing[]> {
    return this.get(`/sellers/${encodeURIComponent(sellerId)}/listings`);
  }

  listListings(): Promise<Listing[]> {
    return this.get("/listings");
  }

  placeOrder(input: { listingId: string; buyerId: string }): Promise<Order> {
    return this.post("/orders", input);
  }

  completeOrder(orderId: string): Promise<Order> {
    return this.post(`/orders/${encodeURIComponent(orderId)}/complete`, {});
  }

  rateOrder(orderId: string, rating: number): Promise<Order> {
    return this.post(`/orders/${encodeURIComponent(orderId)}/rate`, { rating });
  }

  getLevel(userId: string): Promise<LevelInfo> {
    return this.get(`/users/${encodeURIComponent(userId)}/level`);
  }

  private get<T>(path: string): Promise<T> {
    return this.request(path, { method: "GET" });
  }

  private post<T>(path: string, body: unknown): Promise<T> {
    return this.request(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, init);
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      payload = undefined;
    }

    if (!response.ok) {
      throw new ApiError(response.status, errorMessage(payload, response.status));
    }
    return payload as T;
  }
}
