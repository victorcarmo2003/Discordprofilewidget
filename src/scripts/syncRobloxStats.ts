import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "../config";
import type { WidgetDynamicValue, WidgetPayload } from "../discord/widgetProfile";

type UniverseResponse = {
  universeId: number;
};

type GameDetailsResponse = {
  data: Array<{
    id: number;
    name: string;
    playing: number;
    visits: number;
    favoritedCount: number;
    updated: string;
  }>;
};

export type RobloxSyncSummary = {
  games: string[];
  contribution: number;
  liveplayers: number;
  latestUpdate?: string;
};

export async function syncRobloxStats(): Promise<RobloxSyncSummary> {
  const placeIds = config.robloxPlaceIds
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (placeIds.length === 0) {
    throw new Error("ROBLOX_PLACE_IDS is empty.");
  }

  const universeIds = await Promise.all(placeIds.map(resolveUniverseId));
  const details = await getGameDetails(universeIds);

  const totals = details.data.reduce(
    (acc, game) => {
      acc.visits += game.visits;
      acc.favorites += game.favoritedCount;
      acc.playing += game.playing;
      return acc;
    },
    { visits: 0, favorites: 0, playing: 0 },
  );

  const latestUpdate = details.data
    .map((game) => game.updated)
    .sort()
    .at(-1);

  const values: Record<string, WidgetDynamicValue> = {
    contribution: totals.visits,
    liveplayers: totals.playing,
    live: totals.playing,
    views: totals.visits,
    active_players: totals.playing,
    last_synced: new Date().toISOString().slice(0, 10),
  };

  if (latestUpdate) {
    values.status = `Updated ${latestUpdate.slice(0, 10)}`;
  }

  await updateWidgetData(values);

  return {
    games: details.data.map((game) => game.name),
    contribution: totals.visits,
    liveplayers: totals.playing,
    latestUpdate,
  };
}

async function main(): Promise<void> {
  const summary = await syncRobloxStats();

  console.log("Roblox widget stats synced.");
  console.log(`Games: ${summary.games.join(", ")}`);
  console.log(`Contribution: ${summary.contribution}`);
  console.log(`Live players: ${summary.liveplayers}`);
}

async function resolveUniverseId(placeId: string): Promise<number> {
  const response = await fetch(`https://apis.roblox.com/universes/v1/places/${encodeURIComponent(placeId)}/universe`);
  if (!response.ok) {
    throw new Error(`Roblox universe lookup failed for place ${placeId}: ${response.status}`);
  }

  const data = (await response.json()) as UniverseResponse;
  return data.universeId;
}

async function getGameDetails(universeIds: number[]): Promise<GameDetailsResponse> {
  const ids = universeIds.map(String).join(",");
  const response = await fetch(`https://games.roblox.com/v1/games?universeIds=${encodeURIComponent(ids)}`);
  if (!response.ok) {
    throw new Error(`Roblox game details lookup failed: ${response.status}`);
  }

  return (await response.json()) as GameDetailsResponse;
}

async function updateWidgetData(values: Record<string, WidgetDynamicValue>): Promise<void> {
  const filePath = path.resolve(process.cwd(), config.widgetDataFile);
  const payload = JSON.parse(await readFile(filePath, "utf8")) as WidgetPayload;

  const dynamic = payload.data?.dynamic;
  if (!dynamic) {
    throw new Error(`${config.widgetDataFile} is missing data.dynamic.`);
  }

  for (const [name, value] of Object.entries(values)) {
    const field = dynamic.find((item) => item.name === name);
    if (!field) {
      continue;
    }

    field.value = value;
  }

  await writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
