/** Browser-side helper for the JSON API (`/api/v1`). */
export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function api<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
    });
  } catch {
    throw new ApiClientError("Sem conexão. Confira sua internet e tente de novo.", 0);
  }
  const json = (await res.json().catch(() => null)) as {
    data?: T;
    error?: { message: string; fields?: Record<string, string> };
  } | null;
  if (!res.ok || !json || json.error) {
    throw new ApiClientError(
      json?.error?.message ?? "Algo deu errado. Tente de novo.",
      res.status,
      json?.error?.fields ?? {},
    );
  }
  return json.data as T;
}
