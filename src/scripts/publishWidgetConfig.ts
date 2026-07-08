import { requireEnv } from "../config";
import { publishWidgetConfig } from "../discord/widgetConfig";

async function main(): Promise<void> {
  const configId = process.argv[2] || requireEnv("WIDGET_CONFIG_ID");
  const result = await publishWidgetConfig(configId);
  console.log(result === undefined ? "Widget config published successfully." : JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

