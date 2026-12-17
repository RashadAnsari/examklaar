# Infrastructure

[Documentation index](./README.md) · [Quick start](../README.md#quick-start)

## Environment

Use [`.env.example`](../.env.example) as the template for `.env.local`. Keep secrets out of Git and
Docker build arguments.

| Setting                                                  | Where it matters                                                                                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                                               | Required public origin, including the scheme. Used for metadata and auth links. Set it for the build and the running app.                   |
| `EXAM_ASSETS_BASE_URL`                                   | Public bucket root without a trailing slash. The build sets the allowed media origin. The server fills in exam URLs when it reads the JSON. |
| `DATABASE_URL`                                           | Postgres connection for the server and migration command. The example matches the local Compose service.                                    |
| `BETTER_AUTH_SECRET`                                     | Server secret for authentication. Generate a value with `openssl rand -base64 32`.                                                          |
| `BREVO_API_KEY`, `EMAIL_FROM_ADDRESS`, `EMAIL_FROM_NAME` | Brevo HTTP API key, verified sender address and display name for account emails.                                                            |
| `GOOGLE_API_KEY`                                         | Server key for grading written answers and speaking transcripts.                                                                            |
| `ANALYTICS_GA_MEASUREMENT_ID`                            | Optional build setting for Google Analytics.                                                                                                |
| `DEV_TUNNEL_HOST`                                        | Optional local tunnel hostname without a scheme.                                                                                            |

## Database

`make up` starts PostgreSQL 17 on port 5432. Run `make migrate` from the repository root.
[The migration script](../scripts/migrate.ts) applies pending SQL files from
[`db/migrations/`](../db/migrations/) in filename order. Each file runs in its own transaction.
The script records successful filenames in `schema_migrations`, so rerunning it skips applied files.

For a schema change, add a numbered migration. Keep existing migrations intact, including
[`0001_auth.sql`](../db/migrations/0001_auth.sql). Test the change against a local database.

## Auth

[Better Auth](../src/lib/auth.ts) handles email and password sign-in under `/api/auth`. Users
confirm their email before signing in. Brevo sends confirmation and password reset links.

Deleting an account in Settings requires the password. Database cascades remove sessions, accounts
and exam results. A separate hook removes verification tokens. The administrative command
`bun run delete-user <email|userId>` prompts for confirmation. Check the target database and account
before confirming.

## Object storage

The [exam asset guide](./exam-assets.md) covers the public `exam-assets` bucket and release checks.
The browser downloads the prompts and transcribes speaking answers locally. Only the transcript
of the candidate's recording goes to the server.

If media works directly but fails inside an exam, check the page's Content-Security-Policy.
[`next.config.ts`](../next.config.ts) derives `img-src` and `media-src` from the asset origin
at build time. Rebuild after changing that origin. If the file returns 404, check the bucket path
and the archive layout first.

## Deployment

### Netlify

[`netlify.toml`](../netlify.toml) runs `bun run build && bun scripts/migrate.ts`. The build environment
needs database access for the migration step. The live origin is `https://examklaar.netlify.app`.
The redirect rules preserve the path when forwarding requests from the custom domain.

### Docker

Compose starts only the development database. The [Dockerfile](../Dockerfile) builds a standalone
Node server. Export the public values in the shell before building.

```bash
docker build --build-arg SITE_URL="$SITE_URL" \
  --build-arg EXAM_ASSETS_BASE_URL="$EXAM_ASSETS_BASE_URL" \
  --build-arg NODE_ENV=production --build-arg GIT_SHA="$(git rev-parse HEAD)" \
  -t examklaar .
```

For analytics, also pass `ANALYTICS_GA_MEASUREMENT_ID` as a build argument. Prepare a private
`.env.production` with the same public settings, server credentials and a database address
reachable from the container. A container's `localhost` points to the container itself.

```bash
docker run --rm --env-file .env.production examklaar node scripts/migrate.js &&
  docker run --rm --env-file .env.production -p 3000:3000 examklaar
```
