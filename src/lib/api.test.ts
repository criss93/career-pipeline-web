import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./api";

describe("apiRequest", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("adds JSON and idempotency headers to requests", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await apiRequest<{ data: { ok: boolean } }>("/api/applications", {
      method: "POST",
      idempotencyKey: "idem-key",
      body: JSON.stringify({ title: "Frontend Engineer" })
    });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Headers;

    expect(response.data.ok).toBe(true);
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(headers.get("Idempotency-Key")).toBe("idem-key");
  });

  it("throws ApiError with status and backend code for non-2xx responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: "CONFLICT",
              message: "Duplicate application"
            }
          }),
          {
            status: 409,
            headers: { "Content-Type": "application/json" }
          },
        ),
      ),
    );

    await expect(apiRequest("/api/applications")).rejects.toMatchObject({
      status: 409,
      code: "CONFLICT",
      message: "Duplicate application"
    });
  });
});
