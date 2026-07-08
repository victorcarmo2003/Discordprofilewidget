import { config } from "../config";
import { pushWidgetProfile, readWidgetPayload } from "../discord/widgetProfile";

async function main(): Promise<void> {
  const dataFile = process.argv[2] || config.widgetDataFile;
  const payload = await readWidgetPayload(dataFile);
  const result = await pushWidgetProfile({ payload });

  const fieldNames = payload.data?.dynamic?.map((field) => field.name) ?? [];
  console.log("Widget profile data pushed successfully.");
  console.log(`Data file: ${dataFile}`);
  console.log(`User ID: ${config.userId}`);
  console.log(`External user ID: ${config.widgetExternalUserId}`);
  console.log(`Dynamic fields: ${fieldNames.join(", ") || "(none)"}`);

  if (result !== undefined) {
    console.log(JSON.stringify(result, null, 2));
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
