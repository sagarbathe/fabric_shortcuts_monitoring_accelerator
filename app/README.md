# Shortcut Monitoring Fabric App

Actual exported app source, integrated without changing the deployed app.
Start with the [app guide](../docs/guides/app.md) for portable settings,
source-only tests/build, delegated connector setup and update cautions.

Use Node 24 LTS and the committed lockfile:

```powershell
npm ci
npm test
npm run build
```

Building without local configuration is a compile check, not an authenticated
runtime. Never commit generated environment, deployment state, credentials or
live model results.
