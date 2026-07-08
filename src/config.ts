import dotenv from "dotenv";

dotenv.config();

export function env(name: string, fallback = ""): string {
  return process.env[name]?.trim() || fallback;
}

export function requireEnv(name: string): string {
  const value = env(name);
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function numberEnv(name: string, fallback: number): number {
  const raw = env(name);
  if (!raw) {
    return fallback;
  }

  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid number in ${name}: ${raw}`);
  }

  return parsed;
}

export const config = {
  apiBase: env("DISCORD_API_BASE", "https://discord.com/api/v10"),
  widgetApiBase: env("DISCORD_WIDGET_API_BASE", "https://discord.com/api/v9"),
  applicationId: env("DISCORD_APPLICATION_ID"),
  publicKey: env("DISCORD_PUBLIC_KEY"),
  clientSecret: env("DISCORD_CLIENT_SECRET"),
  botToken: env("DISCORD_BOT_TOKEN"),
  redirectUri: env("DISCORD_REDIRECT_URI", "http://localhost:3000/oauth/callback"),
  userId: env("DISCORD_USER_ID"),
  widgetExternalUserId: env("WIDGET_EXTERNAL_USER_ID", "0"),
  widgetDataFile: env("WIDGET_DATA_FILE", "widget-data.local.json"),
  widgetConfigFile: env("WIDGET_CONFIG_FILE", "widget-config.local.json"),
  widgetConfigId: env("WIDGET_CONFIG_ID"),
  robloxPlaceIds: env("ROBLOX_PLACE_IDS", ""),
  batchIntervalMs: numberEnv("BATCH_INTERVAL_MS", 300000),
  oauthScopes: env(
    "DISCORD_OAUTH_SCOPES",
    "identify openid sdk.social_layer application_identities.write",
  ),
  port: numberEnv("PORT", 3000),
};
