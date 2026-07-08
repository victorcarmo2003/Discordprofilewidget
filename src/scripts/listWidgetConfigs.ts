import { listWidgetConfigs } from "../discord/widgetConfig";

async function main(): Promise<void> {
  const result = await listWidgetConfigs();
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

