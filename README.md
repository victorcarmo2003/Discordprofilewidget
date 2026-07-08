# Discord Profile Widget MVP

Local backend for testing Discord application profile widgets safely.

## Setup

1. Copy `.env.example` to `.env`.
2. Fill `DISCORD_APPLICATION_ID`, `DISCORD_PUBLIC_KEY`, `DISCORD_CLIENT_SECRET`, `DISCORD_BOT_TOKEN`, and `DISCORD_USER_ID`.
3. Copy `widget-data.example.json` to `widget-data.local.json`.
4. In the Discord Developer Portal, add this OAuth redirect:

```txt
http://localhost:3000/oauth/callback
```

## Commands

```bash
npm install
npm run check:config
npm run oauth:url
npm run push:widget
npm run batcher:start
npm run tray:start
npm run startup:install
npm run register:commands
npm run dev
```

`DISCORD_OAUTH_SCOPES` starts with `identify openid sdk.social_layer`. If Discord rejects that scope, try `identify openid sdk.social_layer_presence`.

`push:widget` sends `widget-data.local.json` to:

```txt
PATCH /applications/{applicationId}/users/{userId}/identities/{externalUserId}/profile
```

That route is part of Discord's current profile-widget experiment and may change. `DISCORD_WIDGET_API_BASE` is intentionally configurable.

## Field Names

The `name` values in `widget-data.local.json` must match the "User Data" field names you configured in the Developer Portal widget editor.

Example:

```json
{ "type": 1, "name": "display_name", "value": "Hi, I'm Hakor!" }
```

If your portal field is named `title`, the JSON field must also be `title`.

## Background Updates

The Roblox stats batcher updates `contribution`, `liveplayers`, and `live`
every five minutes by default.

```bash
npm run batcher:status
npm run batcher:start
npm run batcher:stop
```

Install it at Windows logon:

```bash
npm run startup:install
npm run startup:status
npm run startup:uninstall
```

Tray icon:

```bash
npm run tray:start
npm run tray:status
npm run tray:stop
```

Hover shows a short status tooltip. Left click opens the live output log.
