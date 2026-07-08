import { config } from "../config";

const checks: Array<[string, string]> = [
  ["DISCORD_APPLICATION_ID", config.applicationId],
  ["DISCORD_PUBLIC_KEY", config.publicKey],
  ["DISCORD_CLIENT_SECRET", config.clientSecret],
  ["DISCORD_BOT_TOKEN", config.botToken],
  ["DISCORD_REDIRECT_URI", config.redirectUri],
  ["DISCORD_USER_ID", config.userId],
  ["WIDGET_EXTERNAL_USER_ID", config.widgetExternalUserId],
  ["WIDGET_DATA_FILE", config.widgetDataFile],
  ["WIDGET_CONFIG_FILE", config.widgetConfigFile],
  ["WIDGET_CONFIG_ID", config.widgetConfigId],
  ["ROBLOX_PLACE_IDS", config.robloxPlaceIds],
  ["BATCH_INTERVAL_MS", String(config.batchIntervalMs)],
  ["DISCORD_API_BASE", config.apiBase],
  ["DISCORD_WIDGET_API_BASE", config.widgetApiBase],
  ["DISCORD_OAUTH_SCOPES", config.oauthScopes],
];

for (const [name, value] of checks) {
  const status = value ? "ok" : "missing";
  console.log(`${status.padEnd(8)} ${name}`);
}
