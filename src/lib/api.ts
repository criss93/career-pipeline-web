import { env } from "./env";

type ApiErrorBody = {
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  public constructor(status: number, body: ApiErrorBody) {
    super(body.error?.message ?? "Unexpected API error");
    this.status = status;
    this.code = body.error?.code ?? "API_ERROR";
    this.details = body.error?.details;
  }
}

const parseJson = async <T>(response: Response): Promise<T> => {
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
};

export const apiRequest = async <T>(
  path: string,
  init: RequestInit & { idempotencyKey?: string } = {},
): Promise<T> => {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (init.idempotencyKey) headers.set("Idempotency-Key", init.idempotencyKey);

  const response = await fetch(`${env.VITE_API_URL}${path}`, {
    ...init,
    headers
  });

  const body = await parseJson<T | ApiErrorBody>(response);

  if (!response.ok) {
    throw new ApiError(response.status, body as ApiErrorBody);
  }

  return body as T;
};

export const createIdempotencyKey = () => crypto.randomUUID();
