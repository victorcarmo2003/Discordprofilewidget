import { config, requireEnv } from "../config";
import { commands } from "../discord/commands";
import { discordRequest } from "../discord/http";

async function main(): Promise<void> {
  const applicationId = requireEnv("DISCORD_APPLICATION_ID");
  const botToken = requireEnv("DISCORD_BOT_TOKEN");
  const guildId = process.env.DISCORD_TEST_GUILD_ID?.trim();

  const path = guildId
    ? `/applications/${applicationId}/guilds/${guildId}/commands`
    : `/applications/${applicationId}/commands`;

  const result = await discordRequest<unknown>(config.apiBase, path, {
    method: "PUT",
    token: botToken,
    tokenType: "Bot",
    body: commands,
  });

  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

