import { config } from "../config";
import { createWidgetConfig, readLocalWidgetConfig, toDiscordWidgetConfig, updateWidgetConfig } from "../discord/widgetConfig";

async function main(): Promise<void> {
  const filePath = process.argv[2] || config.widgetConfigFile;
  const localConfig = await readLocalWidgetConfig(filePath);
  const payload = toDiscordWidgetConfig(localConfig);

  const result = config.widgetConfigId
    ? await updateWidgetConfig(config.widgetConfigId, payload)
    : await createWidgetConfig(payload);

  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

