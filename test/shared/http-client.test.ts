import { afterEach, describe, expect, test, vi } from "vitest";
import {
  ApiError,
  HttpApiClient,
  type LevelInfo,
  type User,
} from "../../src/shared/api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HttpApiClient", () => {
  test("createUser POSTs the JSON body and returns the parsed user", async () => {
    const user: User = {
      id: "u_123",
      displayName: "Kevin",
      role: "seller",
      kycVerified: false,
      createdAt: 1_700_000_000_000,
    };
    const fetchStub = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify(user), {
        status: 201,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchStub);
    const api = new HttpApiClient("https://api.example/");

    const result = await api.createUser({
      displayName: "Kevin",
      role: "seller",
    });

    expect(fetchStub).toHaveBeenCalledOnce();
    expect(fetchStub).toHaveBeenCalledWith("https://api.example/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ displayName: "Kevin", role: "seller" }),
    });
    expect(result).toEqual(user);
  });

  test("getLevel GETs the encoded user level path", async () => {
    const level: LevelInfo = {
      level: 0,
      name: "新手",
      segment: 2,
      totalExp: 255,
      toNextLevel: 245,
    };
    const fetchStub = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify(level), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchStub);
    const api = new HttpApiClient("https://api.example");

    const result = await api.getLevel("u/with space");

    expect(fetchStub).toHaveBeenCalledWith(
      "https://api.example/users/u%2Fwith%20space/level",
      { method: "GET" },
    );
    expect(result).toEqual(level);
  });

  test("a 400 response throws ApiError with status and server message", async () => {
    const fetchStub = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ error: "displayName invalid" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchStub);
    const api = new HttpApiClient("https://api.example");

    const request = api.createUser({ displayName: "" });

    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({
      status: 400,
      message: "displayName invalid",
    });
  });
});
