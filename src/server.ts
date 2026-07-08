import express from "express";
import {
  InteractionResponseType,
  InteractionType,
  verifyKeyMiddleware,
} from "discord-interactions";
import { config, requireEnv } from "./config";
import { buildOAuthUrl, exchangeCode, getCurrentUser } from "./discord/oauth";
import { readWidgetPayload, pushWidgetProfile } from "./discord/widgetProfile";
import { saveLinkedUser } from "./store";

const app = express();

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/oauth/login", (_req, res) => {
  res.redirect(buildOAuthUrl());
});

app.get("/oauth/callback", async (req, res, next) => {
  try {
    const oauthError = String(req.query.error ?? "");
    if (oauthError) {
      const description = String(req.query.error_description ?? "Discord did not include a description.");
      res.status(400).type("html").send(`
        <main style="font-family: system-ui; max-width: 680px; margin: 48px auto;">
          <h1>OAuth authorization failed</h1>
          <p><strong>Error:</strong> <code>${escapeHtml(oauthError)}</code></p>
          <p><strong>Description:</strong> ${escapeHtml(description)}</p>
          <p>If this says <code>invalid_scope</code>, edit <code>.env</code> and remove unsupported scopes from <code>DISCORD_OAUTH_SCOPES</code>.</p>
          <p>Then restart <code>npm run dev</code> and open <code>/oauth/login</code> again.</p>
        </main>
      `);
      return;
    }

    const code = String(req.query.code ?? "");
    if (!code) {
      res.status(400).type("html").send(`
        <main style="font-family: system-ui; max-width: 680px; margin: 48px auto;">
          <h1>Missing OAuth code</h1>
          <p>This callback URL was opened without Discord's temporary authorization code.</p>
          <p>Open <a href="/oauth/login">/oauth/login</a> instead of opening <code>/oauth/callback</code> directly.</p>
        </main>
      `);
      return;
    }

    const token = await exchangeCode(code);
    const user = await getCurrentUser(token.access_token);
    await saveLinkedUser({
      user,
      token,
      linkedAt: new Date().toISOString(),
    });

    res.type("html").send(`
      <main style="font-family: system-ui; max-width: 680px; margin: 48px auto;">
        <h1>Widget app authorized</h1>
        <p>Linked Discord user: <strong>${escapeHtml(user.global_name || user.username)}</strong></p>
        <p>User ID: <code>${escapeHtml(user.id)}</code></p>
        <p>You can close this tab and run <code>npm run push:widget</code>.</p>
      </main>
    `);
  } catch (error) {
    next(error);
  }
});

app.post("/interactions", verifyKeyMiddleware(requireEnv("DISCORD_PUBLIC_KEY")), async (req, res) => {
  const interaction = req.body;

  if (interaction.type === InteractionType.PING) {
    res.send({ type: InteractionResponseType.PONG });
    return;
  }

  if (interaction.type !== InteractionType.APPLICATION_COMMAND || interaction.data?.name !== "widget") {
    res.send({
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: { content: "Unknown command.", flags: 64 },
    });
    return;
  }

  const subcommand = interaction.data.options?.[0]?.name;
  if (subcommand === "setup") {
    res.send({
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        content: `Authorize the widget app here:\n${buildOAuthUrl(`discord-${Date.now()}`)}`,
        flags: 64,
      },
    });
    return;
  }

  if (subcommand === "preview") {
    const payload = await readWidgetPayload();
    res.send({
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        content: `Current payload:\n\`\`\`json\n${JSON.stringify(payload, null, 2).slice(0, 1800)}\n\`\`\``,
        flags: 64,
      },
    });
    return;
  }

  if (subcommand === "refresh") {
    const userId = interaction.member?.user?.id || interaction.user?.id || config.userId;
    const payload = await readWidgetPayload();
    await pushWidgetProfile({ userId, payload });
    res.send({
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: { content: "Widget data pushed.", flags: 64 },
    });
    return;
  }

  res.send({
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: { content: "Try `/widget setup`, `/widget preview`, or `/widget refresh`.", flags: 64 },
  });
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  res.status(500).json({
    error: error instanceof Error ? error.message : String(error),
  });
});

app.listen(config.port, () => {
  console.log(`Discord profile widget server listening on http://localhost:${config.port}`);
});

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const escapes: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return escapes[char];
  });
}
