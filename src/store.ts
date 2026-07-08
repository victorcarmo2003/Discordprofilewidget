import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { DiscordTokenResponse, DiscordUser } from "./discord/oauth";

const storePath = path.resolve(process.cwd(), "data", "linked-users.json");

export type LinkedUserRecord = {
  user: DiscordUser;
  token: DiscordTokenResponse;
  linkedAt: string;
};

export async function saveLinkedUser(record: LinkedUserRecord): Promise<void> {
  const existing = await readStore();
  existing[record.user.id] = record;
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(existing, null, 2), "utf8");
}

async function readStore(): Promise<Record<string, LinkedUserRecord>> {
  try {
    const raw = await readFile(storePath, "utf8");
    return JSON.parse(raw) as Record<string, LinkedUserRecord>;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return {};
    }

    throw error;
  }
}

