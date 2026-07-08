import { readFile } from "node:fs/promises";
import path from "node:path";
import { config, requireEnv } from "../config";
import { discordRequest } from "./http";

export type WidgetDynamicValue =
  | string
  | number
  | boolean
  | {
      url?: string;
      asset_key?: string;
      [key: string]: unknown;
    };

export type WidgetPayload = {
  username?: string;
  metadata?: Record<string, string>;
  data?: {
    dynamic?: Array<{
      type: number;
      name: string;
      value: WidgetDynamicValue;
    }>;
  };
};

export async function readWidgetPayload(filePath = config.widgetDataFile): Promise<WidgetPayload> {
  const absolutePath = path.resolve(process.cwd(), filePath);
  const raw = await readFile(absolutePath, "utf8");
  return JSON.parse(raw) as WidgetPayload;
}

export async function pushWidgetProfile(options: {
  userId?: string;
  externalUserId?: string;
  payload: WidgetPayload;
}): Promise<unknown> {
  const applicationId = requireEnv("DISCORD_APPLICATION_ID");
  const botToken = requireEnv("DISCORD_BOT_TOKEN");
  const userId = options.userId || requireEnv("DISCORD_USER_ID");
  const externalUserId = options.externalUserId || config.widgetExternalUserId;

  const endpoint = `/applications/${encodeURIComponent(applicationId)}/users/${encodeURIComponent(
    userId,
  )}/identities/${encodeURIComponent(externalUserId)}/profile`;

  return discordRequest<unknown>(config.widgetApiBase, endpoint, {
    method: "PATCH",
    token: botToken,
    tokenType: "Bot",
    body: options.payload,
  });
}

export async function getWidgetProfile(options: {
  userId?: string;
  externalUserId?: string;
} = {}): Promise<WidgetPayload & Record<string, unknown>> {
  const applicationId = requireEnv("DISCORD_APPLICATION_ID");
  const botToken = requireEnv("DISCORD_BOT_TOKEN");
  const userId = options.userId || requireEnv("DISCORD_USER_ID");
  const externalUserId = options.externalUserId || config.widgetExternalUserId;

  const endpoint = `/applications/${encodeURIComponent(applicationId)}/users/${encodeURIComponent(
    userId,
  )}/identities/${encodeURIComponent(externalUserId)}/profile`;

  return discordRequest<WidgetPayload & Record<string, unknown>>(config.widgetApiBase, endpoint, {
    token: botToken,
    tokenType: "Bot",
  });
}
