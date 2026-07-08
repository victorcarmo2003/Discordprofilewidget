import { config, requireEnv } from "../config";
import { discordRequest } from "./http";

export type DiscordTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
};

export type DiscordUser = {
  id: string;
  username: string;
  global_name?: string | null;
};

export function buildOAuthUrl(state = "local-dev"): string {
  const applicationId = requireEnv("DISCORD_APPLICATION_ID");
  const params = new URLSearchParams({
    response_type: "code",
    client_id: applicationId,
    redirect_uri: config.redirectUri,
    scope: config.oauthScopes,
    prompt: "consent",
    state,
  });

  return `https://discord.com/oauth2/authorize?${params.toString()}`;
}

export async function exchangeCode(code: string): Promise<DiscordTokenResponse> {
  const applicationId = requireEnv("DISCORD_APPLICATION_ID");
  const clientSecret = requireEnv("DISCORD_CLIENT_SECRET");
  const auth = Buffer.from(`${applicationId}:${clientSecret}`).toString("base64");
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: config.redirectUri,
  });

  const response = await fetch(`${config.apiBase}/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const data = (await response.json()) as DiscordTokenResponse | { error?: string; error_description?: string };
  if (!response.ok) {
    throw new Error(`OAuth token exchange failed: ${JSON.stringify(data, null, 2)}`);
  }

  return data as DiscordTokenResponse;
}

export async function getCurrentUser(accessToken: string): Promise<DiscordUser> {
  return discordRequest<DiscordUser>(config.apiBase, "/users/@me", {
    token: accessToken,
    tokenType: "Bearer",
  });
}

