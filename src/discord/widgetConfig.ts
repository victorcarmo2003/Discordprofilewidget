import { readFile } from "node:fs/promises";
import path from "node:path";
import { config, requireEnv } from "../config";
import { discordRequest } from "./http";

type FieldSource =
  | {
      type: "data";
      name: string;
      presentation: "duration" | "image" | "number" | "text";
    }
  | {
      type: "static";
      value: string | number | boolean;
      presentation: "duration" | "image" | "number" | "text";
    };

type LocalWidgetConfig = {
  enabled?: boolean;
  title?: string;
  widget_top?: LocalSurfaceConfig;
  widget_bottom?: LocalSurfaceConfig;
  mini_profile?: LocalSurfaceConfig;
  add_widget_preview?: LocalSurfaceConfig;
};

type LocalSurfaceConfig = {
  layout: string;
  components: Record<
    string,
    {
      fields: Record<string, FieldSource>;
    }
  >;
};

type DiscordWidgetConfigPayload = {
  enabled: boolean;
  display_name: string;
  surfaces: Record<string, DiscordSurfaceConfig>;
};

type DiscordSurfaceConfig = {
  layout: string;
  components: Record<
    string,
    {
      fields: Record<string, DiscordFieldConfig>;
    }
  >;
};

type DiscordFieldConfig =
  | {
      value_type: "data";
      value: string;
      presentation_type: string;
    }
  | {
      value_type: "custom_string";
      value: string | number | boolean;
      presentation_type: string;
    };

export async function readLocalWidgetConfig(filePath = config.widgetConfigFile): Promise<LocalWidgetConfig> {
  const absolutePath = path.resolve(process.cwd(), filePath);
  const raw = await readFile(absolutePath, "utf8");
  return JSON.parse(raw) as LocalWidgetConfig;
}

export function toDiscordWidgetConfig(local: LocalWidgetConfig): DiscordWidgetConfigPayload {
  const surfaces: Record<string, DiscordSurfaceConfig> = {};

  for (const surface of ["widget_top", "widget_bottom", "mini_profile", "add_widget_preview"] as const) {
    const surfaceConfig = local[surface];
    if (!surfaceConfig) {
      continue;
    }

    surfaces[surface] = {
      layout: surfaceConfig.layout,
      components: Object.fromEntries(
        Object.entries(surfaceConfig.components).map(([componentKey, component]) => [
          componentKey,
          {
            fields: Object.fromEntries(
              Object.entries(component.fields).map(([fieldKey, field]) => [fieldKey, toDiscordField(field)]),
            ),
          },
        ]),
      ),
    };
  }

  return {
    enabled: local.enabled ?? true,
    display_name: local.title ?? "Profile Widget",
    surfaces,
  };
}

export async function listWidgetConfigs(): Promise<unknown> {
  const applicationId = requireEnv("DISCORD_APPLICATION_ID");
  const botToken = requireEnv("DISCORD_BOT_TOKEN");
  return discordRequest<unknown>(config.widgetApiBase, `/applications/${applicationId}/widget-configs`, {
    token: botToken,
    tokenType: "Bot",
  });
}

export async function createWidgetConfig(payload: DiscordWidgetConfigPayload): Promise<unknown> {
  const applicationId = requireEnv("DISCORD_APPLICATION_ID");
  const botToken = requireEnv("DISCORD_BOT_TOKEN");
  return discordRequest<unknown>(config.widgetApiBase, `/applications/${applicationId}/widget-configs`, {
    method: "POST",
    token: botToken,
    tokenType: "Bot",
    body: payload,
  });
}

export async function updateWidgetConfig(configId: string, payload: DiscordWidgetConfigPayload): Promise<unknown> {
  const applicationId = requireEnv("DISCORD_APPLICATION_ID");
  const botToken = requireEnv("DISCORD_BOT_TOKEN");
  return discordRequest<unknown>(
    config.widgetApiBase,
    `/applications/${applicationId}/widget-configs/${encodeURIComponent(configId)}`,
    {
      method: "PATCH",
      token: botToken,
      tokenType: "Bot",
      body: payload,
    },
  );
}

export async function publishWidgetConfig(configId: string): Promise<unknown> {
  const applicationId = requireEnv("DISCORD_APPLICATION_ID");
  const botToken = requireEnv("DISCORD_BOT_TOKEN");
  return discordRequest<unknown>(
    config.widgetApiBase,
    `/applications/${applicationId}/widget-configs/${encodeURIComponent(configId)}/publish`,
    {
      method: "POST",
      token: botToken,
      tokenType: "Bot",
    },
  );
}

function toDiscordField(field: FieldSource): DiscordFieldConfig {
  if (field.type === "data") {
    return {
      value_type: "data",
      value: field.name,
      presentation_type: field.presentation,
    };
  }

  return {
    value_type: "custom_string",
    value: field.value,
    presentation_type: field.presentation,
  };
}
