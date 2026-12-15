import { mock } from "bun:test";

// The server-only package throws when imported outside a React Server
// Components build. Tests run under plain bun, so replace it with an empty
// module; the boundary it enforces is a build-time concern, not a test one.
mock.module("server-only", () => ({}));

// src/config/site.ts requires SITE_URL. Tests never reach the real site, so any
// origin works; one set by the caller wins.
process.env.SITE_URL ??= "http://localhost:3000";
