<div align="center">

<img src="public/examklaar-logo.svg" alt="ExamKlaar" width="96" height="96" />

# ExamKlaar

**Dutch inburgering practice exams**

Timed practice for reading, listening, writing, speaking and knowledge of Dutch society.

[![Build](https://github.com/RashadAnsari/examklaar/actions/workflows/build.yml/badge.svg?branch=master)](https://github.com/RashadAnsari/examklaar/actions/workflows/build.yml)
[![Exams](https://img.shields.io/badge/practice_exams-25-1b6b4a)](src/data/exams)
[![Level](https://img.shields.io/badge/level-A2-1b6b4a)](docs/a2-exam-generation.md)
[![License](https://img.shields.io/badge/license-AGPL--3.0-1b6b4a)](LICENSE)

[![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.2-087ea4?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Bun](https://img.shields.io/badge/Bun-1.3-fbf0df?logo=bun&logoColor=black)](https://bun.sh)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169e1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.2-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

[**Live site**](https://examklaar.netlify.app) · [**Documentation**](docs/) · [**Exam format**](docs/exam-format.md) · [**Contributing**](CONTRIBUTING.md)

</div>

---

<div align="center">
  <img src="public/og-image.png" alt="ExamKlaar practice exams for the Dutch inburgering exam" width="640" />
</div>

## What it is

ExamKlaar is a free, open-source practice app with 25 original exams. Each language skill has
five A2 exams. The five KNM exams cover Dutch society and have no language level.

The app checks multiple-choice answers against an answer key. For writing and speaking, it gives
AI feedback using the [DUO assessment models](src/data/grading/README.md). The browser transcribes
spoken answers locally. The grader sees the transcript, so pronunciation and fluency scores are
estimates. All pass marks are practice targets.

## The five components

| Component                                          | What the candidate does                                              | How it is scored                   |
| -------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------- |
| **KNM** (_Kennis van de Nederlandse Maatschappij_) | Answers questions on Dutch society, history, culture and civic rules | Instantly, per answer key          |
| **Lezen** (Reading)                                | Reads Dutch texts and answers comprehension questions                | Instantly, per answer key          |
| **Luisteren** (Listening)                          | Listens to Dutch audio fragments and answers questions on them       | Instantly, per answer key          |
| **Schrijven** (Writing)                            | Writes short Dutch texts to a prompt                                 | AI examiner, DUO assessment models |
| **Spreken** (Speaking)                             | Responds to a presenter video or describes and compares pictures     | AI examiner, DUO assessment model  |

## How it works

1. **Sign up** and confirm the email address. Every exam is free.
2. **Pick a component and an exam.** The countdown runs continuously.
3. **Submit.** The app scores multiple-choice answers immediately and sends written answers and transcripts for grading.
4. **Review.** Compare answers with the key or read the feedback and corrections. Speaking reviews include the transcript.

## Tech stack

| Layer          | Choice                                                      |
| -------------- | ----------------------------------------------------------- |
| Framework      | Next.js 16 (App Router), React 19, TypeScript               |
| Styling        | Tailwind CSS 4, design tokens in `src/app/globals.css`      |
| Runtime, tests | Bun, `bun test`                                             |
| Database       | PostgreSQL 17, plain SQL migrations, `pg` pool              |
| Auth           | Better Auth, email and password with mandatory verification |
| AI grading     | Google AI via the Vercel AI SDK                             |
| Speech         | Transcription in the browser with Transformers.js           |
| Storage        | Neon Object Storage, one public bucket for exam media       |
| Email          | Brevo HTTP API                                              |
| Deployment     | Netlify for the live site, Docker for self-hosting          |

## Quick start

Use Bun, Node.js and Docker Compose. Run these commands from the repository root.

```bash
bun install --frozen-lockfile
cp -n .env.example .env.local
make up
```

Set `BETTER_AUTH_SECRET` in `.env.local` using `openssl rand -base64 32`. The example already points
to the local Postgres database and `http://localhost:3000`. Set the Brevo key and verified sender
for account confirmation, and `GOOGLE_API_KEY` for writing and speaking feedback.

For listening and speaking, [install the matching exam assets](docs/exam-assets.md) and set
`EXAM_ASSETS_BASE_URL` to the public bucket root. The media files ship separately from Git.

Apply the migrations once Postgres is ready, then start the app.

```bash
make migrate
make dev
```

Open [localhost:3000](http://localhost:3000). See [Infrastructure](docs/infrastructure.md)
for environment settings, Netlify and Docker.

### Everyday commands

| Command          | What it does                                          |
| ---------------- | ----------------------------------------------------- |
| `make dev`       | Start the dev server                                  |
| `make local`     | Format, lint, typecheck and test, the full local gate |
| `make test`      | Run `bun test`                                        |
| `make coverage`  | Run the tests with coverage                           |
| `make build`     | Production build                                      |
| `make migrate`   | Apply `db/migrations` in order                        |
| `make db-shell`  | `psql` into the local database                        |
| `make up`/`down` | Start or stop the local database                      |

Run `make local` before committing. It can reformat files. [CI](.github/workflows/build.yml)
checks lint, formatting, types and tests, then runs `make build`.

## Project structure

```
src/
  app/              routes, API handlers and page components (App Router)
  components/       ui/ primitives, layout/, analytics/
  config/           site.ts, everything that identifies the product
  data/             exams/ the exam JSON, grading/ the DUO assessment models
  hooks/            shared client hooks
  lib/              db, auth, exam scoring and grading, email
db/migrations/      numbered SQL migrations, applied by scripts/migrate.ts
docs/               authoring, generation and operations documentation
scripts/            migrate, delete-user
test/               test setup and the stub Postgres pool
```

## Documentation

The [documentation index](docs/README.md) covers setup, exam authoring and media generation.
Start with the [exam format](docs/exam-format.md) for question changes or the
[asset guide](docs/exam-assets.md) for release downloads, checksums and packaging.

Read [AGENTS.md](AGENTS.md) for project conventions and verification steps.

## Project skills

Project skills are Codex skills in `.agents/skills/`, invoked with `$`. `$generate-a2-exam` hands
its result to the `exam_reviewer` agent in `.codex/agents/`.

| Skill                                                            | What it does                                                                                                                                                                                |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$generate-a2-exam <reading\|listening\|writing\|speaking\|knm>` | Generates a new A2 exam for a component, writes the JSON into the exam data, and stages its assets folder (images via Codex, video local)                                                   |
| `$grade-a2-exam`                                                 | Grades any A2 writing or speaking answer, given its question, on the DUO assessment models with the same rules as the app's grader. Self-contained: the folder can be copied into any agent |

## License

[GNU Affero General Public License v3.0](LICENSE). If you run a modified version as a public
service, you must publish its source to its users.

The license covers the code and the exam content in this repository. It does not cover the
ExamKlaar name or logo.
