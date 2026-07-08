export type DiscordRequestOptions = {
  method?: string;
  token?: string;
  tokenType?: "Bot" | "Bearer";
  body?: unknown;
  headers?: Record<string, string>;
};

export async function discordRequest<T>(
  baseUrl: string,
  path: string,
  options: DiscordRequestOptions = {},
): Promise<T> {
  return discordRequestWithRetry<T>(baseUrl, path, options, 0);
}

async function discordRequestWithRetry<T>(
  baseUrl: string,
  path: string,
  options: DiscordRequestOptions,
  attempt: number,
): Promise<T> {
  const headers: Record<string, string> = {
    "User-Agent": "DiscordBot (https://github.com/hakor/discord-profile-widget, 0.1.0)",
    ...options.headers,
  };

  if (options.token) {
    headers.Authorization = `${options.tokenType ?? "Bot"} ${options.token}`;
  }

  let body: string | undefined;
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers,
    body,
  });

  const text = await response.text();
  const data = text ? safeJson(text) : undefined;

  if (!response.ok) {
    if (response.status === 429 && attempt < 3) {
      const retryAfter = getRetryAfterMs(data);
      await sleep(retryAfter);
      return discordRequestWithRetry<T>(baseUrl, path, options, attempt + 1);
    }

    const detail = typeof data === "string" ? data : JSON.stringify(data, null, 2);
    throw new Error(`Discord API ${response.status} ${response.statusText}: ${detail}`);
  }

  return data as T;
}

function getRetryAfterMs(data: unknown): number {
  if (typeof data === "object" && data !== null && "retry_after" in data) {
    const retryAfterSeconds = Number((data as { retry_after: unknown }).retry_after);
    if (Number.isFinite(retryAfterSeconds)) {
      return Math.ceil(retryAfterSeconds * 1000) + 250;
    }
  }

  return 1250;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
