/**
 * Thin transport layer. When NEXT_PUBLIC_API_URL points at the FastAPI backend,
 * services fetch from it; otherwise they resolve deterministic demo data.
 * The frontend never runs agents itself — it only reads their outputs.
 */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export const DATA_SOURCE = API_BASE_URL ? "live" : "demo";

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const DEMO_LATENCY_MS = 280;

export async function request<T>(path: string, fallback: () => T): Promise<T> {
  if (!API_BASE_URL) {
    await new Promise((resolve) => setTimeout(resolve, DEMO_LATENCY_MS));
    return fallback();
  }
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new ApiError(`Request to ${path} failed`, res.status);
  return (await res.json()) as T;
}
