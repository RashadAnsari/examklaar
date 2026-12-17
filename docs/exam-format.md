# Exam JSON format

[Documentation index](./README.md)

Exams are JSON files under `src/data/exams/`. This is the authoring reference: directory layout,
file naming, the schema, the per-skill conventions, how to embed media, and how questions are scored.

The [exam types](../src/app/exam/ExamClient.tsx) define `Exam` and `Question`. The
[loader](../src/data/exams.ts) resolves exam IDs and substitutes the asset base URL.

## Directory layout and file naming

```
src/data/exams/
  <skill>/
    <level>/
      <skill>-<level>-exam-<n>.json
```

- `<skill>` is one of `reading`, `listening`, `speaking`, `writing`, `knm`.
- `<level>` is a lowercase directory, `a2` or `b1`.
- `<n>` is the exam number starting at 1.

Examples: `reading/a2/reading-a2-exam-1.json`, `listening/a2/listening-a2-exam-3.json`.

**KNM is the exception: it has no level directory.** Its files are `knm/knm-exam-<n>.json` and their
`level` field is `null`.

The loader derives the path from the exam ID and skill. Keep the ID and file name in sync.

## Top-level fields

```jsonc
{
  "id": "reading-a2-exam-1", // must equal the file name without .json
  "skill": "reading", // reading | listening | speaking | writing | knm
  "level": "A2", // "A2" | "B1" | null  (UPPERCASE; null only for knm)
  "title": "Reading Exam 1",
  "timeLimitMinutes": 65,
  "questions": [
    /* Question objects, see below */
  ],
}
```

- `id` must equal the file name without `.json`.
- `level` is uppercase (`"A2"`, `"B1"`) even though the directory is lowercase. KNM uses `null`.
- `timeLimitMinutes` is the countdown shown to the candidate.

## Per-skill conventions

Use the following counts, timers and practice targets for a full ExamKlaar exam.

| Skill       | Level dir | `level` | Question type     | Time (min) | Questions | Pass mark      |
| ----------- | --------- | ------- | ----------------- | ---------- | --------- | -------------- |
| `reading`   | `a2`      | `"A2"`  | `multiple_choice` | 65         | 25        | 19/25 (76%)    |
| `listening` | `a2`      | `"A2"`  | `multiple_choice` | 45         | 25        | 18/25 (72%)    |
| `speaking`  | `a2`      | `"A2"`  | `speaking`        | 35         | 16        | 115/192 points |
| `writing`   | `a2`      | `"A2"`  | `writing`         | 40         | 4         | 22/37 points   |
| `knm`       | none      | `null`  | `multiple_choice` | 45         | 40        | 28/40 (70%)    |

[Scoring](../src/lib/exam/scoring.ts) rounds the pass rate times the available points to the
nearest integer. For example, 60% of 37 rounds to 22. A writing score of 22 passes even though the
displayed percentage is 59%. The loader recognises B1 paths, but the language exams and the
writing and speaking rubrics in this release are A2.

## Question object

```jsonc
{
  "id": "q1", // unique within the exam, "q1", "q2", ...
  "type": "multiple_choice", // multiple_choice | writing | speaking
  "content": "<p>...</p>", // HTML string (see below)
  "options": ["A", "B", "C"], // string[] for multiple_choice, otherwise null
  "correctAnswer": 1, // 0-based index into options, otherwise null
}
```

### `content` is HTML

`content` is rendered as HTML, so it holds everything the candidate sees for that question: the
reading text or scenario, any media, and the actual question prompt. Conventions seen across exams:

- Wrap intro/instructions in `<p><em>...</em></p>`.
- Separate the stimulus from the question with `<hr style="margin: 1.5rem 0;">`.
- Put the question itself in `<p><strong>...</strong></p>` at the end.
- Reading texts use normal HTML (`<h3>`, `<ul>`, `<li>`, `<p>`). Writing prompts often include a
  `<table>` mock of an email form.

### Question types

- **`multiple_choice`** (reading, listening, knm): `options` is a non-empty array of strings and
  `correctAnswer` is the 0-based index of the right option. These are auto scored by comparing the
  candidate's choice to `correctAnswer`. Use three or four options for reading and listening and three for KNM.
- **`writing`**: `options` and `correctAnswer` are both `null`. The candidate types free text, which
  is graded by AI (see Scoring). Set `"form": true` on the one task that fills in a form: DUO
  grades forms on a separate model, and a test fails unless every writing exam has exactly one.
- **`speaking`**: `options` and `correctAnswer` are both `null`. The browser transcribes the
  recorded answer locally. The grader receives the transcript. Questions 1 to 4 use presenter videos.
  Questions 5 to 8, 9 to 12 and 13 to 16 use one, two and three images respectively.

## Media and asset URLs

Media is embedded directly in `content` as HTML tags. Never hardcode the storage host. Every asset
URL starts with the placeholder `{{EXAM_ASSETS_BASE_URL}}`, which `src/data/exams.ts` substitutes
with the `EXAM_ASSETS_BASE_URL` env var when the exam is read. Authoring a literal `https://...host`
into the JSON is a mistake; use the placeholder.

Only listening and speaking use external files. Use the paths in the [asset guide](./exam-assets.md).
For a new asset, generate a fresh UUID with `uuidgen` and use the extension that matches the
encoded format. Reuse the same URL for every question about one listening fragment. When correcting
a file in place, keep its existing path and check all questions that share it.

### Media examples

- **Speaking image**. Write at least 25 English words in `data-description` for each saved
  [image](./image-generation.md). The grader reads this text. Include visible details that
  support a range of valid answers.

  ```html
  <img
    src="{{EXAM_ASSETS_BASE_URL}}/speaking/a2/exam-1/<uuid>.jpg"
    data-description="A man in a blue jacket rides a black bicycle along a red cycle path. He holds the handlebars with both hands. Parked cars and brick houses line the street."
    style="max-width: 300px; max-height: 260px; object-fit: contain; margin: 0.75rem 0; display: block;"
  />
  ```

- **Listening audio**

  ```html
  <audio controls style="width: 100%; margin: 0.75rem 0; display: block;">
    <source src="{{EXAM_ASSETS_BASE_URL}}/listening/a2/exam-1/<uuid>.mp3" type="audio/mpeg" />
  </audio>
  ```

- **Speaking video**. Put the complete spoken prompt in `data-transcription` on the `<video>`
  element. The grader uses this text without fetching the clip.

  ```html
  <video
    controls
    data-transcription="Ik drink op zondag graag koffie met mijn buren. Wat doet u in het weekend? Vertel ook met wie."
    style="width: 100%; max-width: 560px; margin: 0.75rem 0; display: block;"
  >
    <source src="{{EXAM_ASSETS_BASE_URL}}/speaking/a2/exam-1/<uuid>.mp4" type="video/mp4" />
  </video>
  ```

For two or three images, use the [flex layout in the runbook](./a2-exam-generation.md#1-project-integration-examklaar).

## Scoring

- **Multiple choice** (reading, listening, knm) is scored automatically from `correctAnswer`. The
  total is the question count; the pass threshold is the per-skill rate above.
- **Writing and speaking** have no `correctAnswer`. Answers are graded by AI in `src/lib/exam/grader.ts`
  against the official DUO A2 assessment models in `src/data/grading/`: free writing and messages out of 10 points (5
  aspects), a form out of 7 (3 aspects), a speaking answer out of 12 (6 aspects). The pass mark is
  60% of total points rounded to the nearest point. See the [grading models](../src/data/grading/README.md).

## Authoring checklist

- [ ] File is at the right path and `id` equals the file name without `.json`.
- [ ] `skill` is valid; `level` is uppercase (`"A2"`/`"B1"`) or `null` for KNM.
- [ ] `timeLimitMinutes` and question count match the per-skill table.
- [ ] Every question has a unique `id`.
- [ ] `multiple_choice` questions have a non-empty `options` array and a valid 0-based
      `correctAnswer`; `writing`/`speaking` have both set to `null`.
- [ ] All asset URLs use the `{{EXAM_ASSETS_BASE_URL}}` placeholder, never a literal host.
- [ ] Every asset file name is a UUID plus extension (e.g. `<uuid>.mp4`), never a descriptive name.
- [ ] Each writing exam has exactly one task with `"form": true`. Omit the field elsewhere.
- [ ] Speaking videos have a verbatim `data-transcription`. Each image has its own accurate `data-description`.
- [ ] [Review each file](./exam-assets.md#review-the-media) with its questions and check the archive.
- [ ] The file is valid JSON (run it through a parser).
