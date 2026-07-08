import { config } from "../config";
import { pushWidgetProfile, readWidgetPayload } from "../discord/widgetProfile";
import { syncRobloxStats } from "./syncRobloxStats";

async function main(): Promise<void> {
  console.log(`[${new Date().toISOString()}] Widget batcher started.`);
  console.log(`Interval: ${config.batchIntervalMs}ms`);

  while (true) {
    await runOnce();
    await sleep(config.batchIntervalMs);
  }
}

async function runOnce(): Promise<void> {
  try {
    const summary = await syncRobloxStats();
    const payload = await readWidgetPayload();
    await pushWidgetProfile({ payload });

    console.log(
      `[${new Date().toISOString()}] pushed contribution=${summary.contribution} liveplayers=${summary.liveplayers}`,
    );
  } catch (error) {
    const message = error instanceof Error ? error.stack || error.message : String(error);
    console.error(`[${new Date().toISOString()}] batch failed`);
    console.error(message);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

