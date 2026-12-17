# Generating standard A2 Dutch Inburgering exams

[Documentation index](./README.md)

Use this guide to write original Dutch practice questions for ExamKlaar. Choose a component,
the number of items and any requested theme. For a full exam, use the
[component table](#8-quick-reference-table) and the [JSON format](./exam-format.md).
Read the [existing exams](../src/data/exams/) for tone, difficulty and layout. Write new
situations, texts, questions and options.

## 0. Scope and sources

The four language components use A2 Dutch. KNM tests knowledge of Dutch society and has no
language level. The counts, media choices and pass marks below are ExamKlaar conventions.

- Check DUO's [language exams](https://www.inburgeren.nl/examen-doen/inhoud-taalexamens-a2-b1-b2.jsp)
  and [knowledge exams](https://www.inburgeren.nl/examen-doen/inhoud-kennisexamens.jsp) for formats and durations.
- Consult the [KNM objectives](https://zoek.officielebekendmakingen.nl/stcrt-2024-15802.html) for
  the scope of each theme. Verify the answer to each factual question against the responsible
  authority, especially for fees, dates, eligibility and exceptions.
- Use the [grading models](../src/data/grading/README.md) for writing and speaking. Avoid claims
  about an individual candidate's requirements, which [depend on their route and exemptions](https://duo.nl/zakelijk/inburgering-ketenpartners/wet-inburgering-2021/examens-wi2021/examen-doen-wi2021.jsp).

**Cross-cutting A2 calibration (applies to every component):**

- Vocabulary ≈ high-frequency everyday words (~2000-word range), tied to _sociale redzaamheid_ (self-reliance).
- Grammar: simple main clauses (V2 word order), present tense + common perfect/past, modals (kunnen/moeten/willen), connectors **en / maar / want / omdat / dus**, sequencing **eerst / daarna / dan / ten slotte**, simple questions.
- Recurring themes: **work, health/doctor/pharmacy, school/education, family, appointments, shopping/markets, neighbours/housing/waste, leisure, travel/public transport, food/cooking, money/government/instanties.**
- Keep reading/listening load low; one clear task per item; avoid culturally confusing or stereotyping content; keep settings unmistakably Dutch and everyday.

---

## 1. Project integration (examklaar)

Write one JSON file per exam. The [format guide](./exam-format.md) defines the schema.
The examples below show individual questions in JSONC. Remove comments and trailing commas,
replace placeholders and save strict JSON.

**Paths and IDs**

```
src/data/exams/<skill>/a2/<skill>-a2-exam-<n>.json   // reading, listening, writing, speaking
src/data/exams/knm/knm-exam-<n>.json                 // KNM has no level dir; level is null
```

The `id` field must equal the file name without `.json`. Top-level fields: `id`, `skill`, `level` (`"A2"`, or `null` for KNM), `title`, `timeLimitMinutes`, `questions[]`.

**Question object.** `{ id, type, content, options, correctAnswer }`:

- `type`: `"multiple_choice"` (reading, listening, KNM) with a non-empty `options` array and a 0-based `correctAnswer`; or `"writing"` / `"speaking"` with `options` and `correctAnswer` both `null`.
- `content` is an HTML string holding the stimulus, any media, and the prompt.
- Add `"form": true` only on the form task in each writing exam.

**Content HTML conventions (keep every generated exam consistent with these):**

- Intro/instructions go in `<p><em>…</em></p>`; the question itself in `<p><strong>…</strong></p>`; separators are `<hr style="margin: 1.5rem 0;">`.
- **Reading:** `<p><em>context</em></p><p><em>Lees eerst de vraag.<br>Lees daarna de tekst.</em></p><hr>` then the stimulus, then `<hr>` then the question.
- **Listening:** `<p><em>context</em></p><p><em>Lees eerst de vraag.<br>Luister daarna naar de tekst.</em></p><hr>` then the `<audio>` element, then `<hr>` then the question.
- **Speaking image tasks:** `<p><em>Kijk naar het plaatje.</em></p>` (one image) or `<p><em>Kijk naar de plaatjes.</em></p>` (two/three), then `<hr>`, then the image(s), then `<hr>` then the question. Part 1 is a talking-head `<video>` prompt (see [`video-generation.md`](./video-generation.md)) with no context line.
- **Writing:** form label cells use `width: 180px`; content points as `<ul>`; messages get an Aan/Onderwerp header table with an empty body cell.
- **Fixed style tokens** (copy verbatim): `<audio>`/`<video>` `style="width: 100%; margin: 0.75rem 0; display: block;"` (video adds `max-width: 560px;`); speaking image styles depend on the image count: one image `style="max-width: 300px; max-height: 260px; object-fit: contain; margin: 0.75rem 0; display: block;"`; two images in a flex `<div style="display: flex; gap: 1rem; flex-wrap: wrap; margin: 0.75rem 0;">` each `style="max-width: 48%; max-height: 220px; object-fit: contain;"`; three images in the same flex div each `style="max-width: 32%; max-height: 180px; object-fit: contain;"`. The exams in `src/data/exams/` use these tokens.

**Media and assets.** Audio, images and video are embedded in `content` as HTML tags. Never hardcode a host; every asset URL uses the placeholder `{{EXAM_ASSETS_BASE_URL}}` (substituted at read time). Each new file uses a fresh **UUID** plus extension, under:

```
{{EXAM_ASSETS_BASE_URL}}/<skill>/a2/exam-<n>/<uuid>.<ext>
```

Generate the media: **audio** (listening fragments, speaking prompt speech) via Piper, **images** (speaking scenes and presenter portraits) via Codex's built-in image generation in the fixed **photorealistic** style, and **video** (speaking Part 1 talking-head prompts: presenter portrait + prompt audio) via SadTalker. See the [media guides](./README.md#generate-media).

**Component media**

- **KNM is text-only in this app.** Do not generate or reference photos. Each KNM `content` is just `<p>question</p>`; keep the scene in mind for context but do not emit an image tag.
- **Listening fragments are `<audio>` clips.** **Speaking Part 1 is a talking-head `<video>` clip** carrying the spoken prompt as a `data-transcription` attribute. Speaking Parts 2-4 use generated **images**.
- **Writing** has no assets; the form/message/open task is rendered as HTML (tables for forms and email headers).

Stage new assets in `exam-export/assets/<skill>/a2/exam-<n>/`. Follow the
[media review and packaging guide](./exam-assets.md#review-the-media). Keep intermediate files
outside the archive.

---

## 2. LEZEN (Reading): A2

**Structure & administration**

- Computer-based. **65 minutes. 25 multiple-choice questions** across **~9 texts**. Auto-scored.
- Options: A/B/C (occasionally 4 options). This app's pass mark is **19/25** (`scoring.ts`); use it as a practice target.

**Text types (mix all in a full exam)**

- Short functional/practical texts: signs, labels, notices, opening hours, instructions, packaging, ads, forms, schedules, short letters/emails, brochures, posters.
- Longer informational/news-style texts and short dialogues.
- Themes: the shared everyday set above.

**Question subtypes (mix these across the exam)**: the tested skill is targeted/scanning reading (_zoekend lezen_), not inference or interpretation:

1. **Purpose / main idea**: why the text was written / who for ("Waarom krijgt X deze brief?").
2. **Detail: time/date**: scan for a time or day; distractors are other times in the text.
3. **Detail: price/number**: scan a price list/table; often a 4th option.
4. **Detail: person/place**: scan a roster/table for the right row/column.
5. **Condition / rule**: what is allowed/required/forbidden ("Wat is de regel voor kinderen jonger dan 12?").
6. **Negation**: what is NOT allowed / need NOT be done; hinges on _niet / geen / hoeft niet_.
7. **Required action**: what X must do; distractors are actions from the wrong scenario.
8. **Matching a situation to an option**: "Welk abonnement past het beste?"; the option whose conditions fit the described person.
9. **Conditional / exception**: "Wat gebeurt er bij slecht weer?"; distractors ignore the condition.

(Vocabulary-in-context and reference, what _hij/die/dat/er_ points to, also occur but are secondary at A2.)

**Construction rules**

- Give a short **context line first** naming a person with a concrete need (a time, price, rule, action) so the task is to scan; then the question.
- Each question has exactly **one** unambiguous correct answer, provable from **one specific line** ("evidence line"), never from outside knowledge or multi-step inference.
- **Four distractor strategies** (the main lever at A2): (a) **other real values from the same text** (another time/price/day/person, punishing skim-reading, this is how DUO builds _strikvragen_); (b) **keyword lures** (reuse a salient word but state the wrong fact); (c) **negation/quantifier traps** flipping the small words that decide the answer: `niet, geen, alleen, uiterlijk, vanaf, tot, voor, na, behalve, hoeft niet`; (d) **plausible-but-unstated** (sounds logical but isn't in the text). Never "all/none of the above"; keep options parallel in length and grammar.
- **Calibrate difficulty by data density, not vocabulary.** Keep words easy; create difficulty by placing several similar values (multiple times/prices/days) in one text so careless scanning fails. This is the single most authentic reading-difficulty lever.
- **A2 text size:** ~40-90 words / 5-10 short sentences per text, roughly ≤10-12 words per sentence; concrete transactional topics; low idiom.
- **Distribute `correctAnswer` evenly across positions over the whole exam** (with 3 options, aim for roughly a third each at index 0/1/2; use index 3 too when a question has 4 options). Never let one position dominate, never leave a position unused, and never make them all the same. Positions are 0-based and shown to the candidate as A/B/C in order.

**Output template (project JSON, one object per question)**: the reading text is repeated in each question's `content` so every question is self-contained:

```jsonc
{
  "id": "q1",
  "type": "multiple_choice",
  "content": "<p><em>…korte context, bijv. waar de tekst staat…</em></p><p><em>Lees eerst de vraag.<br>Lees daarna de tekst.</em></p><hr style=\"margin: 1.5rem 0;\"><h3>…titel…</h3><p>…de Nederlandse tekst…</p><hr style=\"margin: 1.5rem 0;\"><p><strong>…vraag…</strong></p>",
  "options": ["…", "…", "…"],
  "correctAnswer": 1,
}
```

A full mock = ~9 texts, 25 questions, balanced across question types and themes; `timeLimitMinutes: 65`. This app's pass mark is **19/25** (`scoring.ts`). Vary `correctAnswer` position; keep a specific evidence line in mind for each answer even though it is not stored.

---

## 3. LUISTEREN (Listening): A2

**Structure & administration**

- Use 9 MP3 fragments for 25 multiple-choice questions in 45 minutes. Use three or four options.
  The practice pass mark is 18 correct answers.
- The player has standard audio controls and the exam has one countdown. Do not promise a fixed
  reading interval or a limit on replays.

**Fragment types**

- Short everyday spoken texts: announcements (station, shop, school), voicemail/answering-machine messages, short conversations/dialogues (named speakers, e.g. "Gesprek van Sara en Tom"), instructions, radio-style snippets.
- DUO instruction wording style: _"Lees de vraag goed. Kies daarna het beste antwoord."_

**Question types**: same families as Lezen but for audio: detail (who/what/when/where/how much), main idea/purpose, speaker intention/feeling (simple), what happens next / what should the listener do.

**Construction rules**

- The answer must be derivable from a single hearing; put the key info in **one clear utterance** (the "answer line"), not buried.
- Write a **script** for each fragment (this is the input to the media pipeline); keep sentences short and natural, with sparse fillers (_nou, eh, ja_).
- **Fragment targets**. Aim for 20 to 45 seconds and roughly 40 to 110 words. Most fragments support two or three questions. Check each answer against the final MP3.
- **Speech features:** slow-to-normal tempo, clearly articulated, standard pronunciation; an accent is fine but **never dialect**; key info always clear.
- **Four audio-specific distractor traps** (the listening equivalent of _strikvragen_): (a) a value **mentioned then corrected** ("om drie uur… nee, om vier uur"); (b) a detail said by **the wrong speaker**; (c) a **negated** detail ("niet de bus maar de tram"); (d) a **number changed mid-sentence**. Each distractor should reference something actually heard but wrong; avoid options guessable from the stem alone or requiring outside knowledge.
- One correct answer. **Distribute `correctAnswer` evenly across positions over the whole exam** (roughly a third each at 0/1/2 for 3-option items); never let one position dominate or go unused.

**Output template (project JSON).** Write the fragment **script**, render it to one MP3 (Piper, one UUID per fragment; multi-speaker dialogues map speakers to a female/male voice), then embed that audio in the `content` of every question about the fragment:

```jsonc
{
  "id": "q1",
  "type": "multiple_choice",
  "content": "<p><em>…intro/context…</em></p><p><em>Lees eerst de vraag.<br>Luister daarna naar de tekst.</em></p><hr style=\"margin: 1.5rem 0;\"><audio controls style=\"width: 100%; margin: 0.75rem 0; display: block;\"><source src=\"{{EXAM_ASSETS_BASE_URL}}/listening/a2/exam-1/<uuid>.mp3\" type=\"audio/mpeg\" /></audio><hr style=\"margin: 1.5rem 0;\"><p><strong>…vraag…</strong></p>",
  "options": ["…", "…", "…"],
  "correctAnswer": 0,
}
```

A full mock = 9 fragments, 25 questions; `timeLimitMinutes: 45`; pass mark **18/25** (`scoring.ts`). The script is the input to the audio pipeline (`dutch-text-to-speech.md`); it is not stored in the JSON.

---

## 4. KNM (Kennis van de Nederlandse Maatschappij)

**Structure & administration**

- Computer-based. **40 questions, A/B/C, 45 minutes.** Auto-scored. This app's pass mark is **28/40 (70%)** (`scoring.ts`).
- Use factual questions in plain Dutch. KNM is text-only in ExamKlaar.

Use the [KNM objectives](https://zoek.officielebekendmakingen.nl/stcrt-2024-15802.html)
for the in-country exam. KNS belongs to the separate exam abroad. Plan five questions per theme.
Record the objective code and evidence in your review notes. The JSON has no fields for them.

| Theme                               | Topics for original questions                                                                      |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1. Werk en inkomen                  | Finding work, contracts, payslips, benefits, discrimination, self-employment                       |
| 2. Omgangsvormen, waarden en normen | Appointments, celebrations, family life, associations and volunteering                             |
| 3. Wonen                            | Rental agreements, maintenance, utilities, meter readings and waste collection                     |
| 4. Gezondheid en gezondheidszorg    | Appointments, referrals, urgent care, insurance and local support                                  |
| 5. Geschiedenis en geografie        | Water management, colonial history, slavery, the Holocaust, commemoration, geography and transport |
| 6. Instanties                       | Municipal registration, DigiD, taxes, benefits, police and objections to decisions                 |
| 7. Staatsinrichting en rechtsstaat  | Parliament, elections, equal treatment, freedom of religion, privacy and bodily autonomy           |
| 8. Onderwijs en opvoeding           | School types, attendance, parental involvement, costs and financial support                        |

**Construction rules**

- Ask about a verifiable fact or a concrete first step, such as which organisation handles a request.
- Give enough context to rule out exceptions. Avoid making a local rule sound national or asking
  candidates to guess a social preference.
- Write three options with similar length and grammar. Use plausible alternatives such as another
  public body or a similar document. Spread correct answers across the three positions, about 13
  or 14 per position.

**Output template (project JSON).** Text-only in this app, so no image tag:

```jsonc
{
  "id": "q1",
  "type": "multiple_choice",
  "content": "<p>…vraag…</p>",
  "options": ["…", "…", "…"],
  "correctAnswer": 0,
}
```

A full mock = 40 items, 5 per theme; `timeLimitMinutes: 45`; pass mark **28/40** (`scoring.ts`). Still design each item against its theme + eindterm and keep an explanation/norm in mind, even though neither is stored.

---

## 5. SCHRIJVEN (Writing): A2

**Structure & administration**

- Real DUO exam: pen-and-paper, by hand, human-assessed. **In this app** it is delivered on computer and AI-graded (`grader.ts`, 60% of points to pass). **40 minutes. 4 tasks. No dictionary.**
- Practice exam composition: **1 form + 1–2 short messages/emails + 1–2 open writing tasks** (4 total).
- Use complete writing tasks. Omit sentence-completion exercises.

**The standard task types**

1. **Formulier invullen**: realistic Dutch form: achternaam, voornaam/voorletters, geboortedatum, adres, postcode + woonplaats, telefoon, e-mail, nationaliteit, handtekening, etc., plus 1–2 **open fields** needing a full sentence. Cue: _"Sommige gegevens mag u zelf verzinnen."_
2. **Kort bericht / e-mail / briefje**: a situation + explicit content points: e.g. ziekmelding to manager; briefje to the babysitter; abonnement opzeggen; afspraak afzeggen; bedankje; reageren op een uitnodiging/advertentie. A full answer is typically 40–60 words.
3. **Open schrijfopdracht**: ≥3 (or 4) full sentences: wijkkrant piece, introduce yourself to neighbours, describe a favourite place/person, write about a nice day (past tense), give a friend advice. A full answer is typically 40–50 words.

**Construction rules**

- Structure each message/open task as **situation → instruction → explicit content points** ("Schrijf in je bericht: …" with 2–4 points).
- Content-point bullets must be grammatical Dutch: never stack "Schrijf" directly before another imperative ("Schrijf bedank haar", "Schrijf stel een vraag" are wrong). Either use the bare imperative ("Stel twee vragen …", "Vraag wat …") or a subordinate clause ("Schrijf dat je haar bedankt …").
- Choose register deliberately and keep it consistent: **"u"** for employer/school/authority/company; **"je"** for neighbour/friend/family. Never mix within one text.
- Calibrate: 2–4 content points; ≥3 sentences for open tasks; **never require opinion/argumentation** (that's B1).
- **Never state a word count in the task** ("Schrijf minimaal 40 woorden", "±40 woorden"): DUO tasks set no word minimum, and the grader judges content points, not length. The word ranges above only guide how much the content points should ask for.
- For forms: authentic field labels + 1–2 open fields with a reason. The open fields go **inside the form table as rows** (label cell + empty answer cell with extra height), never as a floating paragraph after the table. Choices (e.g. jongen/meisje) are static text with `&#9675;` circle markers, never interactive elements like `<select>` or `<input>`: the `content` HTML is a read-only stimulus and the candidate answers in the separate text area.

**Assessment.** The app AI-grades via `grader.ts` with the official DUO models below (PDFs in `src/data/grading/`; 10 pts per free-writing/correspondence task, 7 per form, pass 60%). Mark the form task with `"form": true` so it is graded on the form model. The two aspect sets and their scales:

- Free-writing/correspondence: **adequaatheid/begrijpelijkheid** (0-3, precondition; if 0 → all others 0), **grammatica** (0-2), **spelling** (0-2), **woordgebruik** (0-2), **coherentie** (0-1, via en/maar/want/omdat).
- Form: **adequaatheid** (0-3, same precondition), **spelling** (0-2, "persoonlijke gegevens correct gespeld"), **woordgebruik** (0-2). No grammatica/coherentie aspect for forms.

**Output template (project JSON).** No assets. The whole task (situation, instruction, content points, and any form fields or email header) is rendered as HTML in `content`; `options` and `correctAnswer` are `null`:

```jsonc
{
  "id": "q1",
  "type": "writing", // add "form": true on the form task only
  "content": "<p><strong>…titel…</strong></p><p>…situatie…</p><p><em>…instructie…</em></p><ul style=\"list-style-type: disc; padding-left: 1.5rem; margin: 0.5rem 0;\"><li>Schrijf …</li></ul><table style=\"border-collapse: collapse; width: 100%; margin: 1rem 0;\">…Aan / Onderwerp / leeg tekstvak…</table>",
  "options": null,
  "correctAnswer": null,
}
```

A full mock = exactly 4 tasks (1 form + 1-2 messages + 1-2 open); `timeLimitMinutes: 40`. Not auto-scored: writing is AI-graded (`grader.ts`, DUO models: 10 pts per task, 7 for the form, pass 60%). The form task carries `"form": true`. Render forms as a field table (label cells + input cells) and messages with an Aan/Onderwerp header table plus an empty body cell.

---

## 6. SPREKEN (Speaking): A2

**Structure & administration**

- Allow 35 minutes for 16 recorded answers, four per part. Use one exam timer and no multiple-choice questions.
- The browser transcribes the recording. The grader estimates fluency and pronunciation from
  that transcript. A photo description or a video transcript supplies the question context.

**The four parts (4 tasks each = 16)**

1. **React to a spoken prompt**: a presenter on video (a talking-head `<video>` clip in this app, see below) makes a model statement + asks a question ("…Vertel ook waarom/wanneer/hoe."). Candidate gives a 2–3 sentence reply. Functions: greeting, giving info, accepting/declining, asking, reacting to news, simple preference.
2. **One image**: describe + add the requested detail/opinion ("Wat ziet u? Vertel ook…" / "Vertel wat over X. Noem drie dingen.").
3. **Two images**: **choose one** and justify ("Kies een van de plaatjes. Wat doet u liever? Vertel ook waarom.").
4. **Three images**: narrate a short sequence covering all three ("Vertel wat X doet. Vertel iets over alle plaatjes." → use eerst/daarna/ten slotte).

**Construction rules**

- Part 1: write a short, clearly-articulated A2 spoken-prompt line = **model statement + direct question + "Vertel ook …"** (rendered to a talking-head video, see the output template).
- Parts 2–4: give **image-production notes** (scene description per picture) + the **exact written question** in simple Dutch. The notes must be complete prompts per the completeness checklist in [`image-generation.md`](./image-generation.md): subject with age and clothing, the exact action, every object the question relies on by name, setting, background, and framing; never a bare one-liner.
- **Write questions the image pipeline can deliver.** Use scenes that are easy to recognise in a small image, such as one or two people performing a single, concrete, everyday action with common objects (shopping, cycling, cooking, cleaning, waiting for a bus). Never let the answer depend on things image models routinely get wrong:
  - **readable text or numbers** in the picture (signs, price tags, clocks, timetables, screens, letters);
  - **exact counts** above two ("noem drie dingen" is fine only if the three things are large, distinct objects named in the prompt);
  - fine hand or finger detail, specific brands or logos, maps or floor plans;
  - precise spatial relations (left/right of) or a **detail so small it may render wrong**;
  - a sequence that relies on recognising a face alone. For Part 4, keep the same person, clothing and key objects across panels. Make each action clear and show the named subject in every panel the question asks about.

  Check that the scene answers the prompt at a glance. For Part 3, give two clearly different choices, such as travelling by bus or by bicycle.

- One clear communicative task per item + a sub-instruction to elicit a reason/detail; concrete familiar topics; **no B1 argumentation**; spread themes; no repeated situations.

**Assessment.** The app AI-grades via `grader.ts` with DUO's official model (PDF in `src/data/grading/`), which scores each answer on six aspects (12 pts): **adequaatheid/begrijpelijkheid** (0-3, precondition; if 0 → all others 0), **woordgebruik** (0-2), **grammatica** (0-2), **vloeiendheid** (0-2), **coherentie** (0-1), **uitspraak** (0-2).

**Output template (project JSON).** All 16 tasks are `type: "speaking"` with `options`/`correctAnswer` `null`.

Part 1 (spoken prompt → MP3 via Piper → talking-head MP4 via [`video-generation.md`](./video-generation.md), embedded as video carrying the prompt text as `data-transcription`; the presenter portrait's gender matches the Piper voice):

```jsonc
{
  "id": "q1",
  "type": "speaking",
  "content": "<video controls data-transcription=\"…model + vraag + Vertel ook…\" style=\"width: 100%; max-width: 560px; margin: 0.75rem 0; display: block;\"><source src=\"{{EXAM_ASSETS_BASE_URL}}/speaking/a2/exam-1/<uuid>.mp4\" type=\"video/mp4\" /></video>",
  "options": null,
  "correctAnswer": null,
}
```

Parts 2-4 (1 / 2 / 3 generated images + the exact written question) open with a `<p><em>Kijk naar het plaatje.</em></p>` (or `Kijk naar de plaatjes.` for two/three) context line and an `<hr>`; two or three images go in a flex `<div>` with the per-count image style from the Section 1 style tokens (48%/220px for two, 32%/180px for three), never the single-image 300px style:

```jsonc
{
  "id": "q5",
  "type": "speaking",
  "content": "<p><em>Kijk naar het plaatje.</em></p><hr style=\"margin: 1.5rem 0;\"><img src=\"{{EXAM_ASSETS_BASE_URL}}/speaking/a2/exam-1/<uuid>.jpg\" data-description=\"…what the image shows, in English…\" style=\"max-width: 300px; max-height: 260px; object-fit: contain; margin: 0.75rem 0; display: block;\" /><hr style=\"margin: 1.5rem 0;\"><p><strong>…exacte vraag…</strong></p>",
  "options": null,
  "correctAnswer": null,
}
```

A full mock = 16 tasks (4+4+4+4); `timeLimitMinutes: 35`. Not auto-scored: speaking is AI-graded (`grader.ts`, DUO model, 12 pts/task, pass 60%); the grader reads the `data-transcription` text and each image's `data-description` instead of the media, so the transcription must match the spoken prompt and the description must match what the final image actually shows. Anything the written question asks the candidate to describe must be named in the image prompt.

---

## 7. Generation checklist

1. Check the component, item count, timer, theme coverage and A2 language against the table below.
2. For each multiple-choice question, identify the evidence for one answer. Check every distractor
   and count the correct answers by option position.
3. For writing, mark exactly one form. Check that the instructions and fields agree.
4. For listening and speaking, [review the final media](./exam-assets.md#review-the-media).
   Play every shared fragment against all its questions. Compare the photos and videos with the
   wording the grader receives.
5. Check the [JSON and asset references](./exam-format.md#authoring-checklist), then run `make local`.

---

## 8. Quick reference table

| Component     | Medium                  | Time   | Items              | Format                              | Scored by            | This app's pass mark (`scoring.ts`) |
| ------------- | ----------------------- | ------ | ------------------ | ----------------------------------- | -------------------- | ----------------------------------- |
| **Lezen**     | Computer                | 65 min | 25 Q / ~9 texts    | MC, 3 or 4 options                  | Auto                 | 19/25                               |
| **Luisteren** | Computer                | 45 min | 25 Q / 9 fragments | MC, 3 or 4 options, audio           | Auto                 | 18/25                               |
| **KNM**       | Computer                | 45 min | 40 Q               | MC A/B/C, 8 themes (text-only here) | Auto                 | 28/40 (70%)                         |
| **Schrijven** | Computer here           | 40 min | 4 tasks            | form + messages + open              | **AI (`grader.ts`)** | 60% of points                       |
| **Spreken**   | Computer (record voice) | 35 min | 16 tasks (4+4+4+4) | video prompt + 1/2/3 images         | **AI (`grader.ts`)** | 60% of points                       |

See [practice scoring](./exam-format.md#per-skill-conventions) for the rounded point thresholds.
