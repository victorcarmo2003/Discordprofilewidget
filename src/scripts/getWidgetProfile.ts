import { getWidgetProfile } from "../discord/widgetProfile";

async function main(): Promise<void> {
  const profile = await getWidgetProfile();
  const fields = profile.data?.dynamic ?? [];

  console.log(`Widget profile fields (${fields.length}):`);
  for (const field of fields) {
    const value =
      typeof field.value === "object" && field.value !== null
        ? JSON.stringify(field.value)
        : String(field.value);

    console.log(`${field.name} [type ${field.type}] = ${value}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
